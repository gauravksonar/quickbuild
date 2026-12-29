'use strict';
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Your details: filled in from settings.js ---------- */
const S = window.SITE || {};
const waLink=t=>'https://wa.me/'+(S.whatsapp||'')+'?text='+encodeURIComponent(t);
$$('[data-s]').forEach((e) => {
  const k = e.dataset.s, v = S[k];
  if (!v) return;
  e.textContent = v;
  if (k === 'phone') e.href = 'tel:' + v.replace(/\s/g, '');
  if (k === 'email') e.href = 'mailto:' + v;
});
$$('[data-link]').forEach((e) => { const v = (S.links || {})[e.dataset.link]; if (v) e.href = v; else (e.closest('li') || e).remove(); });
$$('[data-wa]').forEach((e) => { e.href = waLink('Hello '+S.name+', I found your website.'); e.target = '_blank'; e.rel = 'noopener'; });
Object.entries(S.colours || {}).forEach(([k, v]) => v && document.documentElement.style.setProperty('--' + k, v));

$('#year').textContent = new Date().getFullYear();

/* ---------- Project 1 demo: a packing planner. Each line is [item, how many you need, how many are packed], up to 5 ---------- */
const MAX = 5;
const roles = {
  'Monsoon trek': [['Rain covers', 4, 3], ['Dry socks', 5, 5], ['Snacks', 4, 2], ['Batteries', 3, 4]],
  'Beach week': [['Sunscreen', 4, 3], ['T-shirts', 5, 4], ['Books', 3, 3], ['Towels', 3, 2]],
  'Work trip': [['Shirts', 4, 2], ['Chargers', 4, 4], ['Notebooks', 3, 2], ['Gifts', 4, 3]],
};
let role = Object.keys(roles)[0];
const motion = Boolean(window.gsap && window.ScrollTrigger && !calm);
const meter = { v: 0 };
const paintMeter = () => {
  $('#ready').textContent = Math.round(meter.v) + '%';
  $('#readybar').style.transform = `scaleX(${meter.v / 100})`;
};

$('#roles').innerHTML = Object.keys(roles).map((r) => `<button type="button" data-role="${r}">${r}</button>`).join('');

const showBag = () => {
  $$('#roles button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.role === role));
  let need = 0, met = 0, worst = null;
  $$('#rows .row').forEach((row, i) => {
    const [name, required, current] = roles[role][i];
    const short = Math.max(0, required - current);
    need += required; met += Math.min(required, current);
    if (short && (!worst || short > worst.short)) worst = { name, short };
    $$('button', row).forEach((b, j) => {
      const level = j + 1;
      b.className = level <= Math.min(current, required) ? 'have' : level <= required ? 'need' : level <= current ? 'extra' : '';
      b.setAttribute('aria-pressed', level === required);
    });
    const out = $('output', row);
    out.textContent = short ? `${short} to pack` : 'packed';
    out.className = short ? 'short' : '';
  });
  const pct = Math.round((met / need) * 100);
  if (motion) gsap.to(meter, { v: pct, duration: 0.7, ease: 'power2.out', overwrite: true, onUpdate: paintMeter });
  else { meter.v = pct; paintMeter(); }
  $('#gap').textContent = worst ? `Pack next: ${worst.name.toLowerCase()}, ${worst.short} still missing.` : 'Everything is packed.';
};
const buildBag = () => {
  $('#rows').innerHTML = roles[role].map(([name], i) => `<div class="row"><span>${name}</span><div class="levels" role="group" aria-label="How many needed: ${name}">${
    Array.from({ length: MAX }, (_, j) => `<button type="button" data-i="${i}" data-l="${j + 1}" aria-label="${j + 1}"></button>`).join('')
  }</div><output></output></div>`).join('');
  showBag();
};
$('#roles').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  role = b.dataset.role;
  buildBag();
  if (motion) gsap.from('#rows .levels button', { scaleX: 0, transformOrigin: 'left', duration: 0.4, ease: 'power2.out', stagger: 0.018, clearProps: 'transform' });
});
$('#rows').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) { roles[role][b.dataset.i][1] = +b.dataset.l; showBag(); }
});
buildBag();

/* ---------- Leaf reader demo: local binary patterns, a standard way to describe texture ---------- */
const px = [212, 148, 60, 176, 120, 92, 40, 132, 196];
const ring = [0, 1, 2, 5, 8, 7, 6, 3]; // clockwise from the top left
$('#pixels').innerHTML = px.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('');
const showPixels = () => {
  $$('#pixels button').forEach((b, i) => {
    b.style.background = `rgb(${px[i]},${px[i]},${px[i]})`;
    b.style.color = px[i] > 118 ? '#0a0b0e' : '#f3f4f7';
    b.textContent = px[i];
    b.setAttribute('aria-label', `${i === 4 ? 'Centre pixel' : 'Pixel ' + (i + 1)}, brightness ${px[i]}`);
  });
  const bits = ring.map((i) => (px[i] >= px[4] ? 1 : 0)).join('');
  $('#bits').textContent = bits;
  $('#code').textContent = parseInt(bits, 2);
};
// Steps round the neighbours in reading order, revealing one bit at a time
let reading = 0;
const readRing = () => {
  clearInterval(reading);
  const cells = $$('#pixels button');
  cells.forEach((c) => c.classList.remove('read'));
  if (!motion) return;
  const bits = ring.map((i) => (px[i] >= px[4] ? 1 : 0)).join('');
  let n = 0;
  const step = () => {
    cells.forEach((c, i) => c.classList.toggle('read', i === ring[n]));
    n++;
    $('#bits').textContent = bits.slice(0, n).padEnd(8, '·');
    $('#code').textContent = parseInt(bits.slice(0, n).padEnd(8, '0'), 2);
    if (n > 8) { clearInterval(reading); showPixels(); }
  };
  step();
  reading = setInterval(step, 130);
};
$('#pixels').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) { px[b.dataset.i] = (px[b.dataset.i] + 52) % 256; showPixels(); readRing(); }
});
showPixels();

/* ---------- Contact form: opens WhatsApp with the message filled in ---------- */
$$('.form').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault();
  const st = $('.status', f);
  $$('.err', f).forEach((x) => x.remove());
  $$('[aria-invalid]', f).forEach((x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
  const bad = $$('[required]', f).filter((i) => !i.value.trim());
  bad.forEach((i) => {
    const s = document.createElement('span'); s.className = 'err'; s.id = i.id + '-err'; s.textContent = 'Enter your ' + i.name.toLowerCase() + ' so I can reply.';
    i.after(s); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', s.id);
  });
  if (bad.length) { st.textContent = 'Fill in the marked fields.'; bad[0].focus(); return; }
  const msg = $$('[name]', f).filter((i) => i.value).map((i) => i.name + ': ' + i.value).join('\n');
  const a = document.createElement('a'); a.href = waLink(msg); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp to send it';
  st.textContent = 'Your message is ready. '; st.append(a);
}));

/* ---------- Header clock ---------- */
const time = new Intl.DateTimeFormat('en-IN', { timeZone: S.timezone || 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
const tick = () => { $('#clock').textContent = `${time.format(new Date())} in ${S.city || 'Pune'}`; };
tick();
setInterval(tick, 10000);

/* ---------- Website project: switch audience ---------- */
const playView = (view) => {
  if (!motion) return;
  const items = $$('.promise span, li, .result', view);
  gsap.killTweensOf(items);
  gsap.fromTo(items, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity' });
};
$('#readers').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#readers button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('#views > div').forEach((v) => { v.hidden = v.dataset.view !== b.dataset.view; if (!v.hidden) playView(v); });
});

/* ---------- Navigation highlight ---------- */
const links = $$('nav div a');
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
$$('main > section[id]').forEach((s) => spy.observe(s));

/* ---------- Motion: things rise once as they arrive ---------- */
if (motion) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    document.documentElement.style.scrollBehavior = 'auto';
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000));
  }
  gsap.from('.hero > div:first-child > *', { y: 28, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09 });
  gsap.from('.face img', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.2 });
  gsap.from('.face rect', { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(1.6)', delay: 0.35, stagger: { amount: 0.9, grid: 'auto', from: 'center' } });
  gsap.to('.face svg', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Experience: the screen holds while the years slide sideways. CSS holds it (sticky), so phones stay smooth.
  // This runs before the other triggers because it makes the page longer.
  const career = $('#experience'), track = $('.track'), hold = $('.hold');
  // Phones: one job fills the screen, waits to be read, then the next slides in
  gsap.matchMedia().add('(min-height: 480px) and (max-width: 640px)', () => {
    const jobs = $$('li', track), last = jobs.length - 1;
    career.classList.add('sideways', 'steps-on');
    const size = () => {
      const edge = $('main').getBoundingClientRect().left;
      career.style.setProperty('--edge', edge + 'px'); career.style.setProperty('--slide', hold.clientWidth - edge * 2 + 'px'); career.style.setProperty('--far', last * 60 + 'svh');
    };
    size(); ScrollTrigger.addEventListener('refreshInit', size);
    gsap.set('.rail b', { scaleX: 1 / jobs.length });
    const tl = gsap.timeline({ defaults: { duration: 0.5, ease: 'power2.inOut' }, scrollTrigger: { trigger: career, start: 'top top', end: 'bottom bottom', scrub: 0.3, invalidateOnRefresh: true } });
    for (let i = 1; i <= last; i++) tl.to(track, { x: () => -i * hold.clientWidth }, i - 0.7).to('.rail b', { scaleX: (i + 1) / jobs.length }, i - 0.7);
    tl.to({}, { duration: 0.2 });
    gsap.from(jobs[0].children, { y: 40, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: career, start: 'top 45%', once: true } });
    return () => { ScrollTrigger.removeEventListener('refreshInit', size); career.classList.remove('sideways', 'steps-on'); ['--far', '--edge', '--slide'].forEach((v) => career.style.removeProperty(v)); };
  });
  gsap.matchMedia().add('(min-height: 480px) and (min-width: 641px)', () => {
    career.classList.add('sideways');
    const far = () => Math.max(0, track.scrollWidth - hold.clientWidth);
    const size = () => { career.style.setProperty('--edge', $('main').getBoundingClientRect().left + 'px'); career.style.setProperty('--far', far() + 'px'); };
    size(); ScrollTrigger.addEventListener('refreshInit', size);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: career, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true } });
    tl.to(track, { x: () => -far(), duration: 1 }, 0).to('.rail b', { scaleX: 1, duration: 1 }, 0);
    // each year rises as it comes in from the right
    $$('li', track).forEach((el) => {
      const inView = { trigger: el, containerAnimation: tl.getChildren()[0], start: 'left 92%', toggleActions: 'play none none reverse' };
      const already = el.offsetLeft < hold.clientWidth * 0.92;
      gsap.from(el.children, { y: 60, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07, scrollTrigger: already ? { trigger: career, start: 'top 55%', once: true } : inView });
    });
    return () => { ScrollTrigger.removeEventListener('refreshInit', size); career.classList.remove('sideways'); ['--far', '--edge'].forEach((v) => career.style.removeProperty(v)); };
  });

  // Work: the projects stack, first, second, third. A project taller than the screen scrolls to its end before it holds.
  const work = $('#work'), cards = $$('article', work), tall = new Map();
  let settle = 0;
  const holdCards = () => cards.forEach((c, i) => c.style.setProperty('--hold', Math.min(84 + i * 12, innerHeight - 16 - c.offsetHeight) + 'px'));
  work.classList.add('stacked'); holdCards();
  const sizer = new ResizeObserver((entries) => {
    holdCards();
    const changed = entries.some(({ target: c }) => { const old = tall.get(c); tall.set(c, c.offsetHeight); return old && old !== c.offsetHeight; });
    if (changed) { clearTimeout(settle); settle = setTimeout(() => ScrollTrigger.refresh(), 250); }
  });
  cards.forEach((c) => sizer.observe(c));
  cards.slice(0, -1).forEach((card, i) => {
    const scrollTrigger = { trigger: cards[i + 1], start: 'top bottom', end: 'top 100px', scrub: true };
    gsap.to(card, { scale: 0.93, transformOrigin: '50% 0', ease: 'none', scrollTrigger });
    gsap.to(card.firstElementChild, { opacity: 0, ease: 'power2.in', scrollTrigger });
  });

  const rise = (els, trigger, from = {}, start = 'top 86%') => { if (els.length) gsap.from(els, { y: 34, opacity: 0, duration: 0.75, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity', ...from, scrollTrigger: { trigger, start, once: true } }); };
  $$('.nums div, h2, .grid2 .card, .form').forEach((el) => rise([el], el, {}, 'top 90%'));

  // Work: every project loads piece by piece as you reach it
  $$('#work article').forEach((el) => {
    const top = $('.phead', el);
    rise($$('h3, .role, .desc', top), top);
    rise($$('.chips li', top), $('.chips', top), { y: 14, scale: 0.8, duration: 0.45, stagger: 0.05, ease: 'back.out(1.8)' }, 'top 92%');
    rise($$('.btn', top), top, { delay: 0.3 });
    $$('.card, .lens-view', el).forEach((c) => rise([c], c, { y: 70, scale: 0.96, duration: 0.9 }, 'top 92%'));
  });
  // Packing planner: the counts fill in, then the score counts up
  rise($$('#roles button'), '#roles', { y: 16, scale: 0.85, delay: 0.25 });
  $$('#rows .row').forEach((row) => {
    rise([row.firstElementChild, row.lastElementChild], row, { y: 0, x: -22 }, 'top 88%');
    rise($$('.levels button', row), row, { y: 0, scaleX: 0, transformOrigin: 'left', duration: 0.45, stagger: 0.07 }, 'top 88%');
  });
  ScrollTrigger.create({ trigger: '.score', start: 'top 90%', once: true, onEnter: () => { meter.v = 0; showBag(); } });
  // Project 2: the screenshot opens up as you scroll
  gsap.fromTo('.shot', { clipPath: 'inset(16% 12% 16% 12% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'none', scrollTrigger: { trigger: '.shot', start: 'top 95%', end: 'top 58%', scrub: 0.3 } });
  gsap.fromTo('.shot img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.shot', start: 'top 95%', end: 'top 58%', scrub: 0.3 } });
  rise($$('#readers button'), '#readers', { y: 0, x: -28 });
  ScrollTrigger.create({ trigger: '#views', start: 'top 72%', once: true, onEnter: () => playView($('#views > div:not([hidden])')) });
  // Leaf reader: pixels pop in, then the pattern is read
  rise($$('#pixels button'), '#pixels', { y: 0, scale: 0, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.05 });
  ScrollTrigger.create({ trigger: '#pixels', start: 'top 70%', once: true, onEnter: readRing });
  document.fonts.ready.then(() => ScrollTrigger.refresh());

  // Pointer: cubes follow the mouse, a square frame opens over anything clickable, and a click scatters a few cubes
  if (mouse) {
    const box = document.createElement('div'); box.className = 'trail'; box.setAttribute('aria-hidden', 'true');
    const tints = ['#eef0ff', '#9aa8ff', '#6d7cf5', '#4b63ff', '#3a4bc4'];
    box.innerHTML = '<b><span></span></b>' + tints.map((t, i) => `<i style="--s:${10 - i * 1.5}px;--c:${t}"></i>`).join('');
    document.body.append(box);
    const frame = box.firstElementChild, label = $('span', frame), cubes = $$('i', box);
    const follow = [frame, ...cubes].map((el, i) => { const o = { duration: i ? 0.16 + i * 0.09 : 0.18, ease: 'power3' }; return [gsap.quickTo(el, 'x', o), gsap.quickTo(el, 'y', o)]; });
    const spin = cubes.map((el, i) => gsap.quickTo(el, 'rotation', { duration: 0.5 + i * 0.1, ease: 'power2' }));
    let turn = 0, px = 0, py = 0;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!box.classList.contains('on')) { gsap.set([frame, ...cubes], { x: e.clientX, y: e.clientY }); box.classList.add('on'); }
      turn += Math.hypot(e.clientX - px, e.clientY - py) * 0.6; px = e.clientX; py = e.clientY;
      follow.forEach(([x, y]) => { x(px); y(py); }); spin.forEach((r) => r(turn));
    }, { passive: true });
    addEventListener('pointerover', (e) => {
      const named = e.target.closest('[data-cursor]');
      if (named) label.textContent = named.dataset.cursor;
      box.classList.toggle('named', Boolean(named));
      box.classList.toggle('link', Boolean(e.target.closest('a,button')));
      if (e.target.closest('input,textarea')) box.classList.remove('on'); // out of the way while typing
    });
    document.documentElement.addEventListener('pointerleave', () => box.classList.remove('on'));
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      box.classList.add('press');
      for (let i = 0; i < 8; i++) {
        const bit = document.createElement('i'), a = (i / 8) * Math.PI * 2 + 0.3, far = 34 + (i % 3) * 14;
        bit.style.cssText = `--s:${5 + (i % 3) * 2}px;--c:${tints[i % 5]}`; box.append(bit);
        gsap.fromTo(bit, { x: e.clientX, y: e.clientY }, { x: e.clientX + Math.cos(a) * far, y: e.clientY + Math.sin(a) * far, rotation: 220, scale: 0, duration: 0.65, ease: 'power2.out', onComplete: () => bit.remove() });
      }
    });
    addEventListener('pointerup', () => box.classList.remove('press'));
    // buttons lean towards the pointer
    $$('.btn').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.4, ease: 'power3', overwrite: 'auto' }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.5)', overwrite: 'auto' }));
    });
  }
}
}
