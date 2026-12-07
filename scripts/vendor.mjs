// Copies third-party browser builds into assets/vendor (no CDN at runtime).
import { mkdirSync, copyFileSync } from 'node:fs';
mkdirSync('assets/vendor', { recursive: true });
copyFileSync('node_modules/cobe/dist/index.esm.js', 'assets/vendor/cobe.esm.js');
copyFileSync('node_modules/lenis/dist/lenis.min.js', 'assets/vendor/lenis.min.js');
copyFileSync('node_modules/lenis/dist/lenis.css', 'assets/vendor/lenis.css');
console.log('vendor ok');
