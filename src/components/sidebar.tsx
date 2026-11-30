"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Lock, Menu, X } from "lucide-react";
import { useState } from "react";
import { BravaLogo } from "./brava-logo";
import { navGroups } from "./nav";
import { signOut } from "@/app/(auth)/actions";

type SidebarProps = { orgName: string; subtitle: string };

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-6">
      {navGroups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-silver-dim">
            {group.title}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      active
                        ? "bg-surface-2 text-text"
                        : "text-muted hover:bg-surface-2/60 hover:text-text"
                    }`}
                  >
                    {active && (
                      <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand-strong" />
                    )}
                    <Icon
                      size={17}
                      className={active ? "text-brand-strong" : "text-silver-dim group-hover:text-silver"}
                    />
                    <span className="flex-1">{item.label}</span>
                    {item.soon && <Lock size={13} className="text-silver-dim" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SignOutButton() {
  return (
    <form action={signOut} className="mt-auto">
      <button
        type="submit"
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2/60 hover:text-text"
      >
        <LogOut size={17} className="text-silver-dim" />
        Cerrar sesión
      </button>
    </form>
  );
}

function Brand({ orgName, subtitle }: SidebarProps) {
  return (
    <Link href="/panel" className="flex items-center gap-3 px-3">
      <BravaLogo size={42} />
      <div className="leading-tight">
        <p className="text-sm font-semibold">{orgName}</p>
        <p className="text-xs text-muted">{subtitle}</p>
      </div>
    </Link>
  );
}

export function Sidebar(props: SidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Escritorio */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-8 overflow-y-auto border-r border-border bg-surface px-3 py-6 lg:flex">
        <Brand {...props} />
        <NavLinks />
        <SignOutButton />
      </aside>

      {/* Móvil */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <Brand {...props} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-silver hover:bg-surface-2"
          aria-label="Abrir menú"
        >
          <Menu size={20} />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-72 flex-col gap-8 overflow-y-auto border-r border-border bg-surface px-3 py-6">
            <div className="flex items-center justify-between">
              <Brand {...props} />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-silver hover:bg-surface-2"
                aria-label="Cerrar menú"
              >
                <X size={18} />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
            <SignOutButton />
          </aside>
        </div>
      )}
    </>
  );
}
