import { Plus } from "lucide-react";
import { PipelineBoard } from "@/components/pipeline-board";
import { Button, DemoNotice, PageHeader } from "@/components/ui";
import { deals, pipelineStages } from "@/lib/demo-data";

export default function PipelinePage() {
  return (
    <>
      <PageHeader
        title="Pipeline de ventas"
        subtitle="Arrastra las oportunidades entre etapas para actualizar su estado."
        actions={
          <Button>
            <Plus size={16} /> Nueva oportunidad
          </Button>
        }
      />
      <DemoNotice />
      <PipelineBoard stages={pipelineStages} initialDeals={deals} />
    </>
  );
}
