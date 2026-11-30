import Link from "next/link";
import { BravaLogo } from "@/components/brava-logo";

/** Pantalla de acceso (provisional: aún no hay usuarios reales). */
export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-brand/25 blur-[120px]" />
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-surface/90 p-8 backdrop-blur">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <BravaLogo size={132} />
          <div>
            <h1 className="text-xl font-semibold">
              <span className="text-silver-gradient">Bienvenida de nuevo</span>
            </h1>
            <p className="mt-1 text-sm text-muted">Accede al portal de tu negocio.</p>
          </div>
        </div>
        <form className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-silver">Email</span>
            <input
              type="email"
              placeholder="tu@empresa.com"
              className="rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-text placeholder:text-muted focus:border-silver-dim focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-silver">Contraseña</span>
            <input
              type="password"
              placeholder="••••••••"
              className="rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-text placeholder:text-muted focus:border-silver-dim focus:outline-none"
            />
          </label>
          <Link
            href="/panel"
            className="mt-3 rounded-lg border border-brand-strong/60 bg-brand py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-brand-strong"
          >
            Entrar (demo)
          </Link>
        </form>
        <p className="mt-6 text-center text-xs text-muted">
          Prototipo: el acceso real se activará en la Fase 0.
        </p>
      </div>
    </main>
  );
}
