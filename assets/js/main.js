/* =========================================================================
   BRAVA — landing interactions & motion
   Vanilla JS, no build step. Each section has its own init function.
   ========================================================================= */
import createGlobe from '../vendor/cobe.esm.js';
import { initLang, onLang, t, getLang } from './i18n.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Run cb once when el enters the viewport. */
function onceInView(el, cb, { threshold = 0.2, rootMargin = '0px 0px -10% 0px' } = {}) {
  if (!el) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        io.disconnect();
        cb(e);
      }
    });
  }, { threshold, rootMargin });
  io.observe(el);
}

/** Toggle cb(true/false) as el enters / leaves the viewport. */
function watchInView(el, cb, rootMargin = '100px') {
  if (!el) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => cb(e.isIntersecting)), { rootMargin });
  io.observe(el);
}

/** Simple tween helper. */
function tween(duration, onUpdate, ease = easeOut) {
  return new Promise((resolve) => {
    const start = performance.now();
    const frame = (now) => {
      const t = clamp((now - start) / duration);
      onUpdate(ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mark an element (and its subtree) as controlled by a section script. */
const manual = (el) => el && el.setAttribute('data-manual', '');

/* -------------------------------------------------------------------------
   Scroll engine (Lenis smooth scroll + scroll subscribers)
   ------------------------------------------------------------------------- */
const scrollSubs = [];
const onScroll = (fn) => scrollSubs.push(fn);
let lenis = null;

function initScroll() {
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    document.documentElement.classList.add('lenis');
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    lenis.on('scroll', () => scrollSubs.forEach((fn) => fn(window.scrollY)));
  }
  window.addEventListener('scroll', () => !lenis && scrollSubs.forEach((fn) => fn(window.scrollY)), { passive: true });
  window.addEventListener('resize', () => scrollSubs.forEach((fn) => fn(window.scrollY)));

  // Anchor links
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#') {
      e.preventDefault();
      return;
    }
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(target, -70);
  });
}

function scrollToEl(target, offset = 0) {
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
  if (lenis) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

/* -------------------------------------------------------------------------
   Header: background on scroll, progress line, mobile menu, countdown
   ------------------------------------------------------------------------- */
let closeMenu = () => {};

function initHeader() {
  const header = $('header');
  if (!header) return;
  const progress = header.lastElementChild;
  manual(progress);
  progress.style.transition = 'opacity 300ms ease';

  onScroll((y) => {
    header.classList.toggle('is-scrolled', y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? y / max : 0;
    progress.style.transform = `scaleX(${p})`;
    progress.style.opacity = y > 4 ? '1' : '0';
  });

  // Mobile menu
  const burger = $('button[aria-label="Open menu"]', header);
  const menu = $('#mobile-menu');
  if (burger && menu) {
    const [l1, l2] = $$('span > span', burger);
    const set = (open) => {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      l1.style.transform = open ? 'translateY(6.5px) rotate(45deg)' : '';
      l2.style.transform = open ? 'translateY(-6.5px) rotate(-45deg)' : '';
      if (lenis) open ? lenis.stop() : lenis.start();
    };
    burger.addEventListener('click', () => set(!menu.classList.contains('open')));
    closeMenu = () => set(false);
  }

  // Countdown to the next 28 December (doors close)
  const box = $('[aria-label="Tiempo hasta el cierre de puertas"]', header);
  if (box) {
    const cells = $$(':scope > span', box);
    const now = new Date();
    let target = new Date(now.getFullYear(), 11, 28, 0, 0, 0);
    if (target <= now) target = new Date(now.getFullYear() + 1, 11, 28);
    const tick = () => {
      let s = Math.max(0, Math.floor((target - new Date()) / 1000));
      const vals = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
      cells.forEach((c, i) => {
        const node = c.lastChild;
        if (node && node.nodeType === 3) node.textContent = String(vals[i]).padStart(2, '0');
      });
    };
    tick();
    setInterval(tick, 1000);
  }
}

/* -------------------------------------------------------------------------
   Generic reveal engine
   Elements rendered with an initial hidden inline style (opacity:0 /
   scaleX(0) / blur) animate to their resting state when scrolled into view.
   ------------------------------------------------------------------------- */
function initReveals() {
  const candidates = $$('[style]').filter((el) => {
    if (el.closest('[data-manual]')) return false;
    const s = el.getAttribute('style');
    return /(^|;)opacity:0(;|$)|(^|;)opacity:0\.35;|transform:scale[XY]\(0\)|filter:blur/.test(s);
  });

  const io = new IntersectionObserver((entries) => {
    const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    // stagger siblings that enter together
    const groups = new Map();
    batch.forEach((el) => {
      const key = el.parentElement;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    });
    groups.forEach((els) => els.forEach((el, i) => reveal(el, i * 90)));
    batch.forEach((el) => io.unobserve(el));
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  candidates.forEach((el) => io.observe(el));
}

function reveal(el, delay = 0) {
  const s = el.getAttribute('style') || '';
  const isLine = /scale[XY]\(0\)/.test(s) && !/opacity:0(;|$)/.test(s);
  const isStrike = s === 'transform:scaleX(0)' && el.classList.contains('bg-soft');
  const dur = isLine ? (isStrike ? 600 : 1100) : 800;
  const extra = isStrike ? 450 : 0;
  el.style.transition = `opacity ${dur}ms ${EASE}, transform ${dur}ms ${EASE}, filter ${dur}ms ${EASE}`;
  el.style.transitionDelay = `${delay + extra}ms`;
  requestAnimationFrame(() => {
    if (/opacity:0(\.35)?(;|$)/.test(s)) el.style.opacity = '1';
    el.style.transform = 'none';
    el.style.filter = 'none';
  });
  // Draw any check/cross icons inside
  $$('path[pathLength="1"][stroke-dasharray="0 1"]', el).forEach((p) => {
    if (p.closest('[data-manual]')) return;
    p.style.transition = `stroke-dasharray 600ms ${EASE} ${delay + 350}ms`;
    requestAnimationFrame(() => p.setAttribute('stroke-dasharray', '1 0'));
  });
  el.dispatchEvent(new CustomEvent('revealed', { bubbles: true }));
}

/* -------------------------------------------------------------------------
   Hero
   ------------------------------------------------------------------------- */
function initHero() {
  const dial = $('[data-hero-dial]');
  const cue = $('[data-scroll-cue]');
  const heroMarkers = $$('h1 .marker');
  if (heroMarkers.length) {
    heroMarkers.forEach((mk) => mk.classList.remove('on'));
    setTimeout(() => heroMarkers.forEach((mk) => mk.classList.add('on')), 250);
  }
  if (dial) {
    let idle = 0;
    let y = 0;
    onScroll((v) => (y = v));
    const spin = () => {
      idle += 0.02;
      dial.style.transform = `rotate(${idle + y * 0.09}deg)`;
      requestAnimationFrame(spin);
    };
    if (!reduceMotion) spin();
  }
  if (cue && !reduceMotion) {
    cue.animate([{ transform: 'translateY(-16px)' }, { transform: 'translateY(40px)' }], {
      duration: 1600,
      iterations: Infinity,
      easing: 'cubic-bezier(0.65,0,0.35,1)',
    });
  }
}

/* -------------------------------------------------------------------------
   VSL
   ------------------------------------------------------------------------- */
function initVSL() {
  const btn = $('#vsl button[aria-label="Play video"]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const src = btn.dataset.videoSrc; // add data-video-src="..." to embed your video
    if (src) {
      const wrap = btn.parentElement;
      wrap.innerHTML = `<iframe src="${src}" class="absolute inset-0 h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      return;
    }
    const pill = $('span.absolute.bottom-5', btn);
    if (pill) {
      const old = pill.textContent;
      pill.textContent = 'Video coming soon';
      setTimeout(() => (pill.textContent = old), 1800);
    }
  });
}

/* -------------------------------------------------------------------------
   Count-up stats (data section)
   ------------------------------------------------------------------------- */
function initCounters() {
  const stats = $$('#data .h-stat');
  const targets = [5, 70000]; // 5M€+ facturación, +70.000 leads cualificados
  stats.forEach((stat, i) => {
    const num = $(':scope > span > span', stat);
    if (!num) return;
    const target = targets[i] ?? 100;
    // the real figure stays in the HTML for crawlers; animate from 0 for people
    num.textContent = '0';
    onceInView(stat, () => {
      tween(2200, (t) => (num.textContent = Math.round(target * t).toLocaleString('es-ES', { useGrouping: true })), easeOut);
    });
  });
}

/* -------------------------------------------------------------------------
   Data section background: drifting dot field reacting to the pointer
   ------------------------------------------------------------------------- */
function initDotField() {
  const section = $('#data');
  const canvas = section && $(':scope > canvas', section);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, dots = [];
  const mouse = { x: -9999, y: -9999 };
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    const gap = 28;
    for (let x = gap / 2; x < w; x += gap) for (let y = gap / 2; y < h; y += gap) dots.push({ x, y, ox: x, oy: y, ph: Math.random() * 6.28 });
  };
  resize();
  window.addEventListener('resize', resize);
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  section.addEventListener('pointerleave', () => (mouse.x = mouse.y = -9999));
  let running = false;
  const color = css('--color-line-strong') || '#2c2c32';
  const ink = css('--color-ink') || '#f4f4f5';
  const draw = (t) => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const dx = d.ox - mouse.x, dy = d.oy - mouse.y;
      const dist = Math.hypot(dx, dy);
      const f = Math.max(0, 1 - dist / 160);
      const tx = d.ox + Math.sin(t / 1400 + d.ph) * 2 + (dx / (dist || 1)) * f * 26;
      const ty = d.oy + Math.cos(t / 1700 + d.ph) * 2 + (dy / (dist || 1)) * f * 26;
      d.x += (tx - d.x) * 0.12;
      d.y += (ty - d.y) * 0.12;
      ctx.fillStyle = f > 0.05 ? ink : color;
      ctx.globalAlpha = f > 0.05 ? 0.25 + f * 0.6 : 0.9;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1 + f * 0.8, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  };
  watchInView(section, (v) => {
    if (v && !running) {
      running = true;
      requestAnimationFrame(draw);
    } else if (!v) running = false;
  });
}

/* -------------------------------------------------------------------------
   Marquees (horizontal + vertical)
   ------------------------------------------------------------------------- */
function initMarquees() {
  $$('[style*="animation:marquee-"]').forEach((track) => {
    track.classList.add('marquee-track');
    const gap = track.style.gap || getComputedStyle(track.firstElementChild || track).gap;
    if (gap) track.style.setProperty('--gap', gap);
    watchInView(track.parentElement, (v) => track.classList.toggle('is-paused', !v));
  });
}

/* -------------------------------------------------------------------------
   Hero: cobe globe + pulsing markers
   ------------------------------------------------------------------------- */
const COUNTRIES = [
  [51.5, -0.13], [53.35, -6.26], [48.86, 2.35], [50.85, 4.35], [52.37, 4.9], [49.61, 6.13], [46.95, 7.45],
  [40.42, -3.7], [41.9, 12.5], [35.9, 14.5], [46.05, 14.5], [45.81, 15.98], [37.98, 23.73], [55.68, 12.57],
  [59.91, 10.75], [60.17, 24.94], [54.69, 25.28], [33.89, 35.5], [32.08, 34.78], [25.2, 55.27], [13.76, 100.5],
  [14.6, 120.98], [-8.65, 115.22], [31.23, 121.47], [-33.87, 151.21], [-33.92, 18.42], [-17.83, 31.05],
  [40.71, -74.0], [43.65, -79.38], [9.93, -84.08], [-34.6, -58.38],
];

function initGlobe() {
  const canvas = $('[data-hero-globe] canvas[data-cursor="drag"]');
  if (!canvas) return;
  const box = canvas.closest('.aspect-square');
  // cobe wraps the canvas in its own div (holding the marker anchors) on
  // every create: drop the previous wrapper before creating a new globe.
  const unwrap = () => {
    const old = canvas.parentElement;
    if (old !== box) {
      box.insertBefore(canvas, old);
      old.parentNode.removeChild(old);
    }
  };
  unwrap();
  const overlays = $$(':scope > div', box);
  overlays.forEach((o) => {
    o.style.removeProperty('position-anchor');
    o.style.removeProperty('bottom');
    o.style.translate = '-50% -50%';
  });

  let phi = 4.6 - Math.PI / 2; // start over Europe
  let theta = 0.32;
  let globe = null;
  let width = 0;
  let dragging = false, lastX = 0, lastY = 0, velocity = 0;
  let visible = false;

  const make = () => {
    width = canvas.offsetWidth;
    globe?.destroy();
    unwrap();
    globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(2, window.devicePixelRatio || 1),
      width: width * 2,
      height: width * 2,
      phi,
      theta,
      dark: 1,
      diffuse: 1.15,
      mapSamples: 16000,
      mapBrightness: 5.5,
      mapBaseBrightness: 0,
      baseColor: [0.22, 0.22, 0.24],
      markerColor: [0.95, 0.95, 0.95],
      glowColor: [0.1, 0.1, 0.11],
      markerElevation: 0,
      markers: COUNTRIES.map((location, i) => ({ location, size: 0.012, id: `mkt-${i}` })),
    });
  };
  make();
  window.addEventListener('resize', () => {
    if (Math.abs(canvas.offsetWidth - width) > 4) make();
  });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = dx * 0.006;
    phi += velocity;
    theta = clamp(theta + dy * 0.004, -0.6, 0.9);
  });
  const end = () => {
    dragging = false;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  const anchors = () => $$(':scope > div', canvas.parentElement);
  const loop = () => {
    if (visible) {
      if (!dragging) {
        velocity *= 0.95;
        phi += 0.0028 + velocity;
      }
      globe.update({ phi, theta });
      // Position overlays from cobe's anchor elements
      const list = anchors();
      list.forEach((a) => {
        const name = a.style.cssText.match(/--cobe-(mkt-\d+)/);
        if (!name) return;
        const idx = +name[1].split('-')[1];
        const o = overlays[idx];
        if (o) {
          o.style.left = a.style.left;
          o.style.top = a.style.top;
        }
      });
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  watchInView(box, (v) => {
    visible = v;
    box.classList.toggle('globe-asleep', !v);
  });
}

/* -------------------------------------------------------------------------
   The Shift: Venn diagram converges with scroll
   ------------------------------------------------------------------------- */
function initVenn() {
  const section = $('#shift');
  const stage = section && $('.aspect-square.max-w-\\[520px\\]', section);
  if (!stage) return;
  manual(stage);
  const kids = Array.from(stage.children);
  const circles = kids.filter((k) => k.style.mixBlendMode === 'screen');
  const glow = kids.find((k) => k.style.marginTop === '-1.5%');
  const labels = kids.filter((k) => k.classList.contains('text-center'));
  const dirs = [[0, -1], [-1, 0.7037], [1, 0.7037]];
  const labelPos = [[0, -0.58], [-0.28, 0.53], [0.28, 0.53]];
  labels.forEach((l) => (l.style.transition = `opacity 600ms ${EASE}`));
  if (glow) glow.style.transition = `transform 700ms ${EASE}`;

  const update = () => {
    const r = stage.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.35));
    const e = easeInOut(p);
    const W = r.width;
    const D = lerp(0.27, 0.13, e) * W;
    circles.forEach((c, i) => {
      const [dx, dy] = dirs[i];
      c.style.opacity = String(lerp(0.25, 1, e));
      c.style.transform = `translateX(calc(-50% + ${(dx * D).toFixed(2)}px)) translateY(calc(-50% + ${(dy * D).toFixed(2)}px)) scale(${lerp(0.82, 1, e).toFixed(3)})`;
    });
    labels.forEach((l, i) => {
      const [lx, ly] = labelPos[i];
      l.style.transform = `translateX(calc(-50% + ${(lx * W).toFixed(2)}px)) translateY(calc(-50% + ${(ly * W).toFixed(2)}px))`;
      l.style.opacity = p > 0.15 + i * 0.1 ? '1' : '0';
    });
    if (glow) glow.style.transform = `scale(${p > 0.8 ? 1 : 0})`;
  };
  onScroll(update);
  update();
}

/* -------------------------------------------------------------------------
   Flywheel: ring rotates with scroll, cards highlight their arc
   ------------------------------------------------------------------------- */
function initFlywheel() {
  const section = $('#flywheel');
  if (!section) return;
  const web = $('[data-web]', section);
  if (!web) return;
  const nodes = $$('.web-node', web);
  const spokes = $$('.web-spokes line', web);
  const rings = $$('.web-rings path', web);
  const labels = $$('.web-label', web);
  const cards = $$('.card.group', section);
  const colors = ['--color-aqua', '--color-amber', '--color-yellow', '--color-green', '--color-infra'];
  // threads start undrawn and spin in when the web comes into view
  if (!reduceMotion) {
    [...spokes, ...rings].forEach((p) => {
      const len = Math.ceil(p.getTotalLength()) + 2;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
  }
  const setActive = (idx) => {
    nodes.forEach((n, i) => {
      const on = i === idx;
      n.classList.toggle('on', on);
      $('.halo', n).setAttribute('opacity', on ? '0.22' : '0');
      spokes[i].setAttribute('stroke', on ? `var(${colors[i]})` : 'rgb(255 255 255 / 0.2)');
      labels[i]?.classList.toggle('on', on);
    });
    cards.forEach((c, i) => (c.style.borderColor = i === idx ? `var(${colors[i]})` : ''));
  };
  cards.forEach((c, i) => {
    c.addEventListener('mouseenter', () => setActive(i));
    c.addEventListener('mouseleave', () => setActive(-1));
  });
  onceInView(web, async () => {
    if (!reduceMotion) {
      spokes.forEach((p, i) => {
        p.style.transition = `stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1) ${i * 90}ms, stroke 300ms`;
        p.style.strokeDashoffset = '0';
      });
      rings.forEach((p, i) => {
        p.style.transition = `stroke-dashoffset 1400ms cubic-bezier(0.22,1,0.36,1) ${400 + i * 160}ms`;
        p.style.strokeDashoffset = '0';
      });
      await wait(1200);
    }
    for (let i = 0; i < nodes.length; i++) {
      setActive(i);
      await wait(380);
    }
    setActive(-1);
  });
}

/* -------------------------------------------------------------------------
   Brand audit: score gauge driven by four sliders
   ------------------------------------------------------------------------- */
function initAudit() {
  const section = $('#brand-audit');
  if (!section) return;
  const svg = $('svg[viewBox="0 0 400 400"]', section);
  const scoreEl = $('.h-stat', section);
  const stageBox = $('[aria-live="polite"]', section);
  const stageTitle = stageBox && stageBox.children[1];
  const stageDesc = stageBox && stageBox.children[2];
  const inputs = $$('input.s20-range', section);
  const colors = ['--color-amber', '--color-yellow', '--color-green', '--color-violet'];
  const NS = 'http://www.w3.org/2000/svg';

  // Build the gauge
  svg.innerHTML = '';
  const ring = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2 - Math.PI / 2;
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', (200 + Math.cos(a) * 184).toFixed(2));
    c.setAttribute('cy', (200 + Math.sin(a) * 184).toFixed(2));
    c.setAttribute('r', '1.1');
    c.setAttribute('fill', 'var(--color-line-strong)');
    c.style.transition = 'fill 300ms';
    svg.appendChild(c);
    ring.push(c);
  }
  const inner = document.createElementNS(NS, 'circle');
  Object.entries({ cx: 200, cy: 200, r: 116, fill: 'none', stroke: 'var(--color-line)', 'stroke-width': 1 }).forEach(([k, v]) => inner.setAttribute(k, v));
  svg.appendChild(inner);
  const quads = [];
  for (let q = 0; q < 4; q++) {
    const dots = [];
    for (let k = 0; k < 6; k++) {
      const deg = -90 + q * 90 + 15 + k * 12;
      const a = (deg * Math.PI) / 180;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (200 + Math.cos(a) * 150).toFixed(2));
      c.setAttribute('cy', (200 + Math.sin(a) * 150).toFixed(2));
      c.style.transition = 'r 300ms, fill 300ms, opacity 300ms';
      svg.appendChild(c);
      dots.push(c);
    }
    quads.push(dots);
  }

  const stages = [
    [0, { es: 'Empezando', en: 'Starting Out' }, { es: 'Aún faltan piezas. Empieza por un pilar y crea el hábito.', en: 'The pieces are still missing. Start with one pillar and build the habit.' }],
    [35, { es: 'Fundamentos', en: 'Foundations' }, { es: 'Las piezas están ahí, pero no están conectadas. El motor aún no ha arrancado.', en: "Pieces exist but they're not connected. The flywheel isn't turning yet." }],
    [60, { es: 'Ganando impulso', en: 'Gaining Momentum' }, { es: 'El motor ya gira. Ahora elimina el mayor punto de fricción.', en: 'The flywheel is turning. Now remove the biggest friction point.' }],
    [80, { es: 'Acumulando', en: 'Compounding' }, { es: 'Cada pilar alimenta al siguiente. Protege el ritmo y escala con apalancamiento.', en: 'Every pillar feeds the next. Protect the cadence and scale with leverage.' }],
  ];

  let shown = 0;
  const render = (animate = true) => {
    const vals = inputs.map((i) => +i.value);
    const score = vals.reduce((a, b) => a + b, 0);
    inputs.forEach((inp, i) => {
      const pct = (vals[i] / 25) * 100;
      inp.style.background = `linear-gradient(90deg, var(${colors[i]}) ${pct}%, var(--color-line-strong) ${pct}%)`;
      const label = inp.parentElement.querySelector('.tabular-nums');
      if (label) label.textContent = `${vals[i]}/25`;
      const lit = Math.round((vals[i] / 25) * 6);
      quads[i].forEach((d, k) => {
        const on = k < lit;
        d.setAttribute('r', on ? '9.5' : '6');
        d.setAttribute('fill', on ? `var(${colors[i]})` : 'var(--color-line-strong)');
        d.setAttribute('opacity', on ? '1' : '0.7');
      });
    });
    const litRing = Math.round((score / 100) * 120);
    ring.forEach((c, i) => c.setAttribute('fill', i < litRing ? 'var(--color-ink)' : 'var(--color-line-strong)'));
    const st = stages.filter((s) => score >= s[0]).pop();
    if (stageTitle) stageTitle.textContent = t(st[1]);
    if (stageDesc) stageDesc.textContent = t(st[2]);
    const from = shown;
    shown = score;
    if (!animate) scoreEl.textContent = score;
    else tween(400, (t) => (scoreEl.textContent = Math.round(lerp(from, score, t))));
  };
  inputs.forEach((i) => i.addEventListener('input', () => render()));
  onLang(() => render(false));
  render(false);
}

/* -------------------------------------------------------------------------
   Motif canvases (phases, levels, quiz icon)
   ------------------------------------------------------------------------- */
const MOTIF_COLORS = { launch: '--color-amber', loaded: '--color-yellow', spinning: '--color-aqua', compounding: '--color-green', graphic: '--color-soft' };
const motifs = [];

function drawMotif(ctx, type, w, h, t, color) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  const cx = w * 0.55, cy = h * 0.45;
  const s = Math.min(w, h);
  if (type === 'launch') {
    // rising trail of dots
    for (let i = 0; i < 46; i++) {
      const k = i / 45;
      const x = cx - s * 0.38 + k * s * 0.7;
      const y = cy + s * 0.32 - Math.pow(k, 1.8) * s * 0.62 + Math.sin(t / 600 + i) * 1.5;
      ctx.globalAlpha = 0.15 + k * 0.85;
      ctx.beginPath();
      ctx.arc(x, y, 1 + k * s * 0.012, 0, 6.283);
      ctx.fill();
    }
  } else if (type === 'loaded') {
    // stacked dot columns
    const cols = 9;
    for (let c = 0; c < cols; c++) {
      const hgt = 3 + Math.round((c / (cols - 1)) * 9 + Math.sin(t / 700 + c) * 1.2);
      for (let r = 0; r < hgt; r++) {
        ctx.globalAlpha = 0.25 + (r / hgt) * 0.75;
        ctx.beginPath();
        ctx.arc(cx - s * 0.36 + c * s * 0.09, cy + s * 0.34 - r * s * 0.055, s * 0.012, 0, 6.283);
        ctx.fill();
      }
    }
  } else if (type === 'spinning') {
    for (let ring = 1; ring <= 3; ring++) {
      const n = 10 * ring;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + t / (1400 * ring) * (ring % 2 ? 1 : -1);
        ctx.globalAlpha = 0.25 + (ring / 3) * 0.6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * ring * s * 0.12, cy + Math.sin(a) * ring * s * 0.12, s * 0.011, 0, 6.283);
        ctx.fill();
      }
    }
  } else if (type === 'compounding') {
    for (let i = 0; i < 90; i++) {
      const a = i * 0.32 + t / 2200;
      const r = Math.pow(i / 90, 1.3) * s * 0.42;
      ctx.globalAlpha = 0.15 + (i / 90) * 0.85;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.6 + (i / 90) * s * 0.012, 0, 6.283);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t / 900 + i + j));
        ctx.beginPath();
        ctx.arc(w * (0.18 + i * 0.16), h * (0.18 + j * 0.16), s * 0.035, 0, 6.283);
        ctx.fill();
      }
  }
  ctx.globalAlpha = 1;
}

function initMotifs() {
  $$('canvas[aria-label$="motif"], #filter canvas[aria-label="graphic"]').forEach((canvas) => {
    const type = (canvas.getAttribute('aria-label') || 'graphic').split(' ')[0];
    const ctx = canvas.getContext('2d');
    const cssW = parseFloat(canvas.style.width) || canvas.width;
    const cssH = parseFloat(canvas.style.height) || canvas.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = { canvas, ctx, type, w: cssW, h: cssH, visible: false, color: css(MOTIF_COLORS[type] || '--color-soft') };
    watchInView(canvas, (v) => (m.visible = v));
    motifs.push(m);
  });
  const loop = (t) => {
    motifs.forEach((m) => m.visible && drawMotif(m.ctx, m.type, m.w, m.h, reduceMotion ? 0 : t, m.color));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* -------------------------------------------------------------------------
   Phases: pinned horizontal scroll
   ------------------------------------------------------------------------- */
function initPhases() {
  const pin = $('.js-phase-pin');
  if (!pin) return;
  manual(pin);
  const track = $('.relative.flex.items-stretch', pin);
  const cards = $$('[data-phase]', pin);
  const rail = $('.relative.h-px.w-full.bg-line-strong', pin);
  const fill = rail && rail.firstElementChild;
  const dots = rail ? $$('button', rail) : [];
  const labels = $$('.mt-4.hidden button', pin);
  const bgWrap = $('canvas[aria-label="graphic"]', pin);
  const bgShift = bgWrap && bgWrap.parentElement;
  let active = -1;

  // Background terrain canvas
  if (bgWrap) {
    const ctx = bgWrap.getContext('2d');
    const W = 1800, H = 520;
    const col = css('--color-soft');
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col;
      for (let row = 0; row < 9; row++) {
        for (let x = 0; x < W; x += 14) {
          const y = H * 0.3 + row * 34 + Math.sin(x / 180 + row * 0.6 + t / 3000) * (30 - row * 2) + Math.sin(x / 63 + t / 1700) * 4;
          ctx.globalAlpha = 0.25 + row * 0.08;
          ctx.fillRect(x, y, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
    };
    let vis = false;
    watchInView(pin, (v) => (vis = v));
    const loop = (t) => {
      if (vis) draw(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  const setActive = (i) => {
    if (i === active) return;
    active = i;
    cards.forEach((c, k) => (c.style.borderColor = k === i ? 'var(--color-line-strong)' : 'var(--color-card-border)'));
    dots.forEach((d, k) => {
      const s = d.firstElementChild;
      s.className = 'block rounded-full transition-all duration-200 ' + (k <= i ? 'h-3 w-3 bg-ink' : 'h-2 w-2 bg-paper ring-1 ring-line-strong');
      if (k === i) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });
    labels.forEach((l, k) => l.classList.toggle('text-ink', k === i));
  };

  const geometry = () => {
    const top = pin.getBoundingClientRect().top + window.scrollY;
    return { top, len: pin.offsetHeight - window.innerHeight };
  };
  const update = () => {
    const { top, len } = geometry();
    const p = clamp((window.scrollY - top) / len);
    const max = track.scrollWidth - window.innerWidth + 48;
    track.style.transform = `translate3d(${(24 - p * Math.max(0, max)).toFixed(1)}px,0,0)`;
    if (bgShift) bgShift.style.transform = `translateX(${(6 - p * 120).toFixed(1)}px)`;
    if (fill) fill.style.width = `${p * 100}%`;
    setActive(Math.round(p * (cards.length - 1)));
  };
  onScroll(update);
  update();

  const go = (i) => {
    const { top, len } = geometry();
    scrollToEl(top + (len * i) / (cards.length - 1) + 2);
  };
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  labels.forEach((l, i) => l.addEventListener('click', () => go(i)));
}

/* -------------------------------------------------------------------------
   Gamified: level selector + ASCII scanner carousel
   ------------------------------------------------------------------------- */
function initLevels() {
  const section = $('#gamified');
  if (!section) return;
  const card = $('.card.p-7', section);
  if (!card) return;
  const label = $$('.meta', card)[1];
  const bar = $('.h-1 > div', card);
  const buttons = $$('button[aria-pressed]', card);
  bar.style.transition = `width 600ms ${EASE}`;
  let userTouched = false;
  const set = (n) => {
    label.textContent = `LVL ${n}/4`;
    bar.style.width = `${(n / 4) * 100}%`;
    buttons.forEach((b, i) => {
      const on = i < n;
      b.setAttribute('aria-pressed', String(i === n - 1));
      b.style.borderColor = on ? 'var(--color-line-strong)' : 'var(--color-line)';
      b.style.background = on ? 'var(--color-wash)' : 'var(--color-card)';
      const [motif, badge, text] = b.children;
      motif.style.opacity = on ? '0.9' : '0.3';
      badge.style.background = on ? 'var(--color-ink)' : 'var(--color-wash)';
      badge.style.color = on ? 'var(--color-paper)' : 'var(--color-soft)';
      text.classList.toggle('text-ink', on);
      text.classList.toggle('text-soft', !on);
    });
  };
  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      userTouched = true;
      set(i + 1);
    })
  );
  onceInView(card, async () => {
    for (let n = 1; n <= 4; n++) {
      await wait(650);
      if (userTouched) return;
      set(n);
    }
  });
}

const ASCII_CHARS = '!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const randChar = () => ASCII_CHARS[(Math.random() * ASCII_CHARS.length) | 0];
const asciiBlock = (cols, rows) =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, randChar).join('')).join('\n');

function initScanner() {
  const section = $('#gamified');
  const strip = section && $('[data-cursor="drag"]', section);
  if (!strip) return;
  manual(strip.parentElement.parentElement);
  const viewport = strip.parentElement.parentElement; // relative w-full overflow-hidden
  const sparks = $('canvas', viewport);
  // Duplicate cards for a seamless loop
  const originals = $$('.ms-card', strip);
  originals.forEach((c) => strip.appendChild(c.cloneNode(true)));
  const cards = $$('.ms-card', strip);
  const pres = cards.map((c) => $('pre', c));
  const COLS = 56, ROWS = 17;
  const grids = pres.map((p) => {
    const g = asciiBlock(COLS, ROWS);
    p.textContent = g;
    return g.split('');
  });

  let x = 0, v = -0.6, dragging = false, lastX = 0, lastT = 0, visible = false;
  const GAP = 44, CW = 360;
  const half = originals.length * (CW + GAP);

  strip.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastT = performance.now();
    strip.setPointerCapture(e.pointerId);
  });
  strip.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    x += dx;
    v = (dx / Math.max(1, now - lastT)) * 16;
    lastX = e.clientX;
    lastT = now;
  });
  const end = () => (dragging = false);
  strip.addEventListener('pointerup', end);
  strip.addEventListener('pointercancel', end);

  // spark canvas
  const sctx = sparks.getContext('2d');
  const particles = [];
  const resizeSparks = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    sparks.width = viewport.clientWidth * dpr;
    sparks.height = 232 * dpr;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeSparks();
  window.addEventListener('resize', resizeSparks);
  const ink = css('--color-ink');

  const frame = () => {
    if (visible) {
      if (!dragging) {
        v = lerp(v, -0.6, 0.03);
        x += v;
      }
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      strip.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;

      const vw = viewport.clientWidth;
      const line = vw / 2;
      const offset = (vw - CW) / 2; // centre first card initially
      strip.style.marginLeft = `${offset}px`;
      cards.forEach((card, i) => {
        const left = offset + x + i * (CW + GAP);
        const f = clamp((line - left) / CW);
        const normal = card.firstElementChild;
        const ascii = card.lastElementChild;
        normal.style.setProperty('--clip-right', `${(f * 100).toFixed(2)}%`);
        ascii.style.setProperty('--clip-left', `${(f * 100).toFixed(2)}%`);
        // scramble chars on cards touching the scan line
        if (f > 0 && f < 1) {
          const g = grids[i];
          for (let k = 0; k < 40; k++) {
            const idx = (Math.random() * g.length) | 0;
            if (g[idx] !== '\n') g[idx] = randChar();
          }
          pres[i].textContent = g.join('');
          if (Math.random() < 0.6) particles.push({ x: line, y: 20 + Math.random() * 192, vx: -0.5 - Math.random() * 2.5, vy: (Math.random() - 0.5) * 0.6, life: 1 });
        }
      });
      // sparks
      sctx.clearRect(0, 0, vw, 232);
      sctx.fillStyle = ink;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        sctx.globalAlpha = p.life * 0.8;
        sctx.fillRect(p.x, p.y, 1.5, 1.5);
      }
      sctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  };
  watchInView(viewport, (vis) => (visible = vis));
  requestAnimationFrame(frame);
}

/* -------------------------------------------------------------------------
   Implementation protocol: sequential steps
   ------------------------------------------------------------------------- */
function initProtocol() {
  const section = $('#protocol');
  if (!section) return;
  const colors = ['--color-violet', '--color-indigo', '--color-aqua', '--color-green', '--color-yellow', '--color-amber'];
  const desk = $('.relative.hidden.md\\:block', section);
  const mob = $('.relative.mx-auto.max-w-md.md\\:hidden', section);
  [desk, mob].forEach((root) => {
    if (!root) return;
    manual(root);
    const line = $('.bg-ink', root);
    const circles = $$('.rounded-full.border.bg-card', root);
    const chips = $$('.chip', root);
    line.style.transition = `transform 500ms ${EASE}`;
    circles.forEach((c) => (c.style.transition = `border-color 400ms, background-color 400ms, transform 400ms ${EASE}, box-shadow 400ms`));
    chips.forEach((c) => (c.style.transition = 'opacity 400ms'));
    onceInView(root, async () => {
      for (let i = 0; i < circles.length; i++) {
        const col = `var(${colors[i]})`;
        line.style.transform = line.classList.contains('origin-top') ? `scaleY(${i / (circles.length - 1)})` : `scaleX(${(i + 0.5) / circles.length})`;
        circles[i].style.borderColor = col;
        circles[i].style.backgroundColor = `color-mix(in srgb, ${col} 14%, var(--color-card))`;
        circles[i].style.boxShadow = `0 0 24px color-mix(in srgb, ${col} 30%, transparent)`;
        circles[i].style.transform = 'scale(1.08)';
        const num = circles[i].firstElementChild;
        num.style.color = 'var(--color-ink)';
        chips[i].style.opacity = '1';
        await wait(420);
        circles[i].style.transform = 'none';
      }
      if (!line.classList.contains('origin-top')) line.style.transform = 'scaleX(1)';
    }, { threshold: 0.4 });
  });
}

/* -------------------------------------------------------------------------
   AI chat window: scripted conversation
   ------------------------------------------------------------------------- */
function initChat() {
  const section = $('#ai');
  const body = section && $('.min-h-\\[300px\\]', section);
  if (!body) return;
  const script = [
    ['user', 'What should I focus on this week?'],
    ['ai', 'Your posting rhythm is strong, but only 2% of viewers are joining your email list. This week: one lead-magnet post and a clear CTA on every piece of content. That\'s your next one thing.'],
    ['user', 'And after that?'],
    ['ai', 'Review the numbers on Friday. If opt-ins clear 5%, we move on to your enrolment flow in the DMs.'],
  ];
  const bubble = (who) => {
    const el = document.createElement('div');
    el.className =
      who === 'user'
        ? 'ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[14px] leading-relaxed text-paper'
        : 'mr-auto max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-wash px-4 py-2.5 text-[14px] leading-relaxed text-ink';
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = `opacity 400ms ${EASE}, transform 400ms ${EASE}`;
    body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return el;
  };
  onceInView(body, async () => {
    for (const [who, text] of script) {
      if (who === 'ai') {
        const t = bubble('ai');
        t.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
        await wait(900);
        t.textContent = '';
        for (const ch of text) {
          t.textContent += ch;
          await wait(12);
        }
      } else {
        bubble('user').textContent = text;
      }
      await wait(700);
    }
  }, { threshold: 0.5 });
}

/* -------------------------------------------------------------------------
   Consulting: four layers merge into one unified read
   ------------------------------------------------------------------------- */
function initConsulting() {
  const section = $('#consulting');
  const stack = section && $('.relative.h-44', section);
  if (!stack) return;
  manual(stack);
  const [unified, ...layers] = Array.from(stack.children);
  [unified, ...layers].forEach((l) => (l.style.transition = `opacity 600ms ${EASE}, transform 900ms ${EASE}`));
  onceInView(stack, async () => {
    for (const l of layers) {
      l.style.opacity = '1';
      await wait(220);
    }
    await wait(700);
    layers.forEach((l) => (l.style.transform = 'perspective(900px) translateX(0) translateY(0) rotateX(0deg)'));
    await wait(800);
    unified.style.transform = 'scale(0.96)';
    unified.style.opacity = '1';
    requestAnimationFrame(() => (unified.style.transform = 'scale(1)'));
  }, { threshold: 0.6 });
}

/* -------------------------------------------------------------------------
   Cadence: chaos → 12-week cycle canvas
   ------------------------------------------------------------------------- */
function initCadence() {
  const section = $('#cadence');
  if (!section) return;
  const canvas = $('canvas[aria-label^="Scattered dots"]', section);
  const frame = canvas.parentElement;
  manual(frame.parentElement);
  const edge = $('.apex-edge', section);
  const [chaosChip, cadenceChip] = $$('.chip', frame);
  const overlays = $$(':scope > .pointer-events-none', frame);
  const ctx = canvas.getContext('2d');
  const W = 1000, H = 620;
  const cols = ['#43DEE0', '#08A269', '#FFA201', '#9B8CFF'];
  const N = 192;
  const dots = Array.from({ length: N }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - 0.5) * 1.6,
    vy: (Math.random() - 0.5) * 1.6,
    i,
  }));
  let settle = 0, rot = 0, visible = false, started = false;
  [...overlays, chaosChip, cadenceChip].forEach((o) => o && (o.style.transition = 'opacity 800ms ease'));

  const draw = () => {
    if (visible) {
      ctx.fillStyle = '#0A0A0B';
      ctx.fillRect(0, 0, W, H);
      rot += 0.0016;
      const R = Math.min(W, H) * 0.36;
      const e = easeInOut(settle);
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
        const k = d.i / N;
        const a = k * Math.PI * 2 - Math.PI / 2 + rot;
        const week = Math.floor(k * 12);
        const jitter = (d.i % 4) * 7 - 10;
        const tx = W / 2 + Math.cos(a) * (R + jitter);
        const ty = H / 2 + Math.sin(a) * (R + jitter);
        const px = lerp(d.x, tx, e);
        const py = lerp(d.y, ty, e);
        const quad = Math.floor(((k * 4) % 4));
        ctx.fillStyle = e > 0.5 ? cols[quad] : '#5a5c62';
        ctx.globalAlpha = e > 0.5 ? 0.55 + 0.45 * ((week % 3) / 2) : 0.7;
        ctx.beginPath();
        ctx.arc(px, py, e > 0.5 ? 2.4 : 2, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // week ticks
      if (e > 0.6) {
        ctx.strokeStyle = 'rgba(255,255,255,' + 0.18 * e + ')';
        for (let w = 0; w < 12; w++) {
          const a = (w / 12) * Math.PI * 2 - Math.PI / 2 + rot;
          ctx.beginPath();
          ctx.moveTo(W / 2 + Math.cos(a) * (R - 34), H / 2 + Math.sin(a) * (R - 34));
          ctx.lineTo(W / 2 + Math.cos(a) * (R - 22), H / 2 + Math.sin(a) * (R - 22));
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  watchInView(canvas, (v) => (visible = v));
  onceInView(canvas, async () => {
    if (started) return;
    started = true;
    await wait(900);
    await tween(2600, (t) => (settle = t), (t) => t);
    if (chaosChip) chaosChip.style.opacity = '0';
    if (cadenceChip) cadenceChip.style.opacity = '1';
    overlays.forEach((o, i) => setTimeout(() => (o.style.opacity = '1'), i * 180));
    if (edge) edge.style.opacity = '0.9';
  }, { threshold: 0.45 });

  // ↻ glyph rotates with scroll
  const glyph = $('.chip span[aria-hidden="true"]', section);
  if (glyph) onScroll((y) => (glyph.style.transform = `rotate(${(y * 0.25) % 360}deg)`));

  // Better (rings) / Bigger (bars)
  const ringSvg = $$('svg[viewBox="0 0 80 80"]', section);
  const rings = ringSvg[0] ? $$('circle', ringSvg[0]) : [];
  const bars = ringSvg[1] ? $$('rect', ringSvg[1]) : [];
  if (rings.length) {
    onceInView(ringSvg[0], () => {
      rings.forEach((c, i) => {
        c.style.transition = `transform 900ms ${EASE} ${i * 160}ms, opacity 900ms ${EASE} ${i * 160}ms`;
        requestAnimationFrame(() => {
          c.style.transform = 'scale(1)';
          c.setAttribute('opacity', String(1 - i * 0.25));
        });
      });
    });
  }
  if (bars.length) {
    onceInView(ringSvg[1], () => {
      bars.forEach((r, i) => {
        const target = 14 + i * 14;
        setTimeout(() => {
          tween(800, (t) => {
            const h = target * t;
            r.setAttribute('height', `${h}px`);
            r.style.transform = `translateY(${78 - h}px)`;
          });
        }, i * 120);
      });
    });
  }
}

/* -------------------------------------------------------------------------
   Effort: curve draws with scroll, plane follows the path
   ------------------------------------------------------------------------- */
function initEffort() {
  const section = $('#effort');
  const svg = section && $('svg[viewBox="0 0 800 280"]', section);
  if (!svg) return;
  const path = $('path[pathLength="1"]', svg);
  manual(path);
  const plane = $('g[transform]', svg);
  const total = path.getTotalLength();
  const update = () => {
    const r = svg.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.85 - r.top) / (vh * 0.6));
    path.setAttribute('stroke-dasharray', `${p} 1`);
    const L = p * total;
    const pt = path.getPointAtLength(L);
    const pt2 = path.getPointAtLength(Math.min(total, L + 1));
    const ang = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
    plane.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
  };
  onScroll(update);
  update();
}

/* -------------------------------------------------------------------------
   Who it's for: Fit Scorecard quiz + blueprint bars
   ------------------------------------------------------------------------- */
/* Fit Scorecard. Points per answer add up to a score out of 100
   (question 1, the sector, is asked for context and scores 0). */
const o = (es, en, p) => ({ es, en, p });
const QUIZ = [
  { group: 0, q: { es: '¿En qué sector está tu negocio?', en: 'Which sector is your business in?' }, a: [
    o('Inmobiliario', 'Real estate', 0),
    o('Salud y bienestar', 'Health & wellness', 0),
    o('Ecommerce', 'Ecommerce', 0),
    o('Marca personal e infoproductos', 'Personal brand & online courses', 0),
    o('Construcción, arquitectura y reformas', 'Construction, architecture & renovation', 0),
    o('Creativo (foto, vídeo, consultoría, growth, media buying)', 'Creative (photo, video, consulting, growth, media buying)', 0),
    o('Otro', 'Other', 0),
  ] },
  { group: 0, q: { es: '¿Cuánto tiempo llevas intentando escalar tu negocio?', en: 'How long have you been trying to scale your business?' }, a: [
    o('1-2 años', '1-2 years', 3), o('3-5 años', '3-5 years', 5), o('6-10 años', '6-10 years', 5), o('+10 años', '10+ years', 4),
  ] },
  { group: 0, revenue: true, q: { es: '¿Cuánto factura al mes tu negocio de forma recurrente?', en: 'What does your business bring in each month, recurring?' }, a: [
    o('Menos de 5K €', 'Under €5K', 0), o('5-10K €', '€5-10K', 1), o('10-20K €', '€10-20K', 4), o('20-30K €', '€20-30K', 8), o('30-50K €', '€30-50K', 10), o('+50K €', '€50K+', 10),
  ] },
  { group: 0, q: { es: '¿Cuántas personas hay en tu equipo (sin contarte)?', en: 'How many people are on your team (not counting you)?' }, a: [
    o('Solo yo', 'Just me', 0), o('1-2', '1-2', 3), o('3-10', '3-10', 5), o('+10', '10+', 3),
  ] },
  { group: 0, q: { es: '¿Tu oferta principal tiene tracción real?', en: 'Does your main offer have real traction?' }, a: [
    o('Sí, con clientes que pagan y casos de éxito', 'Yes, paying clients and case studies', 5), o('Sí, pero con pocos resultados', 'Yes, but few results', 2), o('Todavía no', 'Not yet', 0),
  ] },
  { group: 0, q: { es: '¿Cómo te llegan hoy la mayoría de clientes?', en: 'How do most clients reach you today?' }, a: [
    o('Recomendaciones y boca a boca, sin sistema', 'Referrals and word of mouth, no system', 5),
    o('Mezcla de contenido, anuncios y llamadas', 'Mix of content, ads and calls', 4),
    o('Ya tengo un sistema que funciona', 'I already have a working system', 2),
    o('Rara vez entran clientes nuevos', 'New clients rarely come in', 1),
  ] },
  { group: 0, q: { es: '¿Cuántas decisiones del negocio pasan por ti?', en: 'How many business decisions go through you?' }, a: [
    o('Casi todas', 'Almost all', 5), o('La mayoría', 'Most', 4), o('Pocas, el equipo decide', 'Few, the team decides', 1),
  ] },

  { group: 1, q: { es: '¿Hacia qué estás construyendo?', en: 'What are you building towards?' }, a: [
    o('Una marca de referencia en mi mercado', 'A reference brand in my market', 5), o('Un negocio estable y cómodo', 'A steady, comfortable business', 2), o('Aún no lo sé', "I'm not sure yet", 0),
  ] },
  { group: 1, q: { es: '¿Qué quieres lograr en los próximos 12 meses?', en: 'What do you want in the next 12 months?' }, a: [
    o('Que el negocio funcione sin depender de mí', 'A business that runs without me', 5), o('Facturar más con el equipo que tengo', 'More revenue with my current team', 4), o('Más clientes rápido', 'More clients, fast', 2),
  ] },
  { group: 1, q: { es: '¿Cómo quieres crecer?', en: 'How do you want to grow?' }, a: [
    o('Equipo ajustado y buenos márgenes', 'Lean team, fat margins', 5), o('Equipo más grande, más producción', 'Bigger team, more output', 3), o('Lo que haga falta', 'Whatever it takes', 1),
  ] },
  { group: 1, q: { es: '¿Qué debería financiar tu negocio?', en: 'What should the business fund?' }, a: [
    o('Libertad de tiempo y una vida grande', 'Time freedom and a big life', 5), o('Estabilidad', 'Stability', 3), o('No lo he pensado', "I haven't thought about it", 1),
  ] },
  { group: 1, q: { es: '¿Dónde quieres posicionarte en tu sector?', en: 'Where do you want to stand in your sector?' }, a: [
    o('Como LA referencia', 'THE reference', 5), o('Como un nombre respetado', 'A respected name', 3), o('Me da igual', "I don't mind", 0),
  ] },
  { group: 1, q: { es: '¿Qué te importa más?', en: 'What matters more to you?' }, a: [
    o('Un sistema que se acumula y crece', 'A system that compounds', 5), o('El próximo lanzamiento', 'The next launch', 2), o('Resultados rápidos', 'Quick wins', 0),
  ] },

  { group: 2, q: { es: 'En los últimos 12 meses, ¿cómo has invertido en consultoría, formación o equipo?', en: 'In the last 12 months, how have you invested in consulting, training or team?' }, a: [
    o('Con frecuencia y aplicando lo aprendido', 'Often, and I applied it', 5), o('Alguna vez', 'Occasionally', 3), o('Casi nunca', 'Rarely', 0),
  ] },
  { group: 2, q: { es: 'Cuando aprendes algo nuevo…', en: 'When you learn something new…' }, a: [
    o('Lo aplico en menos de 48 h', 'I apply it within 48 hours', 5), o('Lo hago más adelante', 'I get to it eventually', 2), o('Espero el momento perfecto', 'I wait for the perfect moment', 0),
  ] },
  { group: 2, q: { es: 'Si una experiencia anterior no funcionó…', en: 'When a previous experience did not work out…' }, a: [
    o('Asumí mi parte (el orden, el brief, la falta de sistema)', 'I owned my part (the order, the brief, the lack of system)', 5), o('Fue un poco de ambos', 'A bit of both', 3), o('El problema fue el proveedor', 'The provider was the problem', 0),
  ] },
  { group: 2, q: { es: '¿Puedes mantener la paciencia en una construcción por fases de varios meses?', en: 'Can you stay patient through a multi-month phased build?' }, a: [
    o('Sí, pienso a largo plazo', 'Yes, I think long term', 5), o('Probablemente', 'Probably', 3), o('Necesito resultados en semanas', 'I need results in weeks', 0),
  ] },
  { group: 2, q: { es: '¿Necesitas una garantía para comprometerte?', en: 'Do you need a guarantee to commit?' }, a: [
    o('No, apuesto por mí', 'No, I bet on myself', 5), o('Ayudaría', 'It would help', 2), o('Sí', 'Yes', 0),
  ] },
  { group: 2, q: { es: 'Cuando el plan dice una cosa y tu instinto otra…', en: 'When the plan says one thing and your gut another…' }, a: [
    o('Sigo los datos y el plan', 'I follow the data and the plan', 5), o('Mezclo ambos', 'I mix both', 3), o('Hago lo mío', 'I do my own thing', 1),
  ] },
  { group: 2, q: { es: '¿Puedes proteger tiempo cada semana y empezar este mes?', en: 'Can you protect weekly time and start this month?' }, a: [
    o('Sí, mi agenda está bajo control', 'Yes, my calendar is under control', 5), o('En 1-3 meses', 'In 1-3 months', 3), o('Ahora mismo no', 'Not right now', 0),
  ] },
];
const QUIZ_GROUPS = [
  ['01 / 03', { es: 'Preguntas 1 a 7', en: 'Checks 1 to 7' }, { es: 'Dónde estás', en: 'Where you are' }, { es: 'Tu negocio hoy.', en: 'Your business today.' }, '--color-amber'],
  ['02 / 03', { es: 'Preguntas 8 a 13', en: 'Checks 8 to 13' }, { es: 'Lo que quieres', en: 'What you want' }, { es: 'Hacia dónde vas.', en: 'Where you are headed.' }, '--color-aqua'],
  ['03 / 03', { es: 'Preguntas 14 a 20', en: 'Checks 14 to 20' }, { es: 'Cómo funcionas', en: "How you're wired" }, { es: 'Cómo operas.', en: 'How you operate.' }, '--color-green'],
];

/* Next-step links for each result. Leave a link empty and its button points
   to Radha's Instagram instead. */
const IG_URL = 'https://www.instagram.com/radhaplaton__/';
const FIT_LINKS = {
  session: '', // Reserva una sesión
  diagnostic: '', // Diagnóstico del Fundador Atrapado
  community: '', // Comunidad
  foundersKit: '', // Founders Kit
};

const FIT_RESULTS = {
  perfect: {
    col: '--color-green',
    title: { es: 'Miembro perfecto', en: 'Perfect member' },
    text: { es: 'Encajas con el perfil de las marcas con las que mejor trabajo. Hablemos.', en: "You match the profile of the brands I work best with. Let's talk." },
    buttons: [
      { href: IG_URL, label: { es: 'Envía “LISTO” a Radha', en: 'Send “READY” to Radha' } },
      { link: 'session', label: { es: 'O reserva una sesión', en: 'Or book a session' } },
    ],
  },
  close: {
    col: '--color-amber',
    title: { es: 'Casi: te falta un paso', en: 'Almost: one step to go' },
    text: { es: 'Tienes base y ganas. Antes de acompañarte te recomiendo ordenar un punto.', en: 'You have the base and the drive. One thing first.' },
    buttons: [
      { link: 'diagnostic', label: { es: 'Diagnóstico del Fundador Atrapado', en: 'The Trapped Founder Diagnostic' } },
      { link: 'community', label: { es: 'Únete a la comunidad', en: 'Join the community' } },
    ],
  },
  notyet: {
    col: '--color-infra',
    title: { es: 'Aún no es el momento', en: 'Not the right time yet' },
    text: { es: 'Ahora mismo mi acompañamiento no es lo que más te sirve. Esto sí.', en: "Right now my program isn't the best fit. This is." },
    buttons: [
      { link: 'community', label: { es: 'Únete a la comunidad', en: 'Join the community' } },
      { link: 'foundersKit', label: { es: 'Founders Kit', en: 'Founders Kit' } },
    ],
  },
};

/** Score out of 100 and which result applies. */
function fitResult(answers) {
  const pts = QUIZ.map((q, i) => q.a[answers[i]].p);
  const score = pts.reduce((s, p) => s + p, 0);
  const revIdx = answers[QUIZ.findIndex((q) => q.revenue)]; // 0 <5K · 1 5-10K · 2 10-20K · 3+ 20K+
  const zerosB3 = QUIZ.filter((q, i) => q.group === 2 && pts[i] === 0).length;
  let key;
  if (score < 60 || revIdx <= 1) key = 'notyet';
  else if (score >= 80 && revIdx >= 3 && zerosB3 < 2) key = 'perfect';
  else key = 'close';
  return { score, key };
}

function initQuiz() {
  const section = $('#filter');
  const card = section && $('.theme-void', section);
  if (!card) return;
  manual(card);
  const segs = $$('.mt-8.flex.gap-\\[3px\\] > span > span', card);
  const counter = $('p.meta.mt-3', card);
  const host = counter.nextElementSibling; // .mt-2.max-w-3xl
  const answers = [];
  let view = 0; // question index, or 'result'
  segs.forEach((s) => (s.style.transition = `transform 500ms ${EASE}`));

  const header = host.firstElementChild; // group header block
  const iconCanvas = $('canvas', header);
  const qHost = document.createElement('div');
  host.innerHTML = '';
  host.appendChild(header);
  host.appendChild(qHost);

  const setCounter = () => {
    const n = answers.filter((x) => x !== undefined).length;
    counter.textContent = t({ es: `${n} de ${QUIZ.length} respondidas`, en: `${n} of ${QUIZ.length} answered` });
  };

  const setGroup = (g) => {
    const [n, checks, title, sub, col] = QUIZ_GROUPS[g];
    const metas = $$('.meta', header);
    metas[0].textContent = n;
    const chip = $('.chip', header);
    chip.innerHTML = `<span class="dot" style="background:var(${col})"></span>${t(checks)}`;
    $('p.font-display', header).textContent = t(title);
    $('p.text-muted', header).textContent = t(sub);
    if (iconCanvas) {
      const m = motifs.find((x) => x.canvas === iconCanvas);
      if (m) m.color = css(col);
    }
  };

  const dotFor = (item, k) => {
    const max = Math.max(...item.a.map((x) => x.p));
    const p = item.a[k].p;
    if (max === 0) return 'var(--color-soft)';
    return p === max ? 'var(--color-green)' : p > 0 ? 'var(--color-amber)' : 'var(--color-infra)';
  };

  const renderQuestion = (i) => {
    view = i;
    const item = QUIZ[i];
    setGroup(item.group);
    setCounter();
    const wrap = document.createElement('div');
    wrap.className = 'border-b border-line py-6';
    wrap.style.opacity = '0';
    wrap.style.transform = 'translateY(10px)';
    wrap.style.transition = `opacity 450ms ${EASE}, transform 450ms ${EASE}`;
    wrap.innerHTML = `<div class="flex items-baseline gap-3"><span class="meta inline-flex shrink-0 items-center gap-1.5"><span class="dot transition-colors duration-300" style="background:var(--color-line-strong)"></span>${String(i + 1).padStart(2, '0')}/${QUIZ.length}</span><h4 id="fitq-${i + 1}" class="font-display text-lg font-medium text-ink">${t(item.q)}</h4></div><div role="group" aria-labelledby="fitq-${i + 1}" class="mt-4 grid gap-2.5">${item.a
      .map(
        (a, k) => `<button type="button" data-k="${k}" aria-pressed="false" class="group flex w-full items-start gap-3.5 rounded-lg border px-4 py-3.5 text-left text-sm leading-relaxed transition-[border-color,background,opacity] duration-200 border-line-strong text-muted hover:border-ink hover:text-ink"><span class="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors duration-200 border-line-strong group-hover:border-ink" aria-hidden="true"></span><span><strong class="font-semibold text-ink">${t(a)}</strong></span></button>`
      )
      .join('')}</div>${i > 0 ? `<button type="button" class="meta mt-5 transition-colors hover:text-ink" data-back>← ${t({ es: 'Anterior', en: 'Back' })}</button>` : ''}`;
    qHost.innerHTML = '';
    qHost.appendChild(wrap);
    requestAnimationFrame(() => {
      wrap.style.opacity = '1';
      wrap.style.transform = 'none';
    });
    let locked = false;
    $$('button[data-k]', wrap).forEach((b) =>
      b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const k = +b.dataset.k;
        answers[i] = k;
        $$('button[data-k]', wrap).forEach((o) => {
          const on = o === b;
          o.setAttribute('aria-pressed', String(on));
          o.style.borderColor = on ? 'var(--color-ink)' : '';
          o.style.background = on ? 'var(--color-wash)' : '';
          o.style.opacity = on ? '1' : '0.5';
          o.firstElementChild.innerHTML = on ? '<svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>' : '';
          o.firstElementChild.style.background = on ? 'var(--color-ink)' : '';
          o.firstElementChild.style.color = on ? 'var(--color-paper)' : '';
        });
        $('.dot', wrap).style.background = dotFor(item, k);
        segs[i] && (segs[i].style.transform = 'scaleX(1)');
        setCounter();
        setTimeout(() => (i < QUIZ.length - 1 ? renderQuestion(i + 1) : renderResult()), 450);
      })
    );
    $('[data-back]', wrap)?.addEventListener('click', () => {
      answers[i - 1] = undefined;
      segs[i - 1] && (segs[i - 1].style.transform = 'scaleX(0)');
      renderQuestion(i - 1);
    });
  };

  const renderResult = () => {
    view = 'result';
    setCounter();
    const { score, key } = fitResult(answers);
    const R = FIT_RESULTS[key];
    const btns = R.buttons
      .map((b, n) => {
        const href = b.href || FIT_LINKS[b.link] || IG_URL;
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="btn ${n === 0 ? 'btn-primary' : 'btn-ghost'}">${t(b.label)}</a>`;
      })
      .join('');
    qHost.innerHTML = `<div class="py-8" data-fit-result="${key}"><span class="chip chip-mono"><span class="dot" style="background:var(${R.col})"></span>${t({ es: 'Tu resultado', en: 'Your result' })} · ${score}/100</span><p class="mt-5 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">${t(R.title)}</p><p class="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">${t(R.text)}</p><div class="mt-7 flex flex-wrap gap-3">${btns}</div><button type="button" class="meta mt-6 transition-colors hover:text-ink" data-restart>↺ ${t({ es: 'Empezar de nuevo', en: 'Start again' })}</button></div>`;
    $('[data-restart]', qHost).addEventListener('click', () => {
      answers.length = 0;
      segs.forEach((s) => (s.style.transform = 'scaleX(0)'));
      renderQuestion(0);
    });
  };

  onLang(() => (view === 'result' ? renderResult() : renderQuestion(view)));

  // reveal the card itself
  const wrapper = card.parentElement;
  if (wrapper && /opacity:0/.test(wrapper.getAttribute('style') || '')) onceInView(wrapper, () => reveal(wrapper));
  renderQuestion(0);

  // Blueprint: each attribute lights its bar segment as it appears
  const bars = $$('[style*="opacity:0.2;transform:scaleX(0)"]', section);
  const items = $$('li[style*="--pm:"]', section);
  bars.forEach((b) => (b.style.transition = `transform 700ms ${EASE}, opacity 500ms ease`));
  const barRow = bars[0]?.parentElement;
  if (barRow) {
    manual(barRow);
    onceInView(barRow, () => bars.forEach((b, i) => setTimeout(() => (b.style.transform = 'none'), i * 30)));
  }
  items.forEach((li, i) =>
    li.addEventListener('revealed', () => {
      if (bars[i]) bars[i].style.opacity = '1';
    })
  );
}

/* -------------------------------------------------------------------------
   Join: steps timeline + pricing toggle
   ------------------------------------------------------------------------- */
function initJoin() {
  const section = $('#join');
  if (!section) return;
  // Step rail dots
  const railDots = $$('span[style*="left:"][style*="scale(0.7)"]', section);
  const stepColors = ['--color-amber', '--color-yellow', '--color-aqua', '--color-green'];
  if (railDots.length) {
    railDots.forEach((d) => (d.style.transition = `transform 400ms ${EASE}, background-color 400ms`));
    onceInView(railDots[0].parentElement, () =>
      railDots.forEach((d, i) =>
        setTimeout(() => {
          d.style.backgroundColor = `var(${stepColors[i]})`;
          d.style.transform = 'scale(1)';
        }, 250 + i * 260)
      )
    );
  }

  // Pricing toggle
  const group = $('[role="radiogroup"]', section);
  if (!group) return;
  const [monthly, annual] = $$('button', group);
  const price = $('.h-stat', section);
  const note = price.nextElementSibling;
  const payLink = $('[data-pay-link]', section);
  const PLANS = {
    monthly: {
      amount: { es: '1.667', en: '1,667' },
      per: { es: '/ mes', en: '/ month' },
      note: { es: '1.667€ para empezar, después 11 pagos mensuales de 1.667€.', en: '€1,667 to start, then 11 monthly payments of €1,667.' },
    },
    annual: {
      amount: { es: '17.000', en: '17,000' },
      per: { es: '/ año', en: '/ year' },
      note: { es: '17.000€ en un único pago por los 12 meses. Ahorras 3.000€.', en: '€17,000 in a single payment for all 12 months. You save €3,000.' },
    },
  };
  let cur = 'monthly';
  const fillPlan = () => {
    const p = PLANS[cur];
    $('[data-amount]', price).textContent = t(p.amount);
    $('[data-per]', price).textContent = t(p.per);
    note.textContent = t(p.note);
  };
  const set = (plan) => {
    const isA = plan === 'annual';
    monthly.setAttribute('aria-checked', String(!isA));
    annual.setAttribute('aria-checked', String(isA));
    monthly.className = `rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${!isA ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`;
    annual.className = `rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${isA ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`;
    cur = plan;
    price.style.transition = 'opacity 200ms';
    price.style.opacity = '0';
    setTimeout(() => {
      fillPlan();
      price.style.opacity = '1';
    }, 180);
  };
  onLang(fillPlan);
  fillPlan();
  monthly.addEventListener('click', () => set('monthly'));
  annual.addEventListener('click', () => set('annual'));
  payLink?.addEventListener('click', () => set('annual'));
}

/* -------------------------------------------------------------------------
   FAQ accordion
   ------------------------------------------------------------------------- */
function initFAQ() {
  const items = $$('[data-faq] .faq-item');
  const set = (item, open) => {
    item.classList.toggle('open', open);
    const btn = $('button', item);
    btn.setAttribute('aria-expanded', String(open));
    $('.faq-plus', item).style.transform = open ? 'scaleY(0)' : 'none';
    const q = $('.faq-q', item);
    q.classList.toggle('text-ink', open);
    q.classList.toggle('text-muted', !open);
  };
  items.forEach((item, i) => {
    set(item, i === 0);
    $('button', item).addEventListener('click', () => {
      const open = !item.classList.contains('open');
      items.forEach((o) => set(o, o === item ? open : false));
    });
  });
}

/* -------------------------------------------------------------------------
   Cookie banner
   ------------------------------------------------------------------------- */
function initCookies() {
  const banner = $('[aria-label="Cookie notice"]');
  if (!banner) return;
  manual(banner);
  const KEY = 'brava-cookie-consent';
  banner.style.transition = `opacity 500ms ${EASE}, transform 500ms ${EASE}`;
  const show = () => {
    banner.style.display = '';
    requestAnimationFrame(() => {
      banner.style.opacity = '1';
      banner.style.transform = 'none';
    });
  };
  const hide = (value) => {
    if (value) localStorage.setItem(KEY, value);
    banner.style.opacity = '0';
    banner.style.transform = 'translateY(8px)';
    setTimeout(() => (banner.style.display = 'none'), 500);
  };
  if (localStorage.getItem(KEY)) banner.style.display = 'none';
  else setTimeout(show, 1200);
  const [manage, reject, accept] = $$('button', banner);
  accept.addEventListener('click', () => hide('accepted'));
  reject.addEventListener('click', () => hide('rejected'));
  manage.addEventListener('click', () => hide('essential'));
  const footerBtn = $$('footer button').find((b) => /cookies/i.test(b.textContent));
  footerBtn?.addEventListener('click', () => {
    localStorage.removeItem(KEY);
    show();
  });
}

/* -------------------------------------------------------------------------
   Footer: dotted BRAVA wordmark that reacts to the pointer
   ------------------------------------------------------------------------- */
function initDotLogo() {
  const svg = $('[data-dot-logo]');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 220, H = 140, step = 3.2;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const c = off.getContext('2d');
  c.fillStyle = '#000';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let size = 80;
  c.font = `900 ${size}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`;
  const tw = c.measureText('BRAVA').width;
  size = Math.floor(size * (W * 0.94) / tw);
  c.font = `900 ${size}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`;
  c.fillText('BRAVA', W / 2, H / 2 + 4);
  const data = c.getImageData(0, 0, W, H).data;
  const dots = [];
  for (let y = step / 2; y < H; y += step)
    for (let x = step / 2; x < W; x += step) {
      const a = data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
      if (a > 128) {
        const el = document.createElementNS(NS, 'circle');
        el.setAttribute('cx', x.toFixed(2));
        el.setAttribute('cy', y.toFixed(2));
        el.setAttribute('r', '1.1');
        svg.appendChild(el);
        dots.push({ el, x, y, r: 1.1 });
      }
    }
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * W;
    const my = ((e.clientY - r.top) / r.height) * H;
    dots.forEach((d) => {
      const dist = Math.hypot(d.x - mx, d.y - my);
      const target = 1.1 + Math.max(0, 1 - dist / 22) * 0.7;
      if (Math.abs(target - d.r) > 0.02) {
        d.r = target;
        d.el.setAttribute('r', target.toFixed(2));
      }
    });
  });
  svg.addEventListener('pointerleave', () => dots.forEach((d) => d.r !== 1.1 && (d.r = 1.1, d.el.setAttribute('r', '1.1'))));
}

/* -------------------------------------------------------------------------
   Boot
   ------------------------------------------------------------------------- */
/* -------------------------------------------------------------------------
   Proyectos: draggable sphere of project images + lightbox
   ------------------------------------------------------------------------- */
function initSphere() {
  const sphere = $('[data-sphere]');
  if (!sphere) return;
  manual(sphere);
  const nodes = $$('.node', sphere);
  const N = nodes.length;
  // Even spread over the sphere (Fibonacci lattice)
  const pts = nodes.map((_, i) => {
    const y = 1 - ((i + 0.5) * 2) / N;
    const r = Math.sqrt(1 - y * y);
    const th = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(th) * r, y, Math.sin(th) * r];
  });

  let size = 520, R = 208;
  let rotY = 0, rotX = -0.32, vY = 0, vX = 0;
  let dragging = false, moved = 0, lastX = 0, lastY = 0, visible = false;
  const auto = reduceMotion ? 0 : 0.0032;

  const layout = () => {
    size = Math.min(520, sphere.parentElement.clientWidth);
    R = size * 0.4;
    sphere.style.width = sphere.style.height = `${size}px`;
    const ns = size * 0.16;
    nodes.forEach((n) => (n.style.width = n.style.height = `${ns}px`));
  };

  const render = () => {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    const c = size / 2;
    pts.forEach(([x, y, z], i) => {
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx; // +1 = facing the viewer
      const s = 0.88 + 0.32 * z2;
      const o = clamp((s - 0.695) / 0.3, 0, 1);
      const n = nodes[i];
      n.style.transform = `translate(-50%, -50%) translate(${(c + x1 * R).toFixed(2)}px, ${(c + y2 * R).toFixed(2)}px) scale(${s.toFixed(3)})`;
      n.style.zIndex = String(Math.round(1000 + z2 * 200));
      n.style.opacity = o.toFixed(2);
      n.style.pointerEvents = o > 0.2 ? 'auto' : 'none';
      n.tabIndex = o > 0.6 ? 0 : -1;
    });
  };

  const loop = () => {
    if (visible || dragging) {
      if (!dragging) {
        rotY += auto + vY;
        rotX += vX;
        vY *= 0.95;
        vX *= 0.92;
      }
      rotX = clamp(rotX, -1.1, 1.1);
      render();
    }
    requestAnimationFrame(loop);
  };

  sphere.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    sphere.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    vY = dx * 0.006;
    vX = -dy * 0.004;
    rotY += vY;
    rotX += vX;
  });
  const end = () => {
    dragging = false;
    sphere.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);

  // Lightbox
  const box = document.createElement('div');
  box.className = 'sphere-lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', t({ es: 'Proyecto ampliado', en: 'Project details' }));
  box.innerHTML =
    '<figure class="lb-card"><img alt=""><figcaption data-lenis-prevent><p class="lb-title"></p><div class="lb-text"></div></figcaption></figure>' +
    '<button type="button" class="sphere-lightbox-close" aria-label="×">×</button>';
  document.body.appendChild(box);
  const bigImg = $('img', box);
  const lbTitle = $('.lb-title', box);
  const lbText = $('.lb-text', box);
  let info = {};
  try {
    info = JSON.parse($('#proyectos-info')?.textContent || '{}');
  } catch {}
  let opener = null;
  let current = null;
  const fill = () => {
    if (!current) return;
    const { d, img } = current;
    const en = getLang() === 'en';
    lbTitle.textContent = (en ? d.title_en : d.titulo) || img.alt;
    const html = (en ? d.en : d.es) || '';
    lbText.innerHTML = html;
    lbText.hidden = !html;
    $('figcaption', box).scrollTop = 0;
    $('.sphere-lightbox-close', box).setAttribute('aria-label', t({ es: 'Cerrar', en: 'Close' }));
  };
  onLang(fill);
  const close = () => {
    box.classList.remove('open');
    lenis?.start();
    opener?.focus({ preventScroll: true });
  };
  box.addEventListener('click', (e) => {
    if (!e.target.closest('figure') || e.target.closest('.sphere-lightbox-close')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.classList.contains('open')) close();
  });
  nodes.forEach((n) =>
    n.addEventListener('click', () => {
      if (moved > 6) return; // it was a drag, not a tap
      const img = $('img', n);
      bigImg.src = img.src;
      bigImg.alt = img.alt;
      const d = info[img.getAttribute('src').split('/').pop()] || {};
      current = { d, img };
      fill();
      opener = n;
      box.classList.add('open');
      lenis?.stop();
      $('.sphere-lightbox-close', box).focus({ preventScroll: true });
    })
  );

  layout();
  render();
  window.addEventListener('resize', () => {
    layout();
    render();
  });
  watchInView(sphere, (v) => (visible = v));
  requestAnimationFrame(loop);
}

function boot() {
  initLang();
  initScroll();
  initHeader();
  // Section scripts mark what they control before the generic reveals run
  initVenn();
  initPhases();
  initScanner();
  initSphere();
  initProtocol();
  initConsulting();
  initCadence();
  initEffort();
  initMotifs();
  initQuiz();
  initCookies();
  initReveals();
  initHero();
  initVSL();
  initCounters();
  initDotField();
  initMarquees();
  initGlobe();
  initFlywheel();
  initAudit();
  initLevels();
  initChat();
  initJoin();
  initFAQ();
  initDotLogo();
  scrollSubs.forEach((fn) => fn(window.scrollY));
}

if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
else window.addEventListener('DOMContentLoaded', boot);
