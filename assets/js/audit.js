/* BRAVA Audit: landing reveals, example gauge, dot logo and the 28-question audit flow (ES/EN). */

import { initLang, onLang, t } from './i18n.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const IG = 'https://www.instagram.com/radhaplaton__/';
const COMMUNITY = 'https://chat.whatsapp.com/FYICfcjSspO5WEZ72h4tWJ';

let lenis = null;

/* ---------------------------------------------------------------- scroll */
function initScroll() {
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    document.documentElement.classList.add('lenis');
    const raf = (t) => {
      lenis.raf(t);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }
}

/* ------------------------------------------- in-page links (legal pages) */
function initAnchors() {
  const links = $$('a[href^="#"]').filter((a) => a.getAttribute('href').length > 1);
  if (!links.length) return;
  links.forEach((a) =>
    a.addEventListener('click', (e) => {
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (!el) return;
      e.preventDefault();
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(el, { offset: -32, duration: 1.1 });
      }
      else el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
    })
  );
  // highlight the section being read in the table of contents
  const toc = new Map($$('[data-toc]').map((a) => [a.dataset.toc, a]));
  if (!toc.size) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        toc.forEach((a, id) => a.classList.toggle('is-current', id === en.target.id));
      }),
    { rootMargin: '-20% 0px -70% 0px' }
  );
  toc.forEach((_, id) => document.getElementById(id) && io.observe(document.getElementById(id)));
}

/* --------------------------------------------------------------- reveals */
function reveal(el, delay = 0) {
  const s = el.getAttribute('style') || '';
  const isLine = /scaleX\(0\)/.test(s) && !/opacity:0/.test(s);
  const dur = isLine ? 1100 : 800;
  el.style.transition = `opacity ${dur}ms ${EASE}, transform ${dur}ms ${EASE}`;
  el.style.transitionDelay = `${delay}ms`;
  requestAnimationFrame(() => {
    if (/opacity:0/.test(s)) el.style.opacity = '1';
    el.style.transform = 'none';
  });
  el.dispatchEvent(new CustomEvent('revealed', { bubbles: true }));
}

function initReveals() {
  const els = $$('main [style], footer [style]').filter((el) => {
    const s = el.getAttribute('style');
    return /(^|;)opacity:0(;|$)|transform:scaleX\(0\)/.test(s) && !el.closest('[data-audit-flow]');
  });
  const io = new IntersectionObserver(
    (entries) => {
      const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      const groups = new Map();
      batch.forEach((el) => {
        const k = el.parentElement;
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(el);
      });
      groups.forEach((g) => g.forEach((el, i) => reveal(el, i * 90)));
      batch.forEach((el) => io.unobserve(el));
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  els.forEach((el) => io.observe(el));
  $$('[data-marker]').forEach((m) => setTimeout(() => m.classList.add('on'), 200));
}

/* ----------------------------------------------------------------- gauge */
/* Ring of 120 faint dots, an inner circle and one coloured dot per answer,
   laid out in four quadrants (one per pillar). */
const LEVELS = [
  { r: 5.4, col: '--color-infra' },
  { r: 7.6, col: '--color-infra' },
  { r: 10.2, col: '--color-amber' },
  { r: 12.8, col: '--color-green' },
];

function drawGauge(svg, quadrants, { big = false, animate = true } = {}) {
  svg.innerHTML = '';
  const c = (attrs) => {
    const el = document.createElementNS(NS, 'circle');
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    svg.appendChild(el);
    return el;
  };
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    c({ cx: (200 + Math.sin(a) * 184).toFixed(2), cy: (200 - Math.cos(a) * 184).toFixed(2), r: 1.1, fill: 'var(--color-line-strong)' });
  }
  c({ cx: 200, cy: 200, r: 116, fill: 'none', stroke: 'var(--color-line)', 'stroke-width': 1 });
  const dots = [];
  quadrants.forEach((list, q) => {
    const n = list.length;
    const from = n > 6 ? 9 : 14;
    const to = 90 - from;
    list.forEach((lvl, i) => {
      const deg = q * 90 + (n === 1 ? 45 : from + ((to - from) * i) / (n - 1));
      const a = (deg * Math.PI) / 180;
      const L = big ? LEVELS[lvl] : { r: [9.2, 9.2, 12.4, 15.6][lvl], col: LEVELS[lvl].col };
      const el = c({
        cx: (200 + Math.sin(a) * 150).toFixed(2),
        cy: (200 - Math.cos(a) * 150).toFixed(2),
        r: L.r,
        fill: `var(${L.col})`,
        opacity: animate && !reduceMotion ? 0 : 1,
      });
      dots.push(el);
    });
  });
  if (animate && !reduceMotion) {
    dots.forEach((d, i) => {
      d.style.transition = `opacity 500ms ${EASE} ${i * 28}ms`;
      requestAnimationFrame(() => requestAnimationFrame(() => d.setAttribute('opacity', 1)));
    });
  }
}

function initExample() {
  const svg = $('[data-gauge="example"]');
  if (!svg) return;
  const Q = [
    [3, 3, 2, 2, 2, 2], // Claridad 20/25 (example card)
    [3, 2, 2, 2, 2, 1], // Control 17/25
    [3, 3, 2, 2, 2, 1], // Sistemas 18/25
    [3, 3, 3, 3, 2, 2], // Impacto 22/25
  ];
  const run = () => {
    drawGauge(svg, Q);
    $$('[data-example-bars] [data-w]').forEach((b, i) => setTimeout(() => (b.style.width = b.dataset.w), 300 + i * 120));
  };
  const io = new IntersectionObserver((e) => {
    if (e.some((x) => x.isIntersecting)) {
      io.disconnect();
      run();
    }
  }, { threshold: 0.3 });
  io.observe(svg);
}

/* -------------------------------------------------------------- dot logo */
function initDotLogo() {
  const svg = $('[data-dot-logo]');
  if (!svg) return;
  const W = 220, H = 140, step = 3.2;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 80;
  ctx.font = `900 ${size}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`;
  size = Math.floor((size * (W * 0.94)) / ctx.measureText('BRAVA').width);
  ctx.font = `900 ${size}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText('BRAVA', W / 2, H / 2 + 4);
  const data = ctx.getImageData(0, 0, W, H).data;
  const dots = [];
  for (let y = step / 2; y < H; y += step)
    for (let x = step / 2; x < W; x += step) {
      if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 128) {
        const el = document.createElementNS(NS, 'circle');
        el.setAttribute('cx', x.toFixed(2));
        el.setAttribute('cy', y.toFixed(2));
        el.setAttribute('r', '1.1');
        svg.appendChild(el);
        dots.push({ el, x, y, r: 1.1 });
      }
    }
  svg.addEventListener('pointermove', (e) => {
    const b = svg.getBoundingClientRect();
    const mx = ((e.clientX - b.left) / b.width) * W;
    const my = ((e.clientY - b.top) / b.height) * H;
    dots.forEach((d) => {
      const t = 1.1 + Math.max(0, 1 - Math.hypot(d.x - mx, d.y - my) / 22) * 0.7;
      if (Math.abs(t - d.r) > 0.02) {
        d.r = t;
        d.el.setAttribute('r', t.toFixed(2));
      }
    });
  });
  svg.addEventListener('pointerleave', () => dots.forEach((d) => d.r !== 1.1 && ((d.r = 1.1), d.el.setAttribute('r', '1.1'))));
}

/* ------------------------------------------------------------ the audit */
const PILLARS = [
  { key: { es: "Claridad", en: "Clarity" }, col: '--color-amber', sub: { es: "Mensaje y oferta: ¿las personas adecuadas entienden en segundos qué haces y por qué elegirte?", en: "Message and offer: do the right people understand in seconds what you do and why to choose you?" } },
  { key: { es: "Control", en: "Control" }, col: '--color-yellow', sub: { es: "Decisiones y equipo: ¿tu negocio funciona sin que todo pase por ti?", en: "Decisions and team: does your business run without everything going through you?" } },
  { key: { es: "Sistemas", en: "Systems" }, col: '--color-green', sub: { es: "Procesos y cifras: ¿es fácil, repetible y medible vender y entregar?", en: "Processes and numbers: is selling and delivering easy, repeatable and measurable?" } },
  { key: { es: "Impacto", en: "Impact" }, col: '--color-violet', sub: { es: "Marca y prueba: ¿te encuentran, te creen y te eligen sin que tengas que ir a buscarlos?", en: "Brand and proof: do people find you, believe you and choose you without you chasing them?" } },
];

/* About you: unscored. Question 3 (revenue) decides the next step. */
const PROFILE = [
  { q: { es: "¿En qué sector está tu negocio?", en: "Which sector is your business in?" },
    opts: [{ es: "Inmobiliario", en: "Real estate" }, { es: "Salud y bienestar", en: "Health and wellness" }, { es: "Ecommerce", en: "Ecommerce" }, { es: "Marca personal e infoproductos", en: "Personal brand and info products" }, { es: "Construcción, arquitectura y reformas", en: "Construction, architecture and renovation" }, { es: "Perfil creativo (foto, vídeo, consultoría, growth)", en: "Creative profile (photo, video, consulting, growth)" }, { es: "Otro", en: "Other" }] },
  { q: { es: "¿Cuánto tiempo llevas intentando escalar tu negocio?", en: "How long have you been trying to scale your business?" },
    opts: [{ es: "1 a 2 años", en: "1 to 2 years" }, { es: "3 a 5 años", en: "3 to 5 years" }, { es: "6 a 10 años", en: "6 to 10 years" }, { es: "Más de 10 años", en: "More than 10 years" }] },
  { q: { es: "¿Cuál es tu facturación media mensual recurrente?", en: "What is your average recurring monthly revenue?" },
    opts: [{ es: "Menos de 5.000€", en: "Under 5.000€" }, { es: "5.000€ a 10.000€", en: "5.000€ to 10.000€" }, { es: "10.000€ a 20.000€", en: "10.000€ to 20.000€" }, { es: "20.000€ a 50.000€", en: "20.000€ to 50.000€" }, { es: "Más de 50.000€", en: "Over 50.000€" }] },
  { q: { es: "¿Cuántas personas hay en tu equipo, sin contarte a ti?", en: "How many people are on your team, not counting you?" },
    opts: [{ es: "Trabajo en solitario", en: "I work solo" }, { es: "1 persona", en: "1 person" }, { es: "2 a 10 personas", en: "2 to 10 people" }, { es: "Más de 10 personas", en: "More than 10 people" }] },
];

/* Scored: pillar, question, options best → worst (3/2/1/0 points), gap headline. */
const QUESTIONS = [
  { p: 0, q: { es: "¿Podría un desconocido decir en una frase a qué te dedicas y para quién?", en: "Could a stranger say in one sentence what you do and who it’s for?" },
    opts: [{ es: "Sí, mi posicionamiento es inconfundible", en: "Yes, my positioning is unmistakable" }, { es: "Más o menos", en: "Mostly" }, { es: "Depende de a quién le preguntes", en: "It depends who you ask" }, { es: "No", en: "No" }],
    fix: { es: "Escribe en una frase a quién ayudas y qué cambia para esa persona.", en: "Write one sentence that says who you help and what changes for them." } },
  { p: 0, q: { es: "¿Tu oferta principal está claramente definida, empaquetada y con precio?", en: "Is your main offer clearly defined, packaged and priced?" },
    opts: [{ es: "Sí, tengo una oferta principal clara", en: "Yes, one clear flagship offer" }, { es: "Sí, pero tengo demasiadas ofertas", en: "Yes, but I have too many offers" }, { es: "Cambia según el cliente", en: "It changes per client" }, { es: "No", en: "No" }],
    fix: { es: "Cierra una oferta principal con alcance y precio claros.", en: "Lock in one flagship offer with a clear scope and price." } },
  { p: 0, q: { es: "¿Tienes un punto de vista que tu mercado asocia contigo?", en: "Do you have a point of view your market associates with you?" },
    opts: [{ es: "Sí, me lo repiten", en: "Yes, people quote it back to me" }, { es: "Lo tengo, pero casi nunca lo digo", en: "I have one but rarely say it" }, { es: "Lo estoy encontrando", en: "I’m still finding it" }, { es: "No", en: "No" }],
    fix: { es: "Pon por escrito el punto de vista que te diferencia y empieza a decirlo en voz alta.", en: "Write down the point of view that sets you apart and start saying it out loud." } },
  { p: 0, q: { es: "¿Tienes una identidad visual reconocible (logo, paleta, tipografía)?", en: "Do you have a recognisable visual identity (logo, palette, type)?" },
    opts: [{ es: "Sí, y la uso con coherencia en todas partes", en: "Yes, used consistently everywhere" }, { es: "Sí, pero la uso de forma inconsistente", en: "Yes, but used inconsistently" }, { es: "En parte", en: "Partly" }, { es: "No", en: "No" }],
    fix: { es: "Define una identidad visual y úsala igual en todas partes.", en: "Define a visual identity and use it the same way everywhere." } },
  { p: 0, q: { es: "Cuando alguien compara tu web y tus redes con lo que de verdad entregas, ¿qué ve?", en: "When someone compares your website and social profiles with what you actually deliver, what do they see?" },
    opts: [{ es: "Lo mismo: mi marca está a la altura de mi trabajo", en: "The same thing: my brand matches the level of my work" }, { es: "Se parece, pero se queda corta", en: "Close, but it falls short" }, { es: "Mucho menos de lo que entrego", en: "A lot less than what I deliver" }, { es: "No tengo web ni redes trabajadas", en: "I don’t have a website or social profiles I’ve worked on" }],
    fix: { es: "Haz que tu marca se vea tan buena como lo que entregas.", en: "Make your brand look as good as the work you deliver." } },
  { p: 0, q: { es: "¿Sabrías explicar por qué te eligen a ti y no a otro, sin hablar de precio?", en: "Can you explain why people choose you over someone else, without mentioning price?" },
    opts: [{ es: "Sí, y mis clientes me lo confirman", en: "Yes, and my clients confirm it" }, { es: "Creo que sí, pero no lo he comprobado", en: "I think so, but I haven’t checked" }, { es: "No lo tengo claro", en: "I’m not sure" }, { es: "Suelo competir por precio", en: "I usually end up competing on price" }],
    fix: { es: "Ten clara la razón por la que te eligen a ti y no a otro, más allá del precio.", en: "Pin down why people choose you over someone else, beyond price." } },
  { p: 1, q: { es: "¿Cuántas decisiones del día a día esperan tu visto bueno?", en: "How many day-to-day decisions wait for your approval?" },
    opts: [{ es: "Casi ninguna: mi equipo decide con criterios claros", en: "Almost none: my team decides using clear criteria" }, { es: "Algunas importantes", en: "A few important ones" }, { es: "Muchas", en: "Many" }, { es: "Casi todas pasan por mí", en: "Almost all of them go through me" }],
    fix: { es: "Saca del camino las decisiones repetitivas con criterios que tu equipo pueda aplicar.", en: "Take the repeat decisions off your desk with criteria your team can apply." } },
  { p: 1, q: { es: "¿Qué ocurre si te ausentas una semana?", en: "What happens if you step away for a week?" },
    opts: [{ es: "El negocio sigue con normalidad", en: "The business carries on as normal" }, { es: "Sigue, pero se acumulan decisiones", en: "It carries on, but decisions pile up" }, { es: "Se frena casi todo", en: "Almost everything slows down" }, { es: "No puedo permitírmelo", en: "I can’t afford to" }],
    fix: { es: "Prepara el negocio para que funcione una semana sin ti.", en: "Set the business up to run for a week without you." } },
  { p: 1, q: { es: "¿Tu equipo sabe quién decide qué?", en: "Does your team know who decides what?" },
    opts: [{ es: "Sí, está por escrito", en: "Yes, it’s written down" }, { es: "Sí, de palabra", en: "Yes, verbally" }, { es: "En parte", en: "Partly" }, { es: "No", en: "No" }],
    fix: { es: "Deja por escrito quién decide qué.", en: "Put in writing who decides what." } },
  { p: 1, q: { es: "¿Cuántas horas a la semana dedicas a apagar fuegos en lugar de hacer crecer el negocio?", en: "How many hours a week do you spend firefighting instead of growing the business?" },
    opts: [{ es: "Menos de 3", en: "Under 3" }, { es: "De 3 a 8", en: "3 to 8" }, { es: "De 9 a 15", en: "9 to 15" }, { es: "Más de 15", en: "Over 15" }],
    fix: { es: "Reduce las horas que dedicas a apagar fuegos y devuélveselas al crecimiento.", en: "Cut the hours you spend firefighting and give them back to growth." } },
  { p: 1, q: { es: "¿Tienes un ritmo fijo de seguimiento con tu equipo?", en: "Do you have a fixed review rhythm with your team?" },
    opts: [{ es: "Sí, reunión semanal con objetivos", en: "Yes, a weekly meeting with goals" }, { es: "Sí, pero sin objetivos claros", en: "Yes, but without clear goals" }, { es: "Solo cuando surge algo", en: "Only when something comes up" }, { es: "No", en: "No" }],
    fix: { es: "Instala un ritmo fijo de seguimiento con tu equipo, con objetivos claros.", en: "Install a fixed review rhythm with your team, with clear goals." } },
  { p: 1, q: { es: "Cuando delegas, ¿el resultado cumple tu estándar sin que tengas que rehacerlo?", en: "When you delegate, does the result meet your standard without you redoing it?" },
    opts: [{ es: "Casi siempre", en: "Almost always" }, { es: "A veces", en: "Sometimes" }, { es: "Rara vez", en: "Rarely" }, { es: "Por eso casi no delego", en: "That’s why I rarely delegate" }],
    fix: { es: "Deja tu estándar por escrito para delegar sin perder calidad.", en: "Write your standard down so you can delegate without losing quality." } },
  { p: 2, q: { es: "¿Tienes documentados tus procesos clave (venta, entrega, atención al cliente)?", en: "Are your key processes documented (sales, delivery, customer care)?" },
    opts: [{ es: "Sí, y mi equipo los usa", en: "Yes, and my team uses them" }, { es: "Algunos", en: "Some of them" }, { es: "Están en mi cabeza", en: "They live in my head" }, { es: "No", en: "No" }],
    fix: { es: "Documenta tus procesos clave para que no vivan solo en tu cabeza.", en: "Document your key processes so they don’t live only in your head." } },
  { p: 2, q: { es: "¿Cómo compran la mayoría de tus clientes?", en: "How do most clients buy from you?" },
    opts: [{ es: "Llegan con la decisión casi tomada y piden empezar", en: "They arrive pre-sold and ask to start" }, { es: "Una conversación corta, casi siempre cerrada", en: "One short conversation, mostly closed" }, { es: "Reuniones largas y mucho seguimiento", en: "Long meetings and lots of chasing" }, { es: "De forma irregular", en: "It’s inconsistent" }],
    fix: { es: "Haz más fácil comprarte: que lleguen con la decisión casi tomada.", en: "Make it easier to buy from you: let people arrive with the decision almost made." } },
  { p: 2, q: { es: "¿Qué parte de tus conversaciones o presupuestos de venta acaba en cliente?", en: "What share of your sales conversations or quotes turn into clients?" },
    opts: [{ es: "Más del 40%", en: "Over 40%" }, { es: "Del 25% al 40%", en: "25% to 40%" }, { es: "Del 10% al 25%", en: "10% to 25%" }, { es: "Menos del 10%, o no lo sé", en: "Under 10%, or I don’t know" }],
    fix: { es: "Mide cuántas conversaciones de venta se convierten y mejora el punto donde se caen.", en: "Measure how many sales conversations convert and fix the point where they drop." } },
  { p: 2, q: { es: "¿Tienes un seguimiento comercial donde se ve cada oportunidad (CRM u hoja de cálculo)?", en: "Do you have a sales tracker where every opportunity is visible (CRM or spreadsheet)?" },
    opts: [{ es: "Sí, al día y lo usa el equipo", en: "Yes, up to date and used by the team" }, { es: "Sí, pero no se actualiza", en: "Yes, but it isn’t kept up to date" }, { es: "Lo llevo de memoria o en chats", en: "I keep it in my head or in chats" }, { es: "No", en: "No" }],
    fix: { es: "Monta un seguimiento comercial donde se vea cada oportunidad.", en: "Set up a sales tracker where every opportunity is visible." } },
  { p: 2, q: { es: "¿Cuánto te fías de las cifras de tu negocio (ingresos, márgenes, conversión)?", en: "How much do you trust your business numbers (revenue, margins, conversion)?" },
    opts: [{ es: "Totalmente: los datos y la facturación cuadran", en: "Fully: the data and the invoices match" }, { es: "Bastante, aunque hay huecos", en: "Mostly, with some gaps" }, { es: "Poco", en: "Not much" }, { es: "Voy a ojo", en: "I go by feel" }],
    fix: { es: "Haz que tu panel de cifras y tu facturación cuenten lo mismo.", en: "Make your numbers dashboard and your invoicing tell the same story." } },
  { p: 2, q: { es: "¿Cómo de predecible es tu facturación mensual?", en: "How predictable is your monthly revenue?" },
    opts: [{ es: "Mucho: ya sé lo que facturaré el mes que viene", en: "Very: I already know next month" }, { es: "Bastante", en: "Fairly predictable" }, { es: "Oscila mucho", en: "It swings a lot" }, { es: "Un mes de todo y otro de nada", en: "Feast or famine" }],
    fix: { es: "Construye una facturación más predecible, con ingresos recurrentes o una previsión fiable.", en: "Build more predictable revenue, with recurring income or a reliable forecast." } },
  { p: 3, q: { es: "¿Qué parte de tus clientes nuevos llega de personas que no te conocían antes?", en: "What share of your new clients come from people who didn’t know you before?" },
    opts: [{ es: "Más de la mitad", en: "More than half" }, { es: "Entre un tercio y la mitad", en: "A third to a half" }, { es: "Menos de un tercio", en: "Less than a third" }, { es: "Casi todos llegan por boca a boca o recomendación", en: "Almost all come by word of mouth or referral" }],
    fix: { es: "Empieza a atraer a quien no te conocía, no solo a quien ya te recomienda.", en: "Start attracting people who didn’t know you, not only those who already recommend you." } },
  { p: 3, q: { es: "¿Cuántas personas interesadas te contactan por semana sin que las hayas buscado tú (mensajes, llamadas, formularios)?", en: "How many interested people contact you each week without you reaching out first (messages, calls, forms)?" },
    opts: [{ es: "Más de 20", en: "20+" }, { es: "De 5 a 20", en: "5 to 20" }, { es: "De 1 a 4", en: "1 to 4" }, { es: "Ninguna", en: "None" }],
    fix: { es: "Crea un camino para que te escriban sin que tengas que ir a buscarlos.", en: "Create a path that makes people reach out without you having to chase them." } },
  { p: 3, q: { es: "¿Publicas contenido de forma constante (redes, vídeo, boletín, blog o pódcast)?", en: "Do you publish content consistently (social, video, newsletter, blog or podcast)?" },
    opts: [{ es: "Cada semana, con un formato claro", en: "Every week, with a clear format" }, { es: "Varias veces al mes", en: "A few times a month" }, { es: "De forma irregular", en: "Irregularly" }, { es: "Casi nunca", en: "Almost never" }],
    fix: { es: "Elige un canal y publica con constancia, para que te vean antes de necesitarte.", en: "Pick one channel and publish consistently, so people see you before they need you." } },
  { p: 3, q: { es: "¿Cuántos casos reales puedes enseñar (en vídeo o por escrito, con permiso del cliente)?", en: "How many real client cases can you show (video or written, with the client’s permission)?" },
    opts: [{ es: "5 o más", en: "5 or more" }, { es: "De 3 a 4", en: "3 to 4" }, { es: "De 1 a 2", en: "1 to 2" }, { es: "Ninguno", en: "None" }],
    fix: { es: "Documenta tus casos y pide permiso para enseñarlos.", en: "Document your cases and ask permission to show them." } },
  { p: 3, q: { es: "¿Apareces en plataformas de otros (prensa, pódcast, eventos, colaboraciones)?", en: "Do you appear on other people’s platforms (press, podcasts, events, collaborations)?" },
    opts: [{ es: "Cada mes", en: "Monthly" }, { es: "Varias veces al año", en: "A few times a year" }, { es: "Una o dos veces en total", en: "Once or twice ever" }, { es: "Nunca", en: "Never" }],
    fix: { es: "Sal a escena en plataformas de otros: pódcast, prensa, eventos o colaboraciones.", en: "Step onto other people’s stages: podcasts, press, events or collaborations." } },
  { p: 3, q: { es: "¿Tienes una base propia a la que puedes escribir directamente (lista de email, clientes anteriores, comunidad)?", en: "Do you have an audience of your own that you can reach directly (email list, past clients, community)?" },
    opts: [{ es: "Sí, activa, y me comunico con ella cada mes", en: "Yes, active, and I write to it every month" }, { es: "Existe, pero casi no la uso", en: "It exists, but I barely use it" }, { es: "Está dispersa entre móviles, chats y hojas", en: "It’s scattered across phones, chats and spreadsheets" }, { es: "No tengo", en: "I don’t have one" }],
    fix: { es: "Pasa de contactos alquilados a una base propia: lista de email, clientes y comunidad.", en: "Move from rented contacts to an audience you own: email list, clients and community." } },
];

const LEVEL_BANDS = [
  { min: 85, name: { es: 'Referente', en: 'Reference' }, phase: { es: 'Fase 04 · Referente', en: 'Phase 04 · Reference' }, text: { es: 'Tu negocio se sostiene y tu marca se elige sola. Lo que queda es protegerlo y afinarlo.', en: 'Your business holds up and your brand gets chosen on its own. What’s left is to protect and refine it.' } },
  { min: 65, name: { es: 'Con palanca', en: 'Leveraged' }, phase: { es: 'Fase 03 · Impacto', en: 'Phase 03 · Impact' }, text: { es: 'Tu negocio y tu marca ya empujan en la misma dirección. El siguiente nivel es que se sostengan sin ti.', en: 'Your business and your brand already pull in the same direction. The next level is that they hold without you.' } },
  { min: 40, name: { es: 'En marcha', en: 'Moving' }, phase: { es: 'Fase 02 · Sistemas', en: 'Phase 02 · Systems' }, text: { es: 'Ya hay piezas funcionando. Ahora toca que sigan funcionando sin depender de ti.', en: 'Pieces are already working. Now they need to keep working without depending on you.' } },
  { min: 0, name: { es: 'Cimientos', en: 'Foundations' }, phase: { es: 'Fase 01 · Claridad', en: 'Phase 01 · Clarity' }, text: { es: 'Estás al principio del orden. Es buena noticia: lo que coloques bien ahora te ahorra años después.', en: 'You are at the start of the order. Good news: the right foundations now save you years later.' } },
];

const UI = {
  about: { es: 'Sobre ti', en: 'About you' },
  aboutSub: { es: 'Cuatro preguntas rápidas sobre ti. No puntúan.', en: 'Four quick questions about you. They don’t affect your score.' },
  back: { es: '← Atrás', en: '← Back' },
  loading: { es: 'Calculando tu puntuación…', en: 'Calculating your score…' },
  report: { es: 'Tu informe', en: 'Your report' },
  audit: { es: 'Auditoría BRAVA', en: 'BRAVA Audit' },
  gaps: { es: 'Tus tres mayores frenos', en: 'Your three biggest gaps' },
  noGaps: { es: 'Ningún freno en esta auditoría. Tu siguiente paso es proteger lo que has construido.', en: 'No gaps on this audit. Your next step is protecting what you have built.' },
  answered: { es: 'Respondiste:', en: 'You answered:' },
  next: { es: 'Siguiente paso', en: 'Next step' },
  nextText: {
    es: 'Envíame una captura de este informe con la palabra <strong class="font-semibold text-ink">«LISTO»</strong> y te digo por dónde empezaría yo.',
    en: 'Send me a screenshot of this report with the word <strong class="font-semibold text-ink">“READY”</strong> and I’ll tell you where I would start.',
  },
  cta: { es: 'Envía «LISTO» a Radha', en: 'Send “READY” to Radha' },
  early: {
    es: 'Aún no es el momento de trabajar juntas en 1:1, y decírtelo a tiempo también es mi trabajo. Tu informe te dice por dónde empezar: ordena primero los tres frenos y vuelve a hacer la auditoría en unos meses.',
    en: 'It’s not yet the moment to work together 1:1, and telling you in time is also part of my job. Your report shows where to start: sort out your three gaps first and take the audit again in a few months.',
  },
  community: { es: 'Únete a la comunidad gratuita', en: 'Join the free community' },
  restart: { es: 'Empezar de nuevo', en: 'Start again' },
  quote: { es: ['«', '»'], en: ['“', '”'] },
};

const NP = PROFILE.length;
const TOTAL = NP + QUESTIONS.length;
const pad = (n) => String(n).padStart(2, '0');
const check = '<svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>';

function initAudit() {
  const flow = $('[data-audit-flow]');
  if (!flow) return;
  const stage = $('[data-audit-stage]', flow);
  const count = $('[data-audit-count]', flow);
  const bar = $('[data-audit-progress]', flow);
  // answers[0..3]: chosen option index (profile); answers[4..27]: points 3 (best) … 0
  const answers = new Array(TOTAL);
  let lastFocus = null;
  let view = null; // { q: index } | { result: true }
  let timer = 0;

  const setProgress = (i) => {
    const done = answers.filter((x) => x !== undefined).length;
    bar.style.transform = `scaleX(${done / TOTAL})`;
    count.textContent = i === null ? t(UI.report) : `${pad(i + 1)} / ${TOTAL}`;
  };

  const swap = (html, after, animate = true) => {
    stage.style.transition = 'none';
    stage.style.opacity = animate ? '0' : '1';
    stage.style.transform = animate ? 'translateY(10px)' : 'none';
    stage.innerHTML = html;
    if (animate) {
      flow.scrollTop = 0;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          stage.style.transition = `opacity 450ms ${EASE}, transform 450ms ${EASE}`;
          stage.style.opacity = '1';
          stage.style.transform = 'none';
        })
      );
    }
    after && after();
  };

  const optBtn = (label, k, on) =>
    `<button type="button" data-k="${k}" aria-pressed="${on}" class="audit-opt group flex w-full items-start gap-3.5 rounded-lg border border-line-strong px-4 py-4 text-left text-[15px] leading-relaxed text-muted transition-[border-color,background,opacity] duration-200 hover:border-ink hover:text-ink"><span class="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-line-strong transition-colors duration-200 group-hover:border-ink" aria-hidden="true"></span><span><strong class="font-semibold text-ink">${label}</strong></span></button>`;

  const renderQuestion = (i, animate = true) => {
    clearTimeout(timer);
    view = { q: i };
    const isProfile = i < NP;
    const Q = isProfile ? PROFILE[i] : QUESTIONS[i - NP];
    const P = isProfile ? null : PILLARS[Q.p];
    const first = isProfile ? i === 0 : i === NP || QUESTIONS[i - NP - 1].p !== Q.p;
    const isOn = (k) => (isProfile ? answers[i] === k : answers[i] === 3 - k);
    const chip = isProfile
      ? `<span class="chip"><span class="dot !h-2 !w-2" style="background:var(--color-aqua)"></span>${t(UI.about)}</span>`
      : `<span class="chip"><span class="dot !h-2 !w-2" style="background:var(${P.col})"></span>${pad(Q.p + 1)} / 04 · ${t(P.key)}</span>`;
    setProgress(i);
    swap(
      `<div class="flex items-center justify-between gap-3">${chip}${i > 0 ? `<button type="button" class="meta transition-colors hover:text-ink" data-back>${t(UI.back)}</button>` : ''}</div>
      ${first ? `<p class="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted">${isProfile ? t(UI.aboutSub) : t(P.sub)}</p>` : ''}
      <h2 id="aq" class="mt-7 font-display text-2xl font-medium leading-tight tracking-tight text-ink sm:text-3xl">${t(Q.q)}</h2>
      <div role="group" aria-labelledby="aq" class="mt-7 grid gap-2.5">${Q.opts.map((a, k) => optBtn(t(a), k, isOn(k))).join('')}</div>`,
      null,
      animate
    );
    const btns = $$('.audit-opt', stage);
    const mark = (b, on) => {
      b.setAttribute('aria-pressed', String(on));
      b.style.borderColor = on ? 'var(--color-ink)' : '';
      b.style.background = on ? 'var(--color-wash)' : '';
      b.firstElementChild.innerHTML = on ? check : '';
      b.firstElementChild.style.background = on ? 'var(--color-ink)' : '';
      b.firstElementChild.style.color = on ? 'var(--color-paper)' : '';
    };
    btns.forEach((b) => b.getAttribute('aria-pressed') === 'true' && mark(b, true));
    let locked = false;
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const k = +b.dataset.k;
        answers[i] = isProfile ? k : 3 - k;
        btns.forEach((o) => {
          mark(o, o === b);
          o.style.opacity = o === b ? '1' : '0.5';
        });
        setProgress(i);
        timer = setTimeout(() => (i < TOTAL - 1 ? renderQuestion(i + 1) : renderLoading()), 380);
      })
    );
    $('[data-back]', stage)?.addEventListener('click', () => renderQuestion(i - 1));
    if (animate) (btns.find((b) => b.getAttribute('aria-pressed') === 'true') || btns[0]).focus({ preventScroll: true });
  };

  const renderLoading = () => {
    view = { loading: true };
    setProgress(null);
    swap(
      `<div class="grid min-h-[40vh] place-items-center text-center"><div><span class="mx-auto block h-2.5 w-2.5 animate-pulse rounded-full" style="background:var(--color-burgundy)"></span><p class="meta mt-5" data-loading>${t(UI.loading)}</p></div></div>`
    );
    timer = setTimeout(() => renderResult(), reduceMotion ? 300 : 1300);
  };

  const score = () => {
    const per = PILLARS.map((_, p) => {
      const idx = QUESTIONS.map((q, j) => (q.p === p ? NP + j : -1)).filter((j) => j >= 0);
      const sum = idx.reduce((s, j) => s + answers[j], 0);
      return { idx, score: Math.round((sum * 25) / 18) };
    });
    const total = per.reduce((s, x) => s + x.score, 0);
    // three biggest gaps: most points lost; ties go to the lowest-scoring pillar
    const gaps = QUESTIONS.map((q, j) => ({ j, lost: 3 - answers[NP + j], ps: per[q.p].score }))
      .filter((g) => g.lost > 0)
      .sort((a, b) => b.lost - a.lost || a.ps - b.ps || a.j - b.j)
      .slice(0, 3);
    return { per, total, gaps };
  };

  const renderResult = (animate = true) => {
    clearTimeout(timer);
    view = { result: true };
    setProgress(null);
    const { per, total, gaps } = score();
    const lv = LEVEL_BANDS.find((x) => total >= x.min);
    const early = answers[2] !== undefined && answers[2] < 2; // under 10.000€ a month
    const [qo, qc] = t(UI.quote);
    const barCol = (s) => (s >= 19 ? '--color-green' : s >= 12 ? '--color-amber' : '--color-infra');
    const tr = animate ? (d) => `transition:width 900ms ${EASE} ${d}ms` : () => '';

    swap(
      `<div class="flex items-center justify-between gap-3"><span class="chip"><span class="dot !h-2 !w-2" style="background:var(--color-aqua)"></span>${t(UI.report)}</span><span class="chip chip-mono">${t(UI.audit)}</span></div>
      <div class="@container mt-7 grid items-center gap-7 sm:grid-cols-[minmax(0,46%)_1fr] sm:gap-9">
        <div class="relative mx-auto aspect-square w-full max-w-[320px]"><svg viewBox="0 0 400 400" class="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" data-gauge="result"></svg><div class="absolute inset-0 grid place-items-center"><div class="flex flex-col items-center"><span class="h-stat leading-none tabular-nums" style="font-size:clamp(2.6rem,12vw,4.25rem)" data-total>${animate ? 0 : total}</span><span class="meta mt-1">/100</span></div></div></div>
        <div class="min-w-0"><p class="font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl">${t(lv.name)}</p><p class="meta mt-1">${t(lv.phase)}</p><p class="mt-4 text-[15px] leading-relaxed text-muted">${t(lv.text)}</p>
        <ul class="mt-6 grid gap-3">${per
          .map(
            (x, p) =>
              `<li><div class="flex items-baseline justify-between gap-2"><span class="inline-flex items-center gap-1.5 text-[13px] text-muted"><span class="dot" style="background:var(${PILLARS[p].col})"></span>${t(PILLARS[p].key)}</span><span class="meta !text-[11px]">${x.score}/25</span></div><div class="mt-1 h-1.5 overflow-hidden rounded-full bg-line-strong"><div class="h-full rounded-full" data-w="${(x.score / 25) * 100}%" style="width:${animate ? 0 : (x.score / 25) * 100 + '%'};background:var(${barCol(x.score)});${tr(300 + p * 120)}"></div></div></li>`
          )
          .join('')}</ul></div>
      </div>
      <div class="mt-12 border-t border-line pt-8"><p class="eyebrow">${t(UI.gaps)}</p>
      ${
        gaps.length
          ? `<ol class="mt-5 divide-y divide-line">${gaps
              .map((g, n) => {
                const Q = QUESTIONS[g.j];
                return `<li class="grid grid-cols-[auto_1fr] gap-4 py-5 first:pt-0"><span class="meta pt-1 tabular-nums">${pad(n + 1)}</span><div><p class="flex items-start gap-2.5 font-display text-lg font-medium leading-tight tracking-tight text-ink"><span class="dot mt-2 shrink-0" style="background:var(${PILLARS[Q.p].col})"></span><span>${t(Q.fix)}</span></p><p class="mt-1.5 text-[14px] leading-relaxed text-muted">${t(PILLARS[Q.p].key)} · ${qo}${t(Q.q)}${qc} ${t(UI.answered)} ${t(Q.opts[g.lost])}.</p></div></li>`;
              })
              .join('')}</ol>`
          : `<p class="mt-4 text-[15px] leading-relaxed text-muted">${t(UI.noGaps)}</p>`
      }</div>
      ${
        early
          ? `<div class="wash mt-10 px-5 py-5 sm:px-6" data-early><p class="meta">${t(UI.next)}</p><p class="mt-2 leading-relaxed text-muted">${t(UI.early)}</p>
      <div class="mt-5 flex flex-wrap gap-3"><a href="${COMMUNITY}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" data-community>${t(UI.community)}<span aria-hidden="true">→</span></a><button type="button" class="btn btn-ghost" data-restart>${t(UI.restart)}</button></div></div>`
          : `<div class="wash mt-10 px-5 py-5 sm:px-6"><p class="meta">${t(UI.next)}</p><p class="mt-2 leading-relaxed text-muted">${t(UI.nextText)}</p>
      <div class="mt-5 flex flex-wrap gap-3"><a href="${IG}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${t(UI.cta)}<span aria-hidden="true">→</span></a><button type="button" class="btn btn-ghost" data-restart>${t(UI.restart)}</button></div></div>`
      }`,
      () => {
        const quads = per.map((x) => x.idx.map((j) => answers[j]));
        drawGauge($('[data-gauge="result"]', stage), quads, { big: true, animate });
        if (animate) {
          requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-w]', stage).forEach((b) => (b.style.width = b.dataset.w))));
          const out = $('[data-total]', stage);
          if (reduceMotion) out.textContent = total;
          else {
            const t0 = performance.now();
            const step = (now) => {
              const k = Math.min(1, (now - t0) / 1200);
              out.textContent = Math.round(total * (1 - Math.pow(1 - k, 3)));
              if (k < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        }
        $('[data-restart]', stage).addEventListener('click', () => {
          answers.fill(undefined);
          renderQuestion(0);
        });
      },
      animate
    );
  };

  const open = () => {
    lastFocus = document.activeElement;
    flow.hidden = false;
    document.documentElement.classList.add('audit-open');
    lenis && lenis.stop();
    const first = answers.findIndex((x) => x === undefined);
    first === -1 ? renderResult() : renderQuestion(first);
    requestAnimationFrame(() => flow.classList.add('is-open'));
  };
  const close = () => {
    clearTimeout(timer);
    if (view && view.loading) view = null;
    flow.classList.remove('is-open');
    document.documentElement.classList.remove('audit-open');
    lenis && lenis.start();
    setTimeout(() => (flow.hidden = true), 300);
    lastFocus && lastFocus.focus({ preventScroll: true });
  };

  // re-render the open screen in the new language, without replaying its entrance
  onLang(() => {
    if (!view) return;
    if (view.result) renderResult(false);
    else if (view.loading) {
      const l = $('[data-loading]', stage);
      if (l) l.textContent = t(UI.loading);
      count.textContent = t(UI.report);
    } else renderQuestion(view.q, false);
  });

  $$('[data-audit-start]').forEach((b) => b.addEventListener('click', open));
  $('[data-audit-close]', flow).addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (flow.hidden) return;
    if (e.key === 'Escape') close();
    const n = +e.key;
    if (n >= 1 && n <= 9) $$('.audit-opt', stage)[n - 1]?.click();
  });
  if (location.hash === '#start') open();
}

const TITLE = { es: 'Auditoría gratuita de negocio y marca · BRAVA', en: 'Free business and brand audit · BRAVA' };

function boot() {
  initLang();
  const d = document.documentElement.dataset;
  const title = d.titleEn ? { es: d.titleEs, en: d.titleEn } : $('[data-audit-flow]') ? TITLE : null;
  if (title) {
    document.title = t(title);
    onLang(() => (document.title = t(title)));
  }
  initAnchors();
  initScroll();
  initReveals();
  initExample();
  initDotLogo();
  initAudit();
}

if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
else window.addEventListener('DOMContentLoaded', boot);
