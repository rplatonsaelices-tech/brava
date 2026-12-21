/* BRAVA language switch (ES / EN).
   Any element with data-i18n="key" takes its content from STRINGS[lang][key].
   When a key is missing for a language, the text written in the HTML is kept,
   so the page can be translated a section at a time. Dynamic text in scripts
   uses t({ es, en }) and re-renders through onLang(). */

const STORE = 'brava-lang';

export const STRINGS = {
  es: {
    'nav.flywheel': 'Ecosistema Referente™',
    'nav.phases': 'Las fases',
    'nav.proyectos': 'Proyectos',
    'nav.join': 'Cómo unirte',
    'nav.faq': 'FAQ',
    'bar.short': 'Enero 2027',
    'bar.open': 'Aplicaciones abiertas',
    'bar.full': 'Arrancamos en enero 2027. Cerramos puertas 11 ene. 5 plazas disponibles.',
    'hero.meta': 'Aplicaciones abiertas para arrancar en enero 2027. Cerramos puertas 11 ene. 5 plazas disponibles.',
    'spots': '5 plazas disponibles · enero 2027',
    'cta.short': 'Envía “LISTO”',
    'cta': 'Envía “LISTO” a Radha',
    'cta.dm':
      'Escríbeme “LISTO” por <a href="https://www.instagram.com/radhaplaton__/" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-4 transition-opacity hover:opacity-70">Instagram</a>. Es la única forma de acceder.',
    'fit.chip': 'Test de encaje',
    'fit.title': '¿Eres un miembro perfecto? <span class="follow">20 preguntas. Unos 5 minutos.</span>',
    'fit.intro':
      'Basado en el perfil que comparten las marcas con las que mejor trabajo. <strong class="font-semibold text-ink">Yo te elijo tanto como tú a mí,</strong> así que responde con sinceridad. Si el resultado es “aún no”, es mejor saberlo antes de entrar.',
    'fit.c1': '20 preguntas',
    'fit.c2': 'Unos 5 minutos',
    'fit.c3': 'Sin llamada de venta',
    'fit.c4': 'Yo también te elijo',
    // Blueprint: 20 perfect member attributes
    "bp.eyebrow": "El perfil",
    "bp.title": "Los 20 atributos del miembro perfecto",
    "bp.intro": "Este es el perfil de las marcas con las que mejor trabajo. Cuanto más te reconozcas aquí, más sentido tiene que hablemos.",
    "bp.g1": "Dónde estás",
    "bp.g2": "Lo que quieres",
    "bp.g3": "Cómo funcionas",
    "bp.n4": "4 de 20",
    "bp.n6": "6 de 20",
    "bp.n10": "10 de 20",
    "bp.01": "Facturas 20.000 €/mes o más de forma recurrente con tu oferta actual. No es un proyecto paralelo ni un ingreso puntual.",
    "bp.02": "Tienes un negocio real en tu sector: inmobiliario, salud y bienestar, ecommerce, marca personal e infoproductos, construcción, arquitectura y reformas, o perfil creativo (foto, vídeo, consultoría, growth).",
    "bp.03": "Tu oferta tiene tracción real: clientes que pagan, resultados entregados y, al menos, un par de casos que lo demuestran.",
    "bp.04": "Llevas tiempo intentando escalar y sigues atascado/a: tienes un equipo pequeño, todo pasa por ti y cada paso de crecimiento depende de tu agenda.",
    "bp.05": "Quieres construir una marca de referencia, no una más del montón.",
    "bp.06": "Quieres salir del boca a boca: un sistema que traiga clientes sin depender solo de recomendaciones ni de que tú estés en cada venta.",
    "bp.07": "Quieres ser LA referencia en tu sector, no solo un nombre más en la lista.",
    "bp.08": "Quieres una marca que se acumule y crezca, no el próximo lanzamiento que se apaga en 6 meses.",
    "bp.09": "Quieres crecer con equipo ajustado y buenos márgenes: más beneficio, no más estructura.",
    "bp.10": "Quieres que tu negocio financie la vida que quieres y que funcione sin depender de ti a todas horas.",
    "bp.11": "Inviertes en tu crecimiento (formación, consultoría, equipo) y aplicas lo que aprendes.",
    "bp.12": "Eres de acción: cuando aprendes algo, lo pones en marcha en menos de 48 horas.",
    "bp.13": "Asumes tu parte: si algo no funcionó antes, miras el orden, el brief o la falta de sistema, no buscas culpables.",
    "bp.14": "Aguantas la fase de construcción: sabes que un sistema se levanta por fases, en meses, no en días.",
    "bp.15": "No necesitas una garantía para decidir: apuestas por ti y por un plan claro.",
    "bp.16": "Sigues los datos y el plan, no reinventas tu estrategia cada semana.",
    "bp.17": "Proteges tu tiempo y tu atención: tu agenda te permite ejecutar con constancia.",
    "bp.18": "Sabes soltar con criterio: delegas decisiones cuando tienes datos que las respaldan.",
    "bp.19": "Estás dispuesto/a a documentar lo que sabes, para que tu criterio salga de tu cabeza y lo use tu equipo.",
    "bp.20": "Aportas buena energía: escuchas, compartes y cuidas al equipo y a la comunidad.",
    'fit.proof': 'Basado en el perfil <strong class="font-semibold text-ink">que comparten las marcas con las que mejor trabajo.</strong>',
  },
  en: {
    'nav.flywheel': 'The Ecosystem™',
    'nav.proyectos': 'Projects',
    'nav.join': 'How to Join',
    'bar.short': 'January 2027',
    'bar.open': 'Applications open',
    'bar.full': 'We start in January 2027. Doors close 11 Jan. 5 spots available.',
    'hero.meta': 'Applications open to start in January 2027. Doors close 11 Jan. 5 spots available.',
    'spots': '5 spots available · January 2027',
    'cta.short': 'Send “READY”',
    'cta': 'Send “READY” to Radha',
    'cta.dm':
      'DM me “READY” on <a href="https://www.instagram.com/radhaplaton__/" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-4 transition-opacity hover:opacity-70">Instagram</a>. It’s the only way in.',
    'fit.title': 'Are you a perfect member? <span class="follow">20 checks. About 5 minutes.</span>',
    'fit.intro':
      'Built from the profile of the brands I work best with. <strong class="font-semibold text-ink">I pick you as much as you pick me,</strong> so answer honestly. If it says not yet, that’s worth knowing before you join.',
    'fit.c1': '20 checks',
    'fit.c2': 'About 5 minutes',
    'fit.c3': 'No sales call',
    'fit.c4': 'I pick you too',
    // Blueprint: 20 perfect member attributes
    "bp.01": "You bring in €20K+/month, recurring, from your current offer. Not a side project, not a one-off.",
    "bp.02": "You run a real business in your sector: real estate, health and wellness, ecommerce, personal brand and online courses, construction, architecture and renovation, or a creative profile (photo, video, consulting, growth).",
    "bp.03": "Your offer has real traction: paying clients, delivered results and at least a couple of case studies to prove it.",
    "bp.04": "You've been trying to scale for a while and you're stuck: small team, everything runs through you, and every growth step depends on your calendar.",
    "bp.05": "You want to build a reference brand, not just another one in the crowd.",
    "bp.06": "You want out of word-of-mouth only: a system that brings in clients without relying solely on referrals or on you being in every sale.",
    "bp.07": "You want to be THE reference in your sector, not just another name on the list.",
    "bp.08": "You want a brand that compounds, not the next launch that fades in 6 months.",
    "bp.09": "You want to grow with a lean team and healthy margins: more profit, not more headcount.",
    "bp.10": "You want your business to fund the life you want and to run without needing you 24/7.",
    "bp.11": "You invest in your own growth (training, consulting, team) and you apply what you learn.",
    "bp.12": "You're action-oriented: when you learn something, you ship it within 48 hours.",
    "bp.13": "You take your part of the responsibility: when something didn't work before, you look at the order, the brief or the missing system, not at who to blame.",
    "bp.14": "You can stay the course through the build phase: you know a system is built in phases, over months, not days.",
    "bp.15": "You don't need a guarantee to decide: you bet on yourself and on a clear plan.",
    "bp.16": "You follow the data and the plan, instead of reinventing your strategy every week.",
    "bp.17": "You protect your time and attention: your calendar lets you execute consistently.",
    "bp.18": "You know how to let go with judgment: you delegate decisions once you have data behind them.",
    "bp.19": "You're willing to document what you know, so your judgment leaves your head and your team can use it.",
    "bp.20": "You bring good energy: you listen, share, and look after your team and the community.",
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
// Single-language pages (built by tools/ghl_build.py) carry data-lang-fixed and link to
// their translation; the bilingual source pages switch language in place.
const fixed = window.BRAVA_LANG || document.documentElement.dataset.langFixed;
let lang = fixed || (saved === 'es' || saved === 'en' ? saved : /^es\b/i.test(navigator.language || '') ? 'es' : 'en');

const subs = [];
export const getLang = () => lang;
export const onLang = (fn) => subs.push(fn);
/** Pick the current language from { es, en } (strings pass through). */
export const t = (o) => (o == null || typeof o === 'string' ? o : o[lang] ?? o.en ?? o.es);

const originals = new WeakMap();

// A host page (GHL) may reset <html lang> after load: put the fixed language back.
if (fixed) {
  const root = document.documentElement;
  new MutationObserver(() => {
    if (root.lang !== fixed) root.lang = fixed;
    if (root.dataset.langFixed !== fixed) root.dataset.langFixed = fixed;
  }).observe(root, { attributes: true, attributeFilter: ['lang', 'data-lang-fixed'] });
}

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
  if (fixed) {
    // the switch is a plain link to the other page; just remember the choice
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]');
      if (b) try { localStorage.setItem(STORE, b.dataset.lang); } catch {}
    });
    return;
  }
  apply();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b && b.dataset.lang !== lang) setLang(b.dataset.lang);
  });
}
