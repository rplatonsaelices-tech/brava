import { ComingSoon } from "@/components/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      title="Proveedores e inventario"
      phase="Fase 6"
      features={["Ficha de proveedores", "Productos y stock", "Alertas de stock bajo y pedidos"]}
    />
  );
}
