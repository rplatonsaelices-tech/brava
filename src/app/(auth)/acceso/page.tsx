import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Acceso · BRAVA" };

export default function AccesoPage() {
  return (
    <>
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold">
          <span className="text-silver-gradient">Bienvenida de nuevo</span>
        </h1>
        <p className="mt-1 text-sm text-muted">Accede al portal de tu negocio.</p>
      </div>
      <AuthForm
        action={signIn}
        demo={!isSupabaseConfigured}
        submitLabel="Entrar"
        pendingLabel="Entrando…"
        fields={[
          { name: "email", label: "Email", type: "email", placeholder: "tu@empresa.com", autoComplete: "email" },
          { name: "password", label: "Contraseña", type: "password", placeholder: "••••••••", autoComplete: "current-password" },
        ]}
        footer={{ text: "¿Aún no tienes cuenta?", linkLabel: "Crea tu cuenta", href: "/registro" }}
      />
    </>
  );
}
