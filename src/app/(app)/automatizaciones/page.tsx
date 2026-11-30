import { Mail, MessageCircle, Plus, Zap } from "lucide-react";
import { Badge, Button, Card, CardTitle, DemoNotice, PageHeader } from "@/components/ui";
import { automations } from "@/lib/demo-data";

const channelIcon = {
  Email: Mail,
  WhatsApp: MessageCircle,
  Instagram: Zap,
} as const;

export default function AutomatizacionesPage() {
  return (
    <>
      <PageHeader
        title="Automatizaciones"
        subtitle="Email marketing, WhatsApp y mensajes automáticos en redes."
        actions={
          <Button>
            <Plus size={16} /> Nueva automatización
          </Button>
        }
      />
      <DemoNotice />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Mensajes enviados este mes", value: "2.094" },
          { label: "Tasa media de apertura", value: "52 %" },
          { label: "Leads generados por automatizaciones", value: "64" },
        ].map((s) => (
          <Card key={s.label}>
            <p className="text-xs uppercase tracking-wider text-muted">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-0">
        <div className="px-5 pt-5">
          <CardTitle>Flujos activos</CardTitle>
        </div>
        <ul className="divide-y divide-border">
          {automations.map((a) => {
            const Icon = channelIcon[a.channel as keyof typeof channelIcon];
            return (
              <li key={a.name} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-2 text-silver">
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.name}</p>
                  <p className="text-xs text-muted">Cuando: {a.trigger}</p>
                </div>
                <div className="text-right text-xs text-muted">
                  <p className="text-sm text-text">{a.sent.toLocaleString("es-ES")} envíos</p>
                  <p>{a.rate}</p>
                </div>
                <Badge tone={a.active ? "success" : "neutral"}>
                  {a.active ? "Activa" : "Pausada"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
