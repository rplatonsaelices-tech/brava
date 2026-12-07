# BRAVA · Landing

Landing page estática (HTML + Tailwind CSS v4 + JavaScript vanilla). No necesita servidor de aplicaciones: se puede desplegar tal cual en cualquier hosting estático (Netlify, Vercel, GitHub Pages, etc.).

## Estructura

```
index.html              Página completa (25 secciones + header, footer y aviso de cookies)
src/input.css           Sistema de diseño: tokens de color, tipografías y componentes (fuente de Tailwind)
assets/css/styles.css   CSS compilado (no editar a mano)
assets/js/main.js       Animaciones e interacciones, una función init por sección
assets/vendor/          cobe (globo 3D) y lenis (scroll suave), copiados desde node_modules
assets/img/             Símbolo BRAVA, proyectos/ (esfera de proyectos) y placeholders/
scripts/vendor.mjs      Copia las librerías de node_modules a assets/vendor
```

## Desarrollo

```bash
npm install
npm run build        # copia vendors + compila el CSS
npm run watch:css    # recompila el CSS al editar index.html / src/input.css
```

Para verlo en local hace falta servir la carpeta por HTTP (los módulos JS no cargan desde `file://`), por ejemplo `npx serve .` o la extensión Live Server.

## Personalización rápida

- **Colores**: bloque `@theme` en `src/input.css` (`--color-paper`, `--color-ink`, acentos `--color-aqua`, `--color-amber`, …).
- **Tipografías**: `--font-display`, `--font-sans`, `--font-mono` en `src/input.css` y el `<link>` de Google Fonts en `index.html`.
- **Cuenta atrás**: `initHeader()` en `assets/js/main.js` (por defecto, hasta el próximo 28 de diciembre).
- **Cifras animadas**: `initCounters()` (`targets`).
- **Vídeo**: añade `data-video-src="https://…"` al botón de play de la sección `#vsl`.
- **Precios**: `PLANS` en `initJoin()`.
- **Test de encaje (Fit Scorecard)**: array `QUIZ` en `assets/js/main.js`.

## Contenido provisional

Todos los textos, cifras, nombres ("Member 01"…), testimonios e imágenes de `assets/img/placeholders/` son **provisionales** y proceden de la web de referencia. Deben sustituirse por contenido real de BRAVA antes de publicar.
