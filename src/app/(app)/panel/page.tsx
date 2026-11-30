import Link from "next/link";
import { Plus } from "lucide-react";
import { RevenueChart } from "@/components/revenue-chart";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardTitle,
  Change,
  DemoNotice,
  PageHeader,
  Progress,
} from "@/components/ui";
import {
  automations,
  deals,
  euro,
  kpis,
  monthlyRevenue,
  pipelineStages,
  tasks,
  team,
} from "@/lib/demo-data";
import { getPortalContext } from "@/lib/session";

export default async function PanelPage() {
  const ctx = await getPortalContext();
  const stageTotals = pipelineStages.map((s) => {
    const list = deals.filter((d) => d.stage === s.id);
    return {
      ...s,
      count: list.length,
      value: list.reduce((sum, d) => sum + d.value, 0),
    };
  });
  const maxStage = Math.max(...stageTotals.map((s) => s.value));
  const yearTotal = monthlyRevenue.reduce((s, m) => s + m.value, 0);
  const pendingToday = tasks.filter((t) => !t.done).slice(0, 4);

  return (
    <>
      <PageHeader
        title={`Hola, ${ctx.user.firstName}`}
        subtitle="Así va tu negocio hoy."
        actions={
          <>
            <Button variant="ghost">Exportar</Button>
            <Button>
              <Plus size={16} /> Nueva oportunidad
            </Button>
          </>
        }
      />
      <DemoNotice />

      {/* KPIs principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <p className="text-xs uppercase tracking-wider text-muted">{k.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{k.value}</p>
            <div className="mt-2 flex items-center gap-2">
              <Change value={k.change} />
              <span className="text-xs text-muted">{k.hint}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Facturación */}
        <Card className="xl:col-span-2">
          <CardTitle action={<Badge>Últimos 12 meses</Badge>}>Crecimiento de la facturación</CardTitle>
          <div className="mb-2 flex items-baseline gap-3">
            <p className="text-3xl font-semibold tracking-tight">{euro(yearTotal)}</p>
            <Change value={85.9} />
            <span className="text-xs text-muted">vs. diciembre del año pasado</span>
          </div>
          <RevenueChart data={monthlyRevenue} />
        </Card>

        {/* Embudo */}
        <Card>
          <CardTitle
            action={
              <Link href="/pipeline" className="text-xs text-silver-dim hover:text-silver">
                Ver pipeline →
              </Link>
            }
          >
            Estado del embudo
          </CardTitle>
          <ul className="flex flex-col gap-4">
            {stageTotals.map((s) => (
              <li key={s.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-silver">{s.name}</span>
                  <span className="text-muted">
                    {s.count} · <span className="text-text">{euro(s.value)}</span>
                  </span>
                </div>
                <Progress value={(s.value / maxStage) * 100} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Tareas */}
        <Card>
          <CardTitle
            action={
              <Link href="/tareas" className="text-xs text-silver-dim hover:text-silver">
                Ver todas →
              </Link>
            }
          >
            Tareas pendientes
          </CardTitle>
          <ul className="flex flex-col divide-y divide-border">
            {pendingToday.map((t) => (
              <li key={t.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar initials={t.owner} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{t.title}</p>
                  <p className="text-xs text-muted">{t.due}</p>
                </div>
                {t.priority === "alta" && <Badge tone="brand">Alta</Badge>}
              </li>
            ))}
          </ul>
        </Card>

        {/* Objetivos del equipo */}
        <Card>
          <CardTitle
            action={
              <Link href="/objetivos" className="text-xs text-silver-dim hover:text-silver">
                Ver KPIs →
              </Link>
            }
          >
            Objetivos del equipo
          </CardTitle>
          <ul className="flex flex-col gap-4">
            {team.map((m) => {
              const pct = Math.round((m.current / m.target) * 100);
              return (
                <li key={m.initials} className="flex items-center gap-3">
                  <Avatar initials={m.initials} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="truncate text-silver">{m.goalLabel}</span>
                      <span className="text-muted">{pct} %</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Automatizaciones */}
        <Card>
          <CardTitle
            action={
              <Link href="/automatizaciones" className="text-xs text-silver-dim hover:text-silver">
                Gestionar →
              </Link>
            }
          >
            Automatizaciones de marketing
          </CardTitle>
          <ul className="flex flex-col divide-y divide-border">
            {automations.map((a) => (
              <li key={a.name} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm">{a.name}</p>
                  <p className="text-xs text-muted">
                    {a.channel} · {a.rate}
                  </p>
                </div>
                <Badge tone={a.active ? "success" : "neutral"}>
                  {a.active ? "Activa" : "Pausada"}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
