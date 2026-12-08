/* BRAVA language switch (ES / EN).
   Any element with data-i18n="key" takes its content from STRINGS[lang][key].
   When a key is missing for a language, the text written in the HTML is kept,
   so the page can be translated a section at a time. Dynamic text in scripts
   uses t({ es, en }) and re-renders through onLang(). */

const STORE = 'brava-lang';

export const STRINGS = {
  es: {
    'nav.flywheel': 'El Flywheel',
    'nav.phases': 'Las fases',
    'nav.proyectos': 'Proyectos',
    'nav.join': 'Cómo unirte',
    'nav.faq': 'FAQ',
    'bar.short': 'Enero 2027',
    'bar.open': 'Aplicaciones abiertas',
    'bar.full': 'Arrancamos en enero 2027. Cerramos Puertas 28 dic. 5 plazas disponibles.',
    'hero.meta': 'Aplicaciones abiertas para arrancar en enero 2027. Cerramos Puertas 28 dic. 5 plazas disponibles.',
    'spots': '5 plazas disponibles · enero 2027',
    'cta.short': 'Envía “LISTO”',
    'cta': 'Envía “LISTO” a Radha',
    'cta.dm':
      'Escríbeme “LISTO” por <a href="https://www.instagram.com/radhaplaton__/" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-4 transition-opacity hover:opacity-70">Instagram</a>. Es la única puerta de entrada.',
    'fit.chip': 'Test de encaje',
    'fit.title': '¿Eres un miembro perfecto? <span class="follow">20 preguntas. Unos 5 minutos.</span>',
    'fit.intro':
      'Basado en el perfil que comparten las marcas con las que mejor trabajo. <strong class="font-semibold text-ink">Yo te elijo tanto como tú a mí,</strong> así que responde con sinceridad. Si el resultado es “aún no”, es mejor saberlo antes de entrar.',
    'fit.c1': '20 preguntas',
    'fit.c2': 'Unos 5 minutos',
    'fit.c3': 'Sin llamada de venta',
    'fit.c4': 'Yo también te elijo',
    'fit.proof': 'Basado en el perfil <strong class="font-semibold text-ink">que comparten las marcas con las que mejor trabajo.</strong>',
  },
  en: {
    'nav.proyectos': 'Projects',
    'bar.short': 'January 2027',
    'bar.open': 'Applications open',
    'bar.full': 'We start in January 2027. Doors close 28 Dec. 5 spots available.',
    'hero.meta': 'Applications open to start in January 2027. Doors close 28 Dec. 5 spots available.',
    'spots': '5 spots available · January 2027',
    'cta.short': 'Send “LISTO”',
    'cta': 'Send “LISTO” to Radha',
    'cta.dm':
      'DM me “LISTO” on <a href="https://www.instagram.com/radhaplaton__/" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-4 transition-opacity hover:opacity-70">Instagram</a>. It’s the only way in.',
    'fit.title': 'Are you a perfect member? <span class="follow">20 checks. About 5 minutes.</span>',
    'fit.intro':
      'Built from the profile of the brands I work best with. <strong class="font-semibold text-ink">I pick you as much as you pick me,</strong> so answer honestly. If it says not yet, that’s worth knowing before you join.',
    'fit.c1': '20 checks',
    'fit.c2': 'About 5 minutes',
    'fit.c3': 'No sales call',
    'fit.c4': 'I pick you too',
    'fit.proof': 'Built from the profile <strong class="font-semibold text-ink">of the brands I work best with.</strong>',
  },
};

const saved = (() => {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
})();
let lang = saved === 'es' || saved === 'en' ? saved : /^es\b/i.test(navigator.language || '') ? 'es' : 'en';

const subs = [];
export const getLang = () => lang;
export const onLang = (fn) => subs.push(fn);
/** Pick the current language from { es, en } (strings pass through). */
export const t = (o) => (o == null || typeof o === 'string' ? o : o[lang] ?? o.en ?? o.es);

const originals = new WeakMap();

function apply() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!originals.has(el)) originals.set(el, el.innerHTML);
    const v = STRINGS[lang][el.dataset.i18n];
    el.innerHTML = v ?? originals.get(el);
  });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

export function setLang(next) {
  if (next !== 'es' && next !== 'en') return;
  lang = next;
  try {
    localStorage.setItem(STORE, lang);
  } catch {}
  apply();
  subs.forEach((fn) => fn(lang));
}

export function initLang() {
  apply();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b && b.dataset.lang !== lang) setLang(b.dataset.lang);
  });
}
