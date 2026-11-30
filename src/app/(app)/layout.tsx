import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/ui";
import { getPortalContext } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getPortalContext();
  const orgName = ctx.org?.name ?? "Sin empresa";
  const subtitle = ctx.mode === "demo" ? "Modo demostración" : (ctx.org?.roleLabel ?? "");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar orgName={orgName} subtitle={subtitle} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={{
            name: ctx.user.fullName,
            role: ctx.org?.roleLabel ?? "",
            initials: ctx.user.initials,
          }}
        />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
          {ctx.mode === "live" && !ctx.org ? (
            <p className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
              Tu usuario todavía no pertenece a ninguna empresa. Pide a la persona
              administradora que te invite.
            </p>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
