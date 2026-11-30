import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signUp } from "../actions";

export const metadata: Metadata = { title: "Crear cuenta · BRAVA" };

export default function RegistroPage() {
  return (
    <>
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold">
          <span className="text-silver-gradient">Crea tu cuenta</span>
        </h1>
        <p className="mt-1 text-sm text-muted">14 días de prueba gratis. Sin tarjeta.</p>
      </div>
      <AuthForm
        action={signUp}
        demo={!isSupabaseConfigured}
        submitLabel="Crear cuenta"
        pendingLabel="Creando tu cuenta…"
        fields={[
          { name: "full_name", label: "Tu nombre", type: "text", placeholder: "Nombre y apellidos", autoComplete: "name" },
          { name: "company_name", label: "Nombre de tu negocio", type: "text", placeholder: "Mi empresa", autoComplete: "organization" },
          { name: "email", label: "Email", type: "email", placeholder: "tu@empresa.com", autoComplete: "email" },
          { name: "password", label: "Contraseña", type: "password", placeholder: "Mínimo 8 caracteres", autoComplete: "new-password" },
        ]}
        footer={{ text: "¿Ya tienes cuenta?", linkLabel: "Inicia sesión", href: "/acceso" }}
      />
    </>
  );
}
