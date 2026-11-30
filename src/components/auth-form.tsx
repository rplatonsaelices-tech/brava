"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/(auth)/actions";

type Field = {
  name: string;
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
};

export function AuthForm({
  action,
  fields,
  submitLabel,
  pendingLabel,
  footer,
  demo,
}: {
  action: (state: AuthState, form: FormData) => Promise<AuthState>;
  fields: Field[];
  submitLabel: string;
  pendingLabel: string;
  footer: { text: string; linkLabel: string; href: string };
  demo: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  if (state?.info) {
    return (
      <p className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        {state.info}
      </p>
    );
  }

  return (
    <>
      <form action={formAction} className="flex flex-col gap-3">
        {fields.map((f) => (
          <label key={f.name} className="flex flex-col gap-1.5 text-sm">
            <span className="text-silver">{f.label}</span>
            <input
              name={f.name}
              type={f.type}
              placeholder={f.placeholder}
              autoComplete={f.autoComplete}
              required={!demo}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-text placeholder:text-muted focus:border-silver-dim focus:outline-none"
            />
          </label>
        ))}
        {state?.error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="mt-3 rounded-lg border border-brand-strong/60 bg-brand py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-strong disabled:opacity-60"
        >
          {pending ? pendingLabel : demo ? `${submitLabel} (demo)` : submitLabel}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {footer.text}{" "}
        <Link href={footer.href} className="text-silver underline-offset-4 hover:underline">
          {footer.linkLabel}
        </Link>
      </p>
      {demo && (
        <p className="mt-3 text-center text-xs text-muted">
          Modo demostración: falta conectar la clave de Supabase.
        </p>
      )}
    </>
  );
}
