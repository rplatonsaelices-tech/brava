/**
 * Logotipo provisional de BRAVA (monograma "B").
 * Cuando tengamos el archivo del logo real (SVG o PNG), lo guardamos en
 * /public/logo.svg y sustituimos este componente por una <Image>.
 */
import { useId } from "react";

export function BravaLogo({ size = 36 }: { size?: number }) {
  const gradientId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="BRAVA"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#c8cad0" />
          <stop offset="100%" stopColor="#8d9099" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="#7d1d2c" />
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="9.5"
        fill="none"
        stroke="#a12a3d"
      />
      <text
        x="50%"
        y="54%"
        dominantBaseline="middle"
        textAnchor="middle"
        fontFamily="var(--font-geist-sans), Arial, sans-serif"
        fontSize="22"
        fontWeight="700"
        fill={`url(#${gradientId})`}
      >
        B
      </text>
    </svg>
  );
}
