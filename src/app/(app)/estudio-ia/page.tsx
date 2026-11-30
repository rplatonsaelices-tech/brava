import { Sparkles } from "lucide-react";
import { Badge, Card, CardTitle, PageHeader } from "@/components/ui";

const steps = [
  { title: "Kit de marca", text: "Tono, mensaje, público y estilo visual de tu negocio." },
  { title: "Competencia", text: "Anuncios y publicaciones públicas vía las APIs oficiales de Meta." },
  { title: "Análisis con Claude", text: "Qué funciona y por qué: ganchos, formatos y temas." },
  { title: "Modelar a tu marca", text: "Se adapta el patrón, nunca se copia el contenido." },
  { title: "Variaciones", text: "Ganchos, copies, guiones y versiones para anuncios." },
  { title: "Aprobar y publicar", text: "Calendario editorial y publicación en Instagram y Facebook." },
];

export default function EstudioIAPage() {
  return (
    <>
      <PageHeader
        title="Estudio de contenido IA"
        subtitle="Analiza a tu competencia y crea contenido con tu voz, impulsado por Claude."
      />
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/30 blur-3xl" />
        <div className="relative flex flex-col gap-3">
          <Badge tone="brand">Fase 4B · En diseño</Badge>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Sparkles size={20} className="text-brand-strong" />
            Así funcionará
          </h2>
          <p className="max-w-2xl text-sm text-muted">
            Este módulo aún no está activo. Este es el recorrido que tendrá tu cliente.
          </p>
        </div>
      </Card>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {steps.map((s, i) => (
          <Card key={s.title}>
            <CardTitle>
              <span className="mr-2 text-brand-strong">{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </CardTitle>
            <p className="text-sm text-muted">{s.text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
