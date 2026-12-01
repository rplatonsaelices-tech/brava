# BRAVA

Portal y CRM para dueños de negocios físicos, startups e infoproductores que quieren tenerlo todo integrado en una misma plataforma.

> Estado actual: **prototipo visual con datos de ejemplo** (sin base de datos ni usuarios reales todavía).

## Decisiones de producto

- **Usuarios**: el cliente (empresa), su equipo y, si crea formaciones, sus clientes finales (alumnos).
- **Clientes objetivo**: negocios físicos, startups e infoproductores.
- **Prioridad de lanzamiento**: Fase 1 (CRM), Fase 3 (Equipo) y Fase 4 (Marketing y automatizaciones).
- **Marca**: se muestra el logotipo de BRAVA, no el nombre completo. Estética profesional en negro, blanco y plata, con detalles en burdeos.
- **Precios** (sin límite de personas en el equipo en ningún plan; 14 días de prueba gratis):
  - Mensual: 97 €/mes
  - Anual: 970 €/año (2 meses gratis)
  - Fundadores (de por vida, con todas las actualizaciones): 47 €/mes o 470 €/año
- **Diferenciador**: módulo **MATCH**, un directorio de fundadores y negocios de la plataforma donde la IA recomienda contactos según lo que necesitas. Será lo último que se construya.

## Hoja de ruta

| Fase | Módulo | Estado |
|---|---|---|
| 0 | Cimientos: acceso, multiempresa, roles y diseño base | Hecho, pendiente de activar con la clave de Supabase |
| 1 | CRM: pipeline, contactos, tareas y panel principal | Prototipo |
| 2 | Finanzas: ingresos, gastos, Stripe y Whop | Pendiente |
| 3 | Equipo: KPIs, objetivos y calendarios | Prototipo |
| 4 | Marketing: email, WhatsApp y automatizaciones | Prototipo |
| 4B | Estudio de contenido IA (Claude) y publicación en Meta | En diseño |
| 5 | Formaciones | Pendiente |
| 6 | Proveedores e inventario | Pendiente |
| 7 | Informes: Google Analytics 4 y Tag Manager | Pendiente |
| 8 | Suscripciones de BRAVA (planes, prueba gratuita, precio fundadores) y panel de superadministración | Pendiente |
| 9 | MATCH: directorio de negocios y recomendaciones de contactos con IA | Pendiente |

Añadidos para más adelante (redes sociales por separado, checklist de implementación, formación propia de BRAVA, auditorías de estrategia…): ver [`docs/ideas-pendientes.md`](docs/ideas-pendientes.md).

## Tecnología

- [Next.js](https://nextjs.org) con TypeScript y Tailwind CSS
- Alojamiento en Vercel
- Próximamente: Supabase (base de datos, usuarios y archivos), Stripe, Whop, API de Claude y APIs de Meta

## Desarrollo local

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Estructura

- `src/app/(auth)/`: acceso, registro y acciones de sesión
- `src/proxy.ts`: protege el portal (sin sesión → /acceso)
- `src/lib/supabase/`: conexión con Supabase
- `supabase/migrations/`: estructura de la base de datos (tablas y reglas de seguridad)
- `src/app/(app)/`: secciones del portal (panel, pipeline, contactos, tareas, objetivos, calendario, automatizaciones, estudio IA…)
- `src/components/`: componentes reutilizables (menú, tarjetas, logotipo…)
- `src/lib/demo-data.ts`: datos de ejemplo del prototipo
- `src/app/globals.css`: paleta de colores de la marca
