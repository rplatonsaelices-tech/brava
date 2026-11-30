import { euro } from "@/lib/demo-data";

type Point = { month: string; value: number };

/** Gráfico de área de facturación mensual (SVG puro, sin librerías). */
export function RevenueChart({ data }: { data: Point[] }) {
  const width = 720;
  const height = 240;
  const padX = 8;
  const padTop = 16;
  const padBottom = 4;
  const max = Math.ceil(Math.max(...data.map((d) => d.value)) / 10000) * 10000;
  const stepX = (width - padX * 2) / (data.length - 1);
  const y = (v: number) =>
    padTop + (1 - v / max) * (height - padTop - padBottom);
  const points = data.map((d, i) => [padX + i * stepX, y(d.value)] as const);
  const line = points.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join(" ");
  const area = `${line} L${points.at(-1)![0]},${height - padBottom} L${points[0][0]},${height - padBottom} Z`;
  const gridValues = [0.25, 0.5, 0.75, 1].map((f) => f * max);
  const last = points.at(-1)!;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full"
        role="img"
        aria-label="Facturación de los últimos 12 meses"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a12a3d" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a12a3d" stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridValues.map((v) => (
          <line
            key={v}
            x1={padX}
            x2={width - padX}
            y1={y(v)}
            y2={y(v)}
            stroke="#2a2a2f"
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={area} fill="url(#rev-fill)" />
        <path
          d={line}
          fill="none"
          stroke="#c8cad0"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        {points.map(([px, py], i) => (
          <g key={data[i].month}>
            <title>{`${data[i].month}: ${euro(data[i].value)}`}</title>
            <circle cx={px} cy={py} r="10" fill="transparent" />
          </g>
        ))}
        <circle cx={last[0]} cy={last[1]} r="4.5" fill="#a12a3d" stroke="#fff" strokeWidth="1.5" />
      </svg>
      <div className="flex justify-between px-1 pt-1 text-[11px] text-silver-dim">
        {data.map((d, i) => (
          <span key={d.month} className={i % 2 ? "hidden sm:inline" : ""}>
            {d.month}
          </span>
        ))}
      </div>
    </div>
  );
}
