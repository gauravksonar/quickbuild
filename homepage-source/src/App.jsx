import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useReducedMotion, useScroll, useMotionValue, useSpring, useTransform } from 'motion/react';
import Lenis from 'lenis';
import RotatingText from './reactbits/RotatingText.jsx';
import BlurText from './reactbits/BlurText.jsx';
import SpotlightCard from './reactbits/SpotlightCard.jsx';
import ScrollVelocity from './reactbits/ScrollVelocity.jsx';
import Magnet from './reactbits/Magnet.jsx';
import { FAQ, PRICES } from './content.js';
import { ACCENT, B, BOX, Q } from './logo.js';

const ease = [0.22, 1, 0.36, 1];
const shot = (t, d, k) => `images/previews/${t.id}-${d.key}-${k}.webp`;
// Opened from a folder, links need index.html. The hosted copy uses the clean address Google lists.
const live = (t, d) => `${t.id}/${d.folder}/${window.SHOP.hosted ? '' : 'index.html'}`;

const I = ({ d, ...p }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d={d} /></svg>;
const Arrow = () => <I d="M5 12h14M13 6l6 6-6 6" className="ar" />;
const Mark = ({ snap }) => <svg className={'mark' + (snap ? ' snap' : '')} viewBox={BOX} aria-hidden="true"><path fill="currentColor" d={Q} /><path className="lb" fill={ACCENT} fillRule="evenodd" d={B} /></svg>;
const Logo = p => <a className="logo" href="#top"><Mark {...p} /><span><b>Quick</b>Build</span></a>;
const Rise = ({ children, d = 0, ...p }) => <motion.div initial={{ opacity: 0, y: 44 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, delay: d, ease }} {...p}>{children}</motion.div>;
const Head = ({ text, children }) => <div className="hd"><h2><BlurText text={text} delay={60} distance={26} blur={8} stepDuration={0.4} direction="bottom" /></h2>{children && <Rise><p>{children}</p></Rise>}</div>;

function useTheme() {
  const [theme, set] = useState(document.documentElement.dataset.theme || 'light');
  const flip = e => {
    const next = theme === 'dark' ? 'light' : 'dark', root = document.documentElement;
    const go = () => { root.dataset.theme = next; flushSync(() => set(next)); try { localStorage.setItem('theme', next); } catch {} };
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return go();
    const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    document.startViewTransition(go).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };
  return [theme, flip];
}

// Cursor: a small round dot. Over anything clickable it becomes a still ring. Clicks throw sparks. Moving leaves a light trail of them, dragging a fuller one.
const CLICK = 'a,button,summary,label,select,[role=button]', TYPE = 'input,textarea,[contenteditable=true]';
// true when the nearest painted background behind the pointer is dark
function onDark(t) {
  for (let e = t; e?.closest; e = e.parentElement) {
    const chip = e.matches('.chips [aria-pressed=true]') && e.querySelector('i'), c = getComputedStyle(chip || e).backgroundColor.match(/[\d.]+/g);
    if (c && getComputedStyle(chip || e).backgroundColor.startsWith('rgb') && (c[3] ?? 1) > 0.5) return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 128;
  }
  return false;
}
function Cursor() {
  const x = useMotionValue(-99), y = useMotionValue(-99), sp = { stiffness: 620, damping: 38, mass: 0.5 }, sx = useSpring(x, sp), sy = useSpring(y, sp), seen = useRef(false);
  const [mode, setMode] = useState('off'), [down, setDown] = useState(false), [dark, setDark] = useState(false), [sparks, setSparks] = useState([]), [trail, setTrail] = useState([]);
  useEffect(() => {
    const root = document.documentElement; let last, n = 0, from = null;
    // Adds short lines along the path: two every 30px when moving, three every 20px when dragging
    const drag = e => {
      const held = e.buttons > 0 || e.type === 'dragover', gap = held ? 20 : 30;
      if (!from) { from = { x: e.clientX, y: e.clientY }; return; }
      const dx = e.clientX - from.x, dy = e.clientY - from.y, far = Math.hypot(dx, dy), steps = Math.min(4, Math.floor(far / gap));
      if (!steps) return;
      const a = Math.atan2(dy, dx) * 180 / Math.PI + 90, add = [];
      for (let i = 1; i <= steps; i++) add.push({ id: ++n, x: from.x + dx * i / steps, y: from.y + dy * i / steps, l: (held ? [-1, 1, 0] : [-1, 1]).map(k => ({ a: a + 180 + k * 48 + Math.random() * 30 - 15, d: (held ? 16 : 12) + Math.random() * (held ? 20 : 12) })) });
      from = { x: e.clientX, y: e.clientY };
      setTrail(l => [...l, ...add].slice(-30)); setTimeout(() => setTrail(l => l.filter(k => !add.includes(k))), 700);
    };
    const at = t => { if (t !== last) { last = t; setDark(onDark(t)); } setMode(!t?.closest ? 'open' : t.closest(TYPE) ? 'type' : t.closest(CLICK) ? 'lock' : 'open'); };
    const off = () => { from = null; seen.current = false; setMode('off'); root.classList.remove('cur'); };
    const move = e => { if (e.pointerType !== 'mouse') return off(); x.set(e.clientX); y.set(e.clientY); if (!seen.current) { seen.current = true; sx.jump(e.clientX); sy.jump(e.clientY); root.classList.add('cur'); } at(e.target); drag(e); };
    const over = e => seen.current && at(e.target), dn = e => { if (e.pointerType !== 'mouse') return; from = { x: e.clientX, y: e.clientY }; setDown(true); const id = ++n; setSparks(l => [...l.slice(-4), { id, x: e.clientX, y: e.clientY }]); setTimeout(() => setSparks(l => l.filter(k => k.id !== id)), 650); }, up = () => { from = null; setDown(false); setTimeout(() => last && setDark(onDark(last)), 350); };
    const on = [['pointermove', move], ['pointerover', over], ['pointerdown', dn], ['pointerup', up], ['pointercancel', up], ['blur', off], ['dragover', drag], ['dragend', up], ['drop', up]];
    on.forEach(([k, f]) => addEventListener(k, f, { passive: true })); root.addEventListener('mouseleave', off);
    return () => { on.forEach(([k, f]) => removeEventListener(k, f)); root.removeEventListener('mouseleave', off); root.classList.remove('cur'); };
  }, []);
  const lock = mode === 'lock', show = mode === 'open' || lock, t = { type: 'spring', stiffness: 460, damping: 24 }, press = down ? 0.78 : 1;
  const ring = 'M20 5.5a14.5 14.5 0 1 1 0 29a14.5 14.5 0 1 1 0-29z';
  return <div className={'cursor' + (dark ? ' lt' : '')} aria-hidden="true">
    <div style={{ opacity: show ? 1 : 0 }} className="cs">
      <motion.div style={{ x: sx, y: sy }}><motion.svg className="cr" viewBox="0 0 40 40" initial={false} animate={{ scale: lock ? press : 0.2, opacity: lock ? 1 : 0 }} transition={t}><g><path d={ring} className="co" /><path d={ring} className="ci2" /></g></motion.svg></motion.div>
      <motion.div style={{ x, y }}>
        <motion.b className="cm" initial={false} animate={{ scale: lock ? 0 : press }} transition={t} />
        <i style={{ scale: lock ? 1 : 0 }} /></motion.div></div>
    {trail.map(k => <div key={k.id} className="spk trl" style={{ left: k.x, top: k.y }}>{k.l.map((q, j) => <b key={j} style={{ '--a': q.a + 'deg', '--d': -q.d + 'px' }} />)}</div>)}
    {sparks.map(k => <div key={k.id} className="spk" style={{ left: k.x, top: k.y }}>{[0, 1, 2, 3, 4, 5, 6, 7].map(j => <b key={j} style={{ '--a': j * 45 + 22.5 + 'deg' }} />)}</div>)}</div>;
}

function Header({ shop, wa, theme, flip }) {
  const [open, setOpen] = useState(false), [away, setAway] = useState(false), { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', y => { const p = scrollY.getPrevious() ?? 0; if (Math.abs(y - p) > 4) setAway(y > p && y > 500); });
  useEffect(() => { const k = e => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return <header className={(away && !open ? 'away ' : '') + (open ? 'open' : '')} onFocus={() => setAway(false)}><div className="w">
    <Logo snap />
    <nav id="menu" onClick={e => e.target.closest('a') && setOpen(false)}><a href="#designs">Designs</a><a href="#try">Make it yours</a><a href="#prices">Prices</a><a href="#product">Product development</a>{shop.clients?.length > 0 && <a href="#clients">Clients</a>}</nav>
    <div className="hx"><button className="ico" type="button" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>{theme === 'dark' ? <I d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" /> : <I d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" />}</button>
      <a className="btn sm" href={wa('Hello QuickBuild, I need a website.')} target="_blank" rel="noopener">WhatsApp</a>
      <button className="ico bg" type="button" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><I d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16'} /></button></div>
  </div></header>;
}

function Hero({ shop, wa, pick, setPick, still }) {
  const { t: ti, d: di } = pick, T = shop.templates, t = T[ti], d = t.designs[di], rot = useRef(null), sec = useRef(null), chips = useRef(null), touched = useRef(false), [hold, setHold] = useState(false);
  const words = useMemo(() => T.map(x => x.word), [T]);
  const { scrollYProgress: p } = useScroll({ target: sec, offset: ['start start', 'end start'] }), s = useSpring(p, { stiffness: 120, damping: 26 });
  const rx = useTransform(s, [0, 0.45], [9, 0]), sc = useTransform(s, [0, 0.45], [0.94, 1]), py = useTransform(s, [0, 1], [30, -110]);
  const choose = (a, b = 0) => { touched.current = true; setPick({ t: a, d: b }); };
  useEffect(() => { rot.current?.jumpTo?.(ti); const c = chips.current, b = c?.children[ti]; if (b && c.scrollWidth > c.clientWidth) c.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); }, [ti]);
  // Shows the next business every few seconds until the visitor chooses one
  useEffect(() => { if (still || hold) return; const i = setInterval(() => { if (!touched.current && !document.hidden && scrollY < innerHeight * 0.8) setPick(q => ({ t: (q.t + 1) % T.length, d: (q.t + 1) % 2 })); }, 2500); return () => clearInterval(i); }, [still, hold, T.length, setPick]);
  // Loads the next pictures early so each change is smooth
  useEffect(() => { if (still || touched.current) return; const n = T[(ti + 1) % T.length], x = n.designs[(ti + 1) % 2]; ['desktop', 'phone'].forEach(k => { new Image().src = shot(n, x, k); }); }, [ti, still, T]);
  return <section className="hero" ref={sec} style={{ '--c': d.colour, '--on': d.on }}>
    <div className="glow" aria-hidden="true" />
    <div className="w">
      <h1>We build websites <span className="l2">for your business</span></h1>
      <p className={'for' + (still ? ' all' : '')}><span className={still ? undefined : 'sr'}>Perfect for {words.slice(0, -1).join(', ')} and {words.at(-1)}</span>{!still && <span className="fr" aria-hidden="true">Perfect for <span className="slot">{words.map(x => <span key={x} className="sz">{x}</span>)}<RotatingText ref={rot} texts={words} auto={false} startIndex={ti} animatePresenceMode="popLayout" mainClassName="rot" splitLevelClassName="rs" staggerDuration={0.018} staggerFrom="first" transition={{ type: 'spring', damping: 28, stiffness: 340 }} /></span></span>}</p>
      <div className="sub"><p>Pick your business. See two finished designs. Make your own website for ₹499, or let us make it for you from ₹1,499.</p><div className="acts"><Magnet padding={50} magnetStrength={5}><a className="btn" href="#designs">See every design<Arrow /></a></Magnet><a className="btn line" href="#product">I have an app idea</a></div></div>
      <div className="chips" ref={chips} role="group" aria-label="Choose your business" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)}>{T.map((x, i) => <button key={x.id} type="button" aria-pressed={i === ti} onClick={() => choose(i)}>{i === ti && <motion.i layoutId="chip" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}<span>{x.name}</span></button>)}</div>
      <div className="stage" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
        <motion.div className="win" style={{ rotateX: rx, scale: sc, transformPerspective: 1400 }}>
          <div className="bar"><i /><i /><i /><b>{d.brand}</b><div className="seg" role="group" aria-label="Design">{t.designs.slice(0, 2).map((x, i) => <button type="button" key={x.key} aria-pressed={i === di} onClick={() => choose(ti, i)}>Design {i + 1}</button>)}</div></div>
          <div className="scr"><AnimatePresence initial={false}><motion.a key={t.id + d.key} href={live(t, d)} aria-label={`Open the live demo of ${d.brand}`} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.75, ease }}><img src={shot(t, d, 'desktop')} alt={`${d.brand}, a ${t.name.toLowerCase()} website`} width="1440" height="900" /></motion.a></AnimatePresence></div>
        </motion.div>
        <motion.div className="ph" style={{ y: py }} aria-hidden="true"><AnimatePresence initial={false}><motion.img key={t.id + d.key} src={shot(t, d, 'phone')} alt="" width="390" height="3200" initial={{ opacity: 0 }} animate={{ opacity: 1, y: still ? 0 : ['0%', '-46%'] }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 0.6 }, y: { duration: 26, ease: 'linear', delay: 1, repeat: Infinity, repeatType: 'reverse' } }} /></AnimatePresence></motion.div>
      </div>
      <div className="cap" aria-live="off"><p><b>{d.brand}</b> {d.line}</p><div><a className="go" href={live(t, d)}>Open live demo<Arrow /></a><a className="go" href={wa(`Hello QuickBuild, I want the ${t.name} website, Design ${di + 1} (${d.brand}).`)} target="_blank" rel="noopener">Buy for ₹499<Arrow /></a></div></div>
    </div>
  </section>;
}

function Card({ t, d, n, wa }) {
  const ref = useRef(null), [run, setRun] = useState(0);
  const go = () => { const im = ref.current?.querySelector('img'); if (im) setRun(Math.max(0, im.offsetHeight - im.parentNode.offsetHeight)); };
  return <motion.article layout ref={ref} className="card" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.8, ease, layout: { duration: 0.55, ease } }} onMouseEnter={go} onMouseLeave={() => setRun(0)} onFocus={go} onBlur={() => setRun(0)}>
    <a className="pic" href={live(t, d)} aria-label={`Open the live demo of ${d.brand}, ${t.name}`} style={{ background: d.colour }}><img src={shot(t, d, 'long')} alt="" loading="lazy" width="900" height="4200" style={{ transform: `translate3d(0,${-run}px,0)`, transitionDuration: run ? Math.min(9, run / 260) + 's' : '.9s' }} /><span className="open">Open live demo<Arrow /></span></a>
    <div className="ct"><div><h3>{d.brand}</h3><p>{t.name}, {d.key === 'multi' ? 'multi-page' : 'Design ' + n}</p></div><a className="go" href={wa(`Hello QuickBuild, I want the ${t.name} website, ${d.key === 'multi' ? 'multi-page version' : 'Design ' + n} (${d.brand}).`)} target="_blank" rel="noopener">{d.key === 'multi' ? 'from ₹699' : 'Buy ₹499'}</a></div>
  </motion.article>;
}

function Gallery({ shop, wa }) {
  const [f, setF] = useState('all'), all = shop.templates.flatMap(t => t.designs.map((d, i) => ({ t, d, n: i + 1 }))), list = f === 'all' ? [...all.filter(x => x.n === 2), ...all.filter(x => x.n === 1), ...all.filter(x => x.n > 2)] : all.filter(x => x.t.id === f), [more, setMore] = useState(false), shown = f === 'all' && !more ? list.slice(0, 9) : list;
  return <section id="designs"><div className="w"><Head text="Two designs for every business">Point at a design to scroll through it. Open it to try the real thing.</Head>
    <div className="chips wrap" role="group" aria-label="Filter designs"><button type="button" aria-pressed={f === 'all'} onClick={() => setF('all')}>{f === 'all' && <motion.i layoutId="f" />}<span>All</span></button>{shop.templates.map(t => <button key={t.id} type="button" aria-pressed={f === t.id} onClick={() => setF(t.id)}>{f === t.id && <motion.i layoutId="f" />}<span>{t.name}</span></button>)}</div>
    <div className="grid"><AnimatePresence mode="popLayout" initial={false}>{shown.map(x => <Card key={x.t.id + x.d.key} {...x} wa={wa} />)}</AnimatePresence></div>
    {f === 'all' && !more && <div className="mid"><button className="btn line" type="button" onClick={() => setMore(true)}>Show every design</button></div>}
  </div></section>;
}

const SW = [['Forest', '#12382C', '#fff'], ['Clay', '#A8452B', '#fff'], ['Ink', '#17233B', '#fff'], ['Marigold', '#F2B53C', '#1D1309'], ['Plum', '#5B2A56', '#fff']];
const FT = [['Modern', "'Geist',sans-serif", '-.05em'], ['Classic', "Georgia,'Times New Roman',serif", '-.03em']];
function TryIt() {
  const [n, setN] = useState('Asha Bakery'), [c, setC] = useState(0), [f, setF] = useState(0), nm = n.trim() || 'Your business';
  return <section id="try" className="soft"><div className="w try"><div><Head text="Make your own website" /><Rise><p className="lead">Pick a design, then add your name, phone, address and colours in one place. Try it here.</p>
    <div className="ctl"><label htmlFor="bn">Your business name<input id="bn" type="text" maxLength="28" value={n} onChange={e => setN(e.target.value)} autoComplete="off" /></label>
      <fieldset><legend>Colour</legend>{SW.map((s, i) => <button key={s[0]} type="button" className="sw" aria-label={s[0]} aria-pressed={i === c} style={{ '--s': s[1] }} onClick={() => setC(i)} />)}</fieldset>
      <fieldset><legend>Letters</legend><div className="seg">{FT.map((x, i) => <button key={x[0]} type="button" aria-pressed={i === f} onClick={() => setF(i)}>{x[0]}</button>)}</div></fieldset></div></Rise></div>
    <Rise className="demo" d={0.1}><motion.div className="mini" animate={{ backgroundColor: SW[c][1], color: SW[c][2] }} transition={{ duration: 0.5 }}><div className="mn"><b style={{ fontFamily: FT[f][1] }}>{nm}</b><span>Menu</span><span>About</span><span>Contact</span></div><div className="mh"><strong style={{ fontFamily: FT[f][1], letterSpacing: FT[f][2] }}>Welcome to {nm}</strong><span>Open today, 9 am to 9 pm</span></div></motion.div>
      <pre aria-hidden="true"><code>{'window.SITE = {\n  name: '}<em>"{nm}"</em>{',\n  phone: "+91 …",\n  colours: { pri: '}<em>"{SW[c][1]}"</em>{' }\n}'}</code></pre></Rise>
  </div></section>;
}

const Tick = ({ children }) => <li><I d="M5 12.500l4.500 4.500L19 7.500" />{children}</li>;
function Prices({ wa, theme }) {
  return <section id="prices"><div className="w"><Head text="Three ways to work with us">Domain names are extra. Multi-page prices depend on the number of pages.</Head>
    <div className="pr">{PRICES.map((x, i) => <Rise key={x.h} d={i * 0.08} className="pw"><SpotlightCard className={'pc' + (x.k ? ' key' : '')} theme={x.k ? (theme === 'dark' ? 'light' : 'dark') : theme} spotlightSize={340}><h3>{x.h}</h3><p className="mu">{x.t}</p><p className="amt">{x.p}<small>{x.s}</small><small>{x.q}</small></p><ul>{x.l.map(l => <Tick key={l}>{l}</Tick>)}</ul><a className={'btn' + (x.k ? '' : ' line')} href={x.k ? '#product' : wa(x.m)} {...(x.k ? {} : { target: '_blank', rel: 'noopener' })}>{x.b}<Arrow /></a></SpotlightCard></Rise>)}</div>
  </div></section>;
}

// Large screens hold the section still while the b slides into the Q. Phones and short screens just scroll past it.
const ROOMY = '(min-width:1240px) and (min-height:640px)';
function useRoomy() {
  const [roomy, set] = useState(() => matchMedia(ROOMY).matches);
  useEffect(() => { const m = matchMedia(ROOMY), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return roomy;
}
const IDEAS = [['Fee tracker', 'An app that helps my tuition class track fees'], ['Booking system', 'A booking system where my customers pick a time'], ['Stock list', 'A stock list my staff can update from their phones']];
function Product({ wa, still, pin }) {
  const ref = useRef(null), art = useRef(null), field = useRef(null), [idea, setIdea] = useState('');
  const { scrollYProgress: p } = useScroll(pin ? { target: ref, offset: ['start start', 'end end'] } : { target: art, offset: ['start 0.8', 'start 0.2'] }), s = useSpring(p, { stiffness: 130, damping: 28 });
  const to = [0.06, 0.8], x = useTransform(s, to, [86, 0]), turn = useTransform(s, to, [10, 0]), grow = useTransform(s, to, [0.68, 1]), words = useTransform(s, [0.24, 0.4], [1, 0]);
  const send = e => { e.preventDefault(); window.open(wa('Hello QuickBuild, I have a product idea: ' + idea.trim()), '_blank', 'noopener'); };
  return <section className={'prod' + (still ? ' flat' : pin ? ' pin' : '')} ref={ref}><span id="product" className="spot" /><div className="hold"><div className="w pg">
    <div className="lock" aria-hidden="true" ref={art}><svg viewBox={BOX}><motion.g style={still ? {} : { scale: grow, originX: 0, originY: 0.5 }}><path fill="currentColor" d={Q} />
      <motion.g style={still ? {} : { x }}><motion.g style={still ? {} : { rotate: turn }}><circle className="gap" cx="54" cy="56" r="13" /><path className="h2p" fill="currentColor" fillRule="evenodd" d={B} /></motion.g>{!still && <motion.text x="54" y="132" className="h2t" style={{ opacity: words }}>Our build</motion.text>}</motion.g>
      {!still && <motion.text x="54" y="132" style={{ opacity: words }}>Your idea</motion.text>}</motion.g></svg></div>
    <Rise className="ptx"><h2>Your idea and our implementation. A good fit.</h2><p>Product development is for when a ready-made website is not enough. We design and build web apps, customer portals and internal tools around the way you work.</p>
      <form onSubmit={send}><label htmlFor="idea">Describe it in one line</label><div className="ask"><input id="idea" ref={field} value={idea} onChange={e => setIdea(e.target.value)} placeholder="What should it do, and for whom?" pattern=".*\S.*" title="Write a few words about your idea" autoComplete="off" aria-describedby="ideahelp" required /><button className="btn" type="submit">Get a custom quote<Arrow /></button></div>
        <div className="try1" role="group" aria-label="Example ideas"><span>Or start from an example:</span>{IDEAS.map(([a, b]) => <button key={a} type="button" aria-pressed={idea === b} onClick={() => { setIdea(b); field.current?.focus({ preventScroll: true }); }}>{a}</button>)}</div>
        <small id="ideahelp">This opens WhatsApp with your idea filled in. Nothing is sent until you press send there.</small></form></Rise>
  </div></div></section>;
}

const STAGES = [['Shape', 'One call. We write the idea down as a short plan: who it is for, what the first version does and what can wait.'], ['Design', 'Screens you can click through on your own phone. Changing your mind is cheap here.'], ['Build', 'Working software in small steps. You try each part and tell us what feels wrong.'], ['Launch', 'We put it online, hand over the code and stay close while the first users arrive.']];
const Stages = () => <section className="stg"><div className="w"><h2>From idea to launch</h2>{STAGES.map(([a, b], i) => <Rise key={a} className="sg"><h3>{a}</h3><p>{b}</p></Rise>)}<Rise className="qn"><p>There is no price list for this because no two ideas are the same size. You get a written quote after the first call, before any work begins.</p></Rise></div></section>;

function Clients({ list = [], wa }) {
  if (!list.length) return null;
  return <section id="clients"><div className="w"><Head text="Clients we have worked with" />
    <ul className="cl">{list.map(c => {
      const o = c.showWork === true, site = o && /^https?:\/\//.test(c.link || '') ? c.link : '';
      return <li key={c.name}><Rise className={'ci' + (o && c.image ? ' pic2' : '')}><div className="cn"><h3>{c.name}</h3>{o && c.business && <p className="cb">{c.business}</p>}{o && c.work && <p>{c.work}</p>}{site && <a className="go" href={site} target="_blank" rel="noopener">Visit the website<Arrow /></a>}</div>{o && c.image && <img src={c.image} alt={`Work for ${c.name}`} loading="lazy" />}</Rise></li>;
    })}<li><Rise><a className="cx" href={wa('Hello QuickBuild, I would like to work with you.')} target="_blank" rel="noopener"><span>Your name next</span><Arrow /></a></Rise></li></ul>
  </div></section>;
}

const Faq = () => <section id="faq" className="soft"><div className="w qa"><Head text="Questions" /><Rise>{FAQ.map(([q, a], i) => <details key={q} name="faq" open={i === 0 || undefined}><summary>{q}</summary><p>{a}</p></details>)}</Rise></div></section>;

export default function App({ shop }) {
  const still = !!useReducedMotion(), roomy = useRoomy(), [theme, flip] = useTheme(), wa = m => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(m)}`;
  const found = shop.templates.findIndex(t => '#' + t.id.slice(3) === location.hash), start = found < 0 ? 1 : found, [pick, setPick] = useState({ t: start, d: 1 });
  const { scrollYProgress } = useScroll(), px = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  // A link such as #product can open before the page is built, so go there once it is. Refresh and Back keep their place.
  useEffect(() => { if (performance.getEntriesByType('navigation')[0]?.type === 'navigate' && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);
  useEffect(() => { if (still) return; const l = new Lenis({ lerp: 0.11, anchors: true }); let id; const f = t => { l.raf(t); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => { cancelAnimationFrame(id); l.destroy(); }; }, [still]);
  return <MotionConfig reducedMotion="user">{!still && <Cursor />}<a className="skip" href="#designs">Skip to designs</a><motion.div className="prog" style={{ scaleX: px }} aria-hidden="true" />
    <Header shop={shop} wa={wa} theme={theme} flip={flip} />
    <main id="top"><Hero {...{ shop, wa, pick, setPick, still }} />
      <Gallery shop={shop} wa={wa} /><TryIt /><Prices wa={wa} theme={theme} /><Product key={roomy ? 1 : 0} wa={wa} still={still} pin={roomy} /><Stages /><Clients list={shop.clients} wa={wa} /><Faq />
      <section className="end">{!still && <div aria-hidden="true"><ScrollVelocity texts={['Say hello · ']} velocity={40} className="vel" numCopies={6} /></div>}<div className="w"><h2>Tell us what you do. We will tell you what fits.</h2><Magnet padding={70} magnetStrength={4}><a className="btn big" href={wa('Hello QuickBuild, my business is ')} target="_blank" rel="noopener">Message us on WhatsApp<Arrow /></a></Magnet></div></section></main>
    <footer><nav className="w fl" aria-label="All designs">{shop.pages?.length > 0 && <div className="fg"><h2>Websites by business</h2><ul>{shop.pages.map(p => <li key={p.url}><a href={p.url}>{p.name}</a></li>)}</ul></div>}
      <div className="fd"><h2>All designs</h2><ul>{shop.templates.flatMap(t => t.designs.map(d => <li key={t.id + d.key}><a href={live(t, d)}>{t.name}: {d.brand}</a></li>))}</ul></div></nav>
      <div className="w"><Logo /><p>Business names, prices and reviews inside the designs are samples.</p></div></footer></MotionConfig>;
}
