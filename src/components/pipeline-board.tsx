"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import { Avatar } from "./ui";
import { euro, type Deal, type Stage } from "@/lib/demo-data";

/** Tablero del pipeline: arrastra las tarjetas entre etapas. */
export function PipelineBoard({
  stages,
  initialDeals,
}: {
  stages: Stage[];
  initialDeals: Deal[];
}) {
  const [items, setItems] = useState(initialDeals);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);

  function moveTo(stageId: string) {
    if (!dragId) return;
    setItems((prev) =>
      prev.map((d) =>
        d.id === dragId && d.stage !== stageId
          ? { ...d, stage: stageId, daysInStage: 0 }
          : d,
      ),
    );
    setDragId(null);
    setOverStage(null);
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <div className="flex min-w-max gap-4">
        {stages.map((stage) => {
          const list = items.filter((d) => d.stage === stage.id);
          const total = list.reduce((s, d) => s + d.value, 0);
          const isOver = overStage === stage.id;
          return (
            <div
              key={stage.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOverStage(stage.id);
              }}
              onDragLeave={() => setOverStage(null)}
              onDrop={() => moveTo(stage.id)}
              className={`flex w-72 flex-col rounded-2xl border bg-surface p-3 transition-colors ${
                isOver ? "border-brand-strong" : "border-border"
              }`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-medium">{stage.name}</h2>
                  <span className="rounded-full bg-surface-2 px-2 text-xs text-muted">
                    {list.length}
                  </span>
                </div>
                <span className="text-xs text-silver">{euro(total)}</span>
              </div>
              <ul className="flex min-h-24 flex-col gap-2">
                {list.map((d) => (
                  <li
                    key={d.id}
                    draggable
                    onDragStart={() => setDragId(d.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setOverStage(null);
                    }}
                    className={`cursor-grab rounded-xl border border-border bg-surface-2 p-3 active:cursor-grabbing ${
                      dragId === d.id ? "opacity-40" : ""
                    }`}
                  >
                    <p className="text-sm font-medium">{d.title}</p>
                    <p className="text-xs text-muted">{d.company}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-semibold text-silver">
                        {euro(d.value)}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-[11px] text-muted">
                          <Clock size={12} />
                          {d.daysInStage === 0 ? "hoy" : `${d.daysInStage} d`}
                        </span>
                        <Avatar initials={d.owner} size="sm" />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
