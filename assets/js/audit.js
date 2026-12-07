/* BRAVA Brand Audit: landing reveals, example gauge, dot logo and the 34-question audit flow. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const IG = 'https://www.instagram.com/radhaplaton__/';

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
    [3, 3, 2, 3, 2, 0],
    [3, 2, 3, 0, 2, 2],
    [3, 3, 2, 3, 2, 2],
    [3, 2, 2, 3, 2, 2],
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
  { key: 'Fascinate', col: '--color-amber', sub: 'Attention and positioning: do the right people notice you and remember you?' },
  { key: 'Educate', col: '--color-yellow', sub: 'Authority and nurture: does your content build trust before the sale?' },
  { key: 'Invite', col: '--color-green', sub: 'Offer and conversion: is it easy and obvious to buy from you?' },
  { key: 'Transform', col: '--color-violet', sub: 'Results and proof: do your clients become your best marketing?' },
];

/* [pillar, question, [best → worst answers], what to fix first] */
const QUESTIONS = [
  [0, 'How many followers do you have on your main platform?', ['50.000+', '10.000 to 50.000', '2.000 to 10.000', 'Under 2.000'], 'Grow your audience on one main platform before spreading to others.'],
  [0, 'What was your average reach per post last month, as a share of followers?', ['Over 30%', '15% to 30%', '5% to 15%', "Under 5%, or I don't know"], 'Raise reach per post: stronger hooks and formats built for sharing.'],
  [0, 'Could a stranger say in one sentence what you are known for?', ['Yes, my positioning is unmistakable', 'Mostly', 'It depends who you ask', 'No'], 'Sharpen your positioning into one sentence your market repeats.'],
  [0, 'How many posts did you publish last month?', ['20+', '12 to 20', '4 to 11', 'Fewer than 4'], 'Commit to a publishing rhythm you can hold for 90 days.'],
  [0, 'Do you have a recognisable visual identity (logo, palette, type)?', ['Yes, used consistently everywhere', 'Yes, but used inconsistently', 'Partly', 'No'], 'Build one visual identity and apply it to every touchpoint.'],
  [0, 'Do you have a point of view your market associates with you?', ['Yes, people quote it back to me', 'I have one but rarely say it', "I'm still finding it", 'No'], 'Define the point of view only you can defend, and repeat it.'],
  [0, 'How many new followers did you gain last month?', ['1.000+', '300 to 1.000', '50 to 300', 'Under 50'], 'Add a weekly piece of content designed purely for discovery.'],
  [0, 'Do you publish short-form video?', ['Weekly or more, with a clear format', 'Occasionally', 'Rarely', 'Never'], 'Start a recurring short-form video format with a recognisable shape.'],
  [0, 'How many inbound DMs from potential clients do you get per week?', ['20+', '5 to 20', '1 to 4', 'None'], 'Give people a reason to DM you: a keyword, a resource, a question.'],

  [1, 'Do you have a named signature method or framework?', ['Yes, named and taught in my content', 'Yes, but I rarely talk about it', 'It exists in my head', 'No'], 'Name your method and make it the backbone of your content.'],
  [1, 'How big is your email list?', ['10.000+', '2.000 to 10.000', '500 to 2.000', 'Under 500, or no list'], 'Start moving followers you rent onto a list you own.'],
  [1, 'How often do you email your list?', ['Weekly or more', 'Every two weeks', 'Monthly', 'Rarely or never'], 'Email your list every week: it is where trust compounds.'],
  [1, 'Do you publish long-form content (YouTube, podcast, blog)?', ['Weekly', 'Monthly', 'Occasionally', 'No'], 'Add one long-form channel where buyers can binge your thinking.'],
  [1, 'Do you have a lead magnet?', ['Yes, and it converts well', 'Yes, but it under-performs', 'Yes, but it is outdated', 'No'], 'Build a lead magnet that solves one painful problem fast.'],
  [1, 'Does your content walk people through your method in order?', ['Yes, there is a clear nurture path', 'Partly', 'Not really', 'No'], 'Map your content into a sequence that takes a stranger to a buyer.'],
  [1, 'Do you appear on other people’s platforms (press, podcasts, collabs)?', ['Monthly', 'A few times a year', 'Once or twice ever', 'Never'], 'Borrow audiences: pitch one podcast or collab every month.'],
  [1, 'How much of your content answers your buyers’ real objections?', ['Most of it', 'Some of it', 'A little', 'None'], 'Turn every sales objection you hear into a piece of content.'],

  [2, 'Is your main offer clearly packaged and priced?', ['Yes, one clear flagship offer', 'Yes, but I have too many offers', 'It changes per client', 'No'], 'Package one flagship offer with a clear promise and price.'],
  [2, 'What is the price of your main offer?', ['5.000€+', '2.000€ to 5.000€', '500€ to 2.000€', 'Under 500€'], 'Raise the value (and price) of your flagship offer.'],
  [2, 'How many new clients did you enrol last month?', ['10+', '4 to 9', '1 to 3', 'None'], 'Create a weekly rhythm of invitations to buy.'],
  [2, 'How do most clients buy from you?', ['They arrive pre-sold and ask to join', 'A short call, mostly closed', 'Long calls and chasing', 'It is inconsistent'], 'Let content do the selling so calls become a formality.'],
  [2, 'Do you make a clear invitation to buy in your content every week?', ['Yes, every week', 'Every few weeks', 'Only when launching', 'Almost never'], 'Add a clear, low-pressure invitation to your weekly content.'],
  [2, 'What share of sales conversations turn into clients?', ['40%+', '25% to 40%', '10% to 25%', "Under 10%, or I don't know"], 'Qualify better before conversations and track your close rate.'],
  [2, 'What is your average monthly revenue?', ['50.000€+', '15.000€ to 50.000€', '5.000€ to 15.000€', 'Under 5.000€'], 'Fix the offer and the invitation before you push for more reach.'],
  [2, 'Is there an automated path from content to sale (DM automation, funnel)?', ['Yes, and it sells on its own', 'Yes, but it leaks', 'Partly manual', 'No'], 'Build one automated path from a post to a purchase.'],
  [2, 'How predictable is your monthly revenue?', ['Very: I know next month already', 'Fairly predictable', 'It swings a lot', 'Feast or famine'], 'Add recurring revenue or an evergreen funnel to smooth the swings.'],

  [3, 'How many documented case studies do you have?', ['10+', '4 to 9', '1 to 3', 'None'], 'Document three case studies with numbers, before and after.'],
  [3, 'How many video testimonials do you have?', ['5+', '2 to 4', '1', 'None'], 'Record two video testimonials this month.'],
  [3, 'What share of clients get the result you promise?', ['80%+', '50% to 80%', 'Under 50%', "I don't track it"], 'Track client results: your delivery is your best marketing.'],
  [3, 'What share of new clients come from referrals?', ['30%+', '10% to 30%', 'Under 10%', 'None'], 'Design a referral moment into your client journey.'],
  [3, 'Do clients renew, upgrade or buy again?', ['Most do', 'Some do', 'Rarely', 'There is nothing to buy next'], 'Create the next step for clients who finish your main offer.'],
  [3, 'Is there a community your clients stay part of?', ['Yes, active and branded', 'Yes, but quiet', 'An informal group chat', 'No'], 'Give clients a place to belong after they buy.'],
  [3, 'Do you share client wins publicly every week?', ['Yes, every week', 'Every month or so', 'Rarely', 'Never'], 'Share one client win every week.'],
  [3, 'How does a new client’s onboarding feel?', ['Designed and branded, with a quick win', 'Structured but plain', 'Improvised', 'There is no onboarding'], 'Design an onboarding that delivers a quick win in week one.'],
];

const PHASES = [
  { min: 80, name: 'Iconic', phase: 'Compounding phase', text: 'Your brand is working for you. The job now is to protect it and let it compound.' },
  { min: 60, name: 'Leveraged', phase: 'Spinning phase', text: 'The flywheel is turning. Close the gaps below and it starts to compound.' },
  { min: 40, name: 'Building', phase: 'Loaded phase', text: 'The pieces are there, but they are not connected yet. Fix the gaps below first.' },
  { min: 0, name: 'Foundational', phase: 'Launch phase', text: 'You are at the start. Good: the right foundations now save you years later.' },
];

const pad = (n) => String(n).padStart(2, '0');
const check = '<svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>';

function initAudit() {
  const flow = $('[data-audit-flow]');
  if (!flow) return;
  const stage = $('[data-audit-stage]', flow);
  const count = $('[data-audit-count]', flow);
  const bar = $('[data-audit-progress]', flow);
  const answers = new Array(QUESTIONS.length);
  let lastFocus = null;

  const setProgress = (i) => {
    const done = answers.filter((x) => x !== undefined).length;
    bar.style.transform = `scaleX(${done / QUESTIONS.length})`;
    count.textContent = i === null ? 'Your report' : `${pad(i + 1)} / ${QUESTIONS.length}`;
  };

  const swap = (html, after) => {
    stage.style.transition = 'none';
    stage.style.opacity = '0';
    stage.style.transform = 'translateY(10px)';
    stage.innerHTML = html;
    flow.scrollTop = 0;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        stage.style.transition = `opacity 450ms ${EASE}, transform 450ms ${EASE}`;
        stage.style.opacity = '1';
        stage.style.transform = 'none';
      })
    );
    after && after();
  };

  const renderQuestion = (i) => {
    const [p, q, opts] = QUESTIONS[i];
    const P = PILLARS[p];
    const newPillar = i === 0 || QUESTIONS[i - 1][0] !== p;
    setProgress(i);
    swap(
      `<div class="flex items-center justify-between gap-3"><span class="chip"><span class="dot !h-2 !w-2" style="background:var(${P.col})"></span>${pad(p + 1)} / 04 · ${P.key}</span>${i > 0 ? '<button type="button" class="meta transition-colors hover:text-ink" data-back>← Back</button>' : ''}</div>
      ${newPillar ? `<p class="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted">${P.sub}</p>` : ''}
      <h2 id="aq" class="mt-7 font-display text-2xl font-medium leading-tight tracking-tight text-ink sm:text-3xl">${q}</h2>
      <div role="group" aria-labelledby="aq" class="mt-7 grid gap-2.5">${opts
        .map(
          (a, k) =>
            `<button type="button" data-k="${k}" aria-pressed="${answers[i] === 3 - k}" class="audit-opt group flex w-full items-start gap-3.5 rounded-lg border border-line-strong px-4 py-4 text-left text-[15px] leading-relaxed text-muted transition-[border-color,background,opacity] duration-200 hover:border-ink hover:text-ink"><span class="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-line-strong transition-colors duration-200 group-hover:border-ink" aria-hidden="true"></span><span><strong class="font-semibold text-ink">${a}</strong></span></button>`
        )
        .join('')}</div>`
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
        answers[i] = 3 - +b.dataset.k; // score 3 (best) … 0
        btns.forEach((o) => {
          mark(o, o === b);
          o.style.opacity = o === b ? '1' : '0.5';
        });
        setProgress(i);
        setTimeout(() => (i < QUESTIONS.length - 1 ? renderQuestion(i + 1) : renderResult()), 380);
      })
    );
    $('[data-back]', stage)?.addEventListener('click', () => renderQuestion(i - 1));
    (btns.find((b) => b.getAttribute('aria-pressed') === 'true') || btns[0]).focus({ preventScroll: true });
  };

  const renderResult = () => {
    setProgress(null);
    const per = PILLARS.map((_, p) => {
      const idx = QUESTIONS.map((q, i) => (q[0] === p ? i : -1)).filter((i) => i >= 0);
      const sum = idx.reduce((s, i) => s + answers[i], 0);
      return { idx, score: Math.round((sum / (idx.length * 3)) * 25) };
    });
    const total = per.reduce((s, x) => s + x.score, 0);
    const ph = PHASES.find((x) => total >= x.min);
    // three biggest gaps: lowest answers, weakest pillar first on ties
    const gaps = QUESTIONS.map((q, i) => ({ i, s: answers[i], ps: per[q[0]].score }))
      .filter((g) => g.s < 3)
      .sort((a, b) => a.s - b.s || a.ps - b.ps || a.i - b.i)
      .slice(0, 3);
    const barCol = (s) => (s >= 19 ? '--color-green' : s >= 12 ? '--color-amber' : '--color-infra');

    swap(
      `<div class="flex items-center justify-between gap-3"><span class="chip"><span class="dot !h-2 !w-2" style="background:var(--color-aqua)"></span>Your report</span><span class="chip chip-mono">BRAVA Brand Audit</span></div>
      <div class="@container mt-7 grid items-center gap-7 sm:grid-cols-[minmax(0,46%)_1fr] sm:gap-9">
        <div class="relative mx-auto aspect-square w-full max-w-[320px]"><svg viewBox="0 0 400 400" class="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" data-gauge="result"></svg><div class="absolute inset-0 grid place-items-center"><div class="flex flex-col items-center"><span class="h-stat leading-none tabular-nums" style="font-size:clamp(2.6rem,12vw,4.25rem)" data-total>0</span><span class="meta mt-1">/100</span></div></div></div>
        <div class="min-w-0"><p class="font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl">${ph.name}</p><p class="meta mt-1">${ph.phase}</p><p class="mt-4 text-[15px] leading-relaxed text-muted">${ph.text}</p>
        <ul class="mt-6 grid gap-3">${per
          .map(
            (x, p) =>
              `<li><div class="flex items-baseline justify-between gap-2"><span class="inline-flex items-center gap-1.5 text-[13px] text-muted"><span class="dot" style="background:var(${PILLARS[p].col})"></span>${PILLARS[p].key}</span><span class="meta !text-[11px]">${x.score}/25</span></div><div class="mt-1 h-1.5 overflow-hidden rounded-full bg-line-strong"><div class="h-full rounded-full" data-w="${(x.score / 25) * 100}%" style="width:0;background:var(${barCol(x.score)});transition:width 900ms ${EASE} ${300 + p * 120}ms"></div></div></li>`
          )
          .join('')}</ul></div>
      </div>
      <div class="mt-12 border-t border-line pt-8"><p class="eyebrow">Your three biggest gaps</p>
      ${
        gaps.length
          ? `<ol class="mt-5 divide-y divide-line">${gaps
              .map((g, n) => {
                const [p, q, opts, fix] = QUESTIONS[g.i];
                return `<li class="grid grid-cols-[auto_1fr] gap-4 py-5 first:pt-0"><span class="meta pt-1 tabular-nums">${pad(n + 1)}</span><div><p class="flex items-center gap-2.5 font-display text-lg font-medium leading-tight tracking-tight text-ink"><span class="dot" style="background:var(${PILLARS[p].col})"></span>${fix}</p><p class="mt-1.5 text-[14px] leading-relaxed text-muted">${PILLARS[p].key} · “${q}” You answered: ${opts[3 - g.s]}.</p></div></li>`;
              })
              .join('')}</ol>`
          : '<p class="mt-4 text-[15px] leading-relaxed text-muted">No gaps on this audit. Your next step is protecting what you have built.</p>'
      }</div>
      <div class="wash mt-10 px-5 py-5 sm:px-6"><p class="meta">Next step</p><p class="mt-2 leading-relaxed text-muted">Send me a screenshot of this report with the word <strong class="font-semibold text-ink">“LISTO”</strong> and I'll tell you where I would start.</p>
      <div class="mt-5 flex flex-wrap gap-3"><a href="${IG}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Envía “LISTO” a Radha<span aria-hidden="true">→</span></a><button type="button" class="btn btn-ghost" data-restart>Start again</button></div></div>`,
      () => {
        const quads = per.map((x) => x.idx.map((i) => answers[i]));
        drawGauge($('[data-gauge="result"]', stage), quads, { big: true });
        requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-w]', stage).forEach((b) => (b.style.width = b.dataset.w))));
        const out = $('[data-total]', stage);
        if (reduceMotion) out.textContent = total;
        else {
          const t0 = performance.now();
          const step = (now) => {
            const t = Math.min(1, (now - t0) / 1200);
            out.textContent = Math.round(total * (1 - Math.pow(1 - t, 3)));
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
        $('[data-restart]', stage).addEventListener('click', () => {
          answers.fill(undefined);
          renderQuestion(0);
        });
      }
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
    flow.classList.remove('is-open');
    document.documentElement.classList.remove('audit-open');
    lenis && lenis.start();
    setTimeout(() => (flow.hidden = true), 300);
    lastFocus && lastFocus.focus({ preventScroll: true });
  };

  $$('[data-audit-start]').forEach((b) => b.addEventListener('click', open));
  $('[data-audit-close]', flow).addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (flow.hidden) return;
    if (e.key === 'Escape') close();
    const n = +e.key;
    if (n >= 1 && n <= 4) $$('.audit-opt', stage)[n - 1]?.click();
  });
  if (location.hash === '#start') open();
}

function boot() {
  initScroll();
  initReveals();
  initExample();
  initDotLogo();
  initAudit();
}

if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
else window.addEventListener('DOMContentLoaded', boot);
