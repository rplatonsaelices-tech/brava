import { Plus } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardTitle,
  DemoNotice,
  PageHeader,
  Progress,
} from "@/components/ui";
import { departmentGoals, euro, team } from "@/lib/demo-data";

function formatGoal(value: number, unit: string) {
  return unit === "€" ? euro(value) : `${value.toLocaleString("es-ES")} ${unit}`;
}

export default function ObjetivosPage() {
  return (
    <>
      <PageHeader
        title="KPIs y objetivos"
        subtitle="El progreso de cada persona y cada departamento este mes."
        actions={
          <Button>
            <Plus size={16} /> Nuevo objetivo
          </Button>
        }
      />
      <DemoNotice />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {team.map((m) => {
          const pct = Math.round((m.current / m.target) * 100);
          const taskPct = Math.round((m.tasksDone / m.tasksTotal) * 100);
          return (
            <Card key={m.initials}>
              <div className="mb-5 flex items-center gap-3">
                <Avatar initials={m.initials} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-muted">{m.department}</p>
                </div>
                <Badge tone={pct >= 85 ? "success" : pct >= 60 ? "neutral" : "danger"}>
                  {pct >= 85 ? "En camino" : pct >= 60 ? "Atención" : "En riesgo"}
                </Badge>
              </div>
              <div className="flex flex-col gap-4">
                <div>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-silver">{m.goalLabel}</span>
                    <span className="text-muted">
                      {formatGoal(m.current, m.unit)} / {formatGoal(m.target, m.unit)}
                    </span>
                  </div>
                  <Progress value={pct} />
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-silver">Tareas completadas</span>
                    <span className="text-muted">
                      {m.tasksDone} / {m.tasksTotal}
                    </span>
                  </div>
                  <Progress value={taskPct} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardTitle>Objetivos por departamento</CardTitle>
        <ul className="flex flex-col gap-5">
          {departmentGoals.map((g) => (
            <li key={g.department}>
              <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-sm">
                <span>
                  <span className="text-muted">{g.department} · </span>
                  <span className="text-silver">{g.label}</span>
                </span>
                <span className="text-muted">{g.progress} %</span>
              </div>
              <Progress value={g.progress} />
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
