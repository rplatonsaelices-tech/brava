@AGENTS.md

# BRAVA · contexto del proyecto

- Portal y CRM SaaS para negocios físicos, startups e infoproductores. La fundadora no es programadora: explica en español, en lenguaje sencillo y paso a paso.
- Decisiones de producto, precios y hoja de ruta: `README.md`.
- Ideas para más adelante (redes sociales por separado, checklist de implementación, formación propia de BRAVA, auditorías…): `docs/ideas-pendientes.md`. No son prioritarias: primero las fases 1 (CRM), 3 (Equipo) y 4 (Marketing).
- Stack: Next.js 16 + TypeScript + Tailwind 4, Supabase (auth, base de datos con RLS por empresa), alojamiento en Vercel.
- Base de datos: los cambios van como archivos SQL idempotentes en `supabase/migrations/`. Toda tabla de datos de cliente lleva `org_id` y políticas RLS.
- Marca: logo en `public/brava-logo.png`; burdeos oficial `#661923`; base negro, blanco y plata (`src/app/globals.css`).
- Nunca guardar en el repositorio claves secretas (secret key / service_role de Supabase, Stripe, Meta, Anthropic…).
