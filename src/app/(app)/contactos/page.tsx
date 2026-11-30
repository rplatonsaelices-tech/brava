import { Plus } from "lucide-react";
import { Badge, Button, Card, DemoNotice, PageHeader } from "@/components/ui";
import { contacts, euro } from "@/lib/demo-data";

export default function ContactosPage() {
  return (
    <>
      <PageHeader
        title="Contactos"
        subtitle="Todas las personas y empresas con las que trabaja tu negocio."
        actions={
          <>
            <Button variant="ghost">Importar CSV</Button>
            <Button>
              <Plus size={16} /> Nuevo contacto
            </Button>
          </>
        }
      />
      <DemoNotice />
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Nombre</th>
              <th className="px-5 py-3 font-medium">Empresa</th>
              <th className="px-5 py-3 font-medium">Etapa</th>
              <th className="px-5 py-3 font-medium">Origen</th>
              <th className="px-5 py-3 text-right font-medium">Valor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {contacts.map((c) => (
              <tr key={c.email} className="hover:bg-surface-2/50">
                <td className="px-5 py-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted">{c.email}</p>
                </td>
                <td className="px-5 py-3 text-silver">{c.company}</td>
                <td className="px-5 py-3">
                  <Badge tone={c.stage === "Ganado" ? "success" : "neutral"}>{c.stage}</Badge>
                </td>
                <td className="px-5 py-3 text-muted">{c.source}</td>
                <td className="px-5 py-3 text-right font-medium">{euro(c.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
