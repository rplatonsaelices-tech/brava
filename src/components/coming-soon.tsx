import { Lock } from "lucide-react";
import { Badge, Card, PageHeader } from "./ui";

export function ComingSoon({
  title,
  phase,
  features,
}: {
  title: string;
  phase: string;
  features: string[];
}) {
  return (
    <>
      <PageHeader title={title} subtitle="Este módulo llegará en una fase posterior." />
      <Card className="flex flex-col items-start gap-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface-2 text-silver">
          <Lock size={18} />
        </span>
        <Badge tone="brand">{phase}</Badge>
        <ul className="flex flex-col gap-2 text-sm text-muted">
          {features.map((f) => (
            <li key={f} className="flex gap-2">
              <span className="text-brand-strong">•</span>
              {f}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
