import { ComingSoon } from "@/components/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      title="Finanzas"
      phase="Fase 2"
      features={["Ingresos y gastos por categorías", "Conexión con Stripe y Whop", "Gráficas de crecimiento mes a mes"]}
    />
  );
}
