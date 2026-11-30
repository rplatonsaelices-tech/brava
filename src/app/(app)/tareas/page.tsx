import { Plus } from "lucide-react";
import { TaskList } from "@/components/task-list";
import { Button, DemoNotice, PageHeader } from "@/components/ui";
import { tasks } from "@/lib/demo-data";

export default function TareasPage() {
  return (
    <>
      <PageHeader
        title="Tareas"
        subtitle="Lo que tiene que hacer cada persona del equipo, y para cuándo."
        actions={
          <Button>
            <Plus size={16} /> Nueva tarea
          </Button>
        }
      />
      <DemoNotice />
      <TaskList initialTasks={tasks} />
    </>
  );
}
