"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; info?: string } | undefined;

const MESSAGES: Record<string, string> = {
  "Invalid login credentials": "Email o contraseña incorrectos.",
  "Email not confirmed": "Todavía no has confirmado tu email. Revisa tu bandeja de entrada.",
  "User already registered": "Ya existe una cuenta con ese email. Inicia sesión.",
};

function translate(message: string) {
  if (MESSAGES[message]) return MESSAGES[message];
  if (/password/i.test(message)) return "La contraseña debe tener al menos 8 caracteres.";
  if (/rate limit/i.test(message))
    return "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.";
  return "Algo ha fallado. Inténtalo de nuevo en unos segundos.";
}

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) redirect("/panel");

  const email = field(form, "email");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu email y tu contraseña." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: translate(error.message) };

  redirect("/panel");
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) redirect("/panel");

  const fullName = field(form, "full_name");
  const companyName = field(form, "company_name");
  const email = field(form, "email");
  const password = String(form.get("password") ?? "");

  if (!fullName || !companyName || !email || !password) {
    return { error: "Rellena todos los campos." };
  }
  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres." };
  }

  const h = await headers();
  const origin =
    h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, company_name: companyName },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });
  if (error) return { error: translate(error.message) };

  // Si el proyecto no exige confirmar el email, la sesión ya está abierta.
  if (data.session) redirect("/panel");

  return {
    info: `Te hemos enviado un email a ${email}. Abre el enlace para activar tu cuenta.`,
  };
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/acceso");
}
