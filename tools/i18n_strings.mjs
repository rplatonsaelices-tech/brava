// Print STRINGS from assets/js/i18n.js as JSON (used by tools/ghl_build.py).
globalThis.window = globalThis;
globalThis.document = { documentElement: { dataset: {} } };
globalThis.localStorage = { getItem: () => null };
Object.defineProperty(globalThis, 'navigator', { value: { language: 'es' }, configurable: true });
const { STRINGS } = await import('../assets/js/i18n.js');
process.stdout.write(JSON.stringify(STRINGS));
