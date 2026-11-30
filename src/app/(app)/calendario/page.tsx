import { Plus } from "lucide-react";
import { Badge, Button, Card, DemoNotice, PageHeader } from "@/components/ui";
import { calendarEvents, weekDays } from "@/lib/demo-data";

const START = 8;
const END = 18;
const HOUR_PX = 56;

const departmentStyle = {
  Ventas: "border-l-brand-strong bg-brand-soft",
  Marketing: "border-l-silver bg-silver/10",
  Dirección: "border-l-silver-dim bg-surface-2",
} as const;

function formatHour(h: number) {
  const hours = Math.floor(h);
  const minutes = Math.round((h - hours) * 60);
  return `${hours}:${minutes.toString().padStart(2, "0")}`;
}

export default function CalendarioPage() {
  const hours = Array.from({ length: END - START }, (_, i) => START + i);

  return (
    <>
      <PageHeader
        title="Calendario del equipo"
        subtitle="Semana del 30 de noviembre al 4 de diciembre."
        actions={
          <>
            <Button variant="ghost">Conectar Google Calendar</Button>
            <Button>
              <Plus size={16} /> Nuevo evento
            </Button>
          </>
        }
      />
      <DemoNotice />
      <div className="flex flex-wrap gap-2">
        <Badge tone="brand">Ventas</Badge>
        <Badge>Marketing</Badge>
        <Badge>Dirección</Badge>
      </div>

      <Card className="overflow-x-auto p-0">
        <div className="grid min-w-[760px] grid-cols-[56px_repeat(5,1fr)]">
          <div className="border-b border-border" />
          {weekDays.map((d, i) => (
            <div
              key={d}
              className={`border-b border-l border-border px-3 py-3 text-sm ${
                i === 0 ? "font-semibold text-text" : "text-silver"
              }`}
            >
              {d}
              {i === 0 && (
                <span className="ml-2 rounded-full bg-brand px-1.5 py-0.5 text-[10px] text-white">
                  Hoy
                </span>
              )}
            </div>
          ))}

          <div className="relative">
            {hours.map((h) => (
              <div
                key={h}
                style={{ height: HOUR_PX }}
                className="pr-2 pt-1 text-right text-[11px] text-silver-dim"
              >
                {h}:00
              </div>
            ))}
          </div>
          {weekDays.map((d, dayIndex) => (
            <div key={d} className="relative border-l border-border">
              {hours.map((h) => (
                <div
                  key={h}
                  style={{ height: HOUR_PX }}
                  className="border-b border-border/60"
                />
              ))}
              {calendarEvents
                .filter((e) => e.day === dayIndex)
                .map((e) => (
                  <div
                    key={e.id}
                    className={`absolute inset-x-1.5 overflow-hidden rounded-md border-l-2 px-2 py-1 ${departmentStyle[e.department]}`}
                    style={{
                      top: (e.start - START) * HOUR_PX + 2,
                      height: (e.end - e.start) * HOUR_PX - 4,
                    }}
                  >
                    <p className="truncate text-xs font-medium">{e.title}</p>
                    <p className="text-[11px] text-muted">
                      {formatHour(e.start)}–{formatHour(e.end)} · {e.owner}
                    </p>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
