import { BravaLogo } from "@/components/brava-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-brand/25 blur-[120px]" />
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-surface/90 p-8 backdrop-blur">
        <div className="mb-6 flex justify-center">
          <BravaLogo size={120} />
        </div>
        {children}
      </div>
    </main>
  );
}
