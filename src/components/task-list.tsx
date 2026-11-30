"use client";

import { useState } from "react";
import { Circle, CircleCheck } from "lucide-react";
import { Avatar, Badge } from "./ui";
import type { Task } from "@/lib/demo-data";

const filters = [
  { id: "pendientes", label: "Pendientes" },
  { id: "hechas", label: "Hechas" },
  { id: "todas", label: "Todas" },
] as const;

export function TaskList({ initialTasks }: { initialTasks: Task[] }) {
  const [items, setItems] = useState(initialTasks);
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("pendientes");

  const visible = items.filter((t) =>
    filter === "todas" ? true : filter === "hechas" ? t.done : !t.done,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 self-start rounded-lg border border-border bg-surface p-1">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-md px-3 py-1.5 text-sm ${
              filter === f.id ? "bg-surface-2 text-text" : "text-muted hover:text-text"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface">
        {visible.length === 0 && (
          <li className="px-5 py-8 text-center text-sm text-muted">No hay tareas aquí.</li>
        )}
        {visible.map((t) => (
          <li key={t.id} className="flex items-center gap-4 px-5 py-4">
            <button
              type="button"
              aria-label={t.done ? "Marcar como pendiente" : "Marcar como hecha"}
              onClick={() =>
                setItems((prev) =>
                  prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)),
                )
              }
              className="text-silver-dim hover:text-silver"
            >
              {t.done ? <CircleCheck size={20} className="text-success" /> : <Circle size={20} />}
            </button>
            <div className="min-w-0 flex-1">
              <p className={`text-sm ${t.done ? "text-muted line-through" : ""}`}>{t.title}</p>
              <p className="text-xs text-muted">
                {t.due}
                {t.related ? ` · ${t.related}` : ""}
              </p>
            </div>
            <Badge tone={t.priority === "alta" ? "brand" : "neutral"}>
              {t.priority[0].toUpperCase() + t.priority.slice(1)}
            </Badge>
            <Avatar initials={t.owner} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  );
}
