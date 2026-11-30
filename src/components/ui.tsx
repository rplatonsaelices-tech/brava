import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Bell, Search } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          <span className="text-silver-gradient">{title}</span>
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function TopBar({
  user,
}: {
  user: { name: string; role: string; initials: string };
}) {
  return (
    <div className="hidden items-center justify-between gap-4 border-b border-border px-8 py-3 lg:flex">
      <label className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted focus-within:border-silver-dim">
        <Search size={16} />
        <input
          className="w-full bg-transparent text-text placeholder:text-muted focus:outline-none"
          placeholder="Buscar contactos, oportunidades, tareas…"
        />
      </label>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="relative rounded-lg p-2 text-silver hover:bg-surface-2"
          aria-label="Notificaciones"
        >
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-strong" />
        </button>
        <div className="flex items-center gap-3">
          <Avatar initials={user.initials} />
          <div className="leading-tight">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-border bg-surface p-5 ${className}`}
    >
      {children}
    </section>
  );
}

export function CardTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="text-sm font-medium text-silver">{children}</h2>
      {action}
    </div>
  );
}

export function Change({ value }: { value: number }) {
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-medium ${
        up ? "text-success" : "text-danger"
      }`}
    >
      <Icon size={14} />
      {up ? "+" : ""}
      {value.toLocaleString("es-ES")} %
    </span>
  );
}

export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md";
}) {
  const dims = size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs";
  return (
    <span
      className={`inline-flex ${dims} shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 font-semibold text-silver`}
    >
      {initials}
    </span>
  );
}

export function Progress({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <div
        className="h-full rounded-full bg-gradient-to-r from-brand to-brand-strong"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "success" | "danger";
}) {
  const tones = {
    neutral: "border-border bg-surface-2 text-silver",
    brand: "border-brand/50 bg-brand-soft text-[#e7a3ae]",
    success: "border-success/30 bg-success/10 text-success",
    danger: "border-danger/30 bg-danger/10 text-danger",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
}: {
  children: ReactNode;
  variant?: "primary" | "ghost";
}) {
  const styles =
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-strong border-brand-strong/60"
      : "bg-surface text-silver hover:bg-surface-2 border-border";
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${styles}`}
    >
      {children}
    </button>
  );
}

export function DemoNotice() {
  return (
    <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted">
      Prototipo con datos de ejemplo. Aún no hay datos reales conectados.
    </p>
  );
}
