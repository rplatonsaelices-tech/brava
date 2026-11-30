import Image from "next/image";

/** Logotipo oficial de BRAVA (archivo en /public/brava-logo.png, fondo transparente). */
export function BravaLogo({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/brava-logo.png"
      alt="BRAVA"
      width={size}
      height={size}
      priority
      className="shrink-0 select-none"
    />
  );
}
