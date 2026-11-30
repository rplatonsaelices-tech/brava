import { ComingSoon } from "@/components/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      title="Formaciones"
      phase="Fase 5"
      features={["Cursos con módulos, vídeos y PDF", "Acceso para los clientes finales (alumnos)", "Venta de formaciones con Stripe"]}
    />
  );
}
