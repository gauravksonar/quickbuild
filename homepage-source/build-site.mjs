// Makes ../site, the copy of the website to put on GitHub Pages, with everything search engines need.
// Run: npm run site     Settings: site.config.json     The template folders you sell are never changed.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { transformSync } from 'esbuild';
import { FAQ, PRICES } from './src/content.js';
import { CATEGORIES } from './src/categories.js';
import { LINK_ID, guard } from './src/guard.js';
import { ACCENT, B, BOX, Q } from './src/logo.js';

const here = dirname(fileURLToPath(import.meta.url)), SRC = resolve(here, '../QuickBuild'), OUT = resolve(here, '../site');
const stop = m => { console.error('\nSite not built. ' + m + '\n'); process.exit(1); };

// ---------- settings ----------
const cfg = JSON.parse(readFileSync(join(here, 'site.config.json'), 'utf8'));
let url;
try { url = new URL(cfg.siteUrl); } catch { stop('Open homepage-source/site.config.json and set "siteUrl" to the full address, for example https://username.github.io/repo/'); }
if (url.protocol !== 'https:' || url.search || url.hash) stop('"siteUrl" must start with https:// and have nothing after the folder name.');
const BASE = url.href.replace(/\/*$/, '/');

const box = { window: {} };
vm.runInNewContext(readFileSync(join(SRC, 'js/data.js'), 'utf8'), box);
const SHOP = box.window.SHOP;

// ---------- helpers ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = m => esc(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(m)}`);
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const read = f => readFileSync(join(OUT, f), 'utf8');
const write = (f, s) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), s); };
// Replaces exactly one match, and stops the build if the page no longer looks as expected.
const swap = (s, re, to, where) => { const n = [...s.matchAll(new RegExp(re.source, re.flags.replace('g', '') + 'g'))].length; if (n !== 1) stop(`${where}: expected one match for ${re}, found ${n}.`); return s.replace(re, () => to); };
const OG = { src: 'images/og.png', w: 1200, h: 630, alt: 'QuickBuild: ready-made business websites from ₹499' };
const shot = (t, d) => ({ src: `images/previews/${t.id}-${d.key}-desktop.webp`, w: 1440, h: 900, alt: `${d.brand}, a sample ${t.name.toLowerCase()} website by QuickBuild` });
const demo = (t, d) => `${t.id}/${d.folder}/`;
const social = ({ title, desc, path, img }) => `<link rel="canonical" href="${esc(BASE + path)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="QuickBuild">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(BASE + path)}"><meta property="og:image" content="${esc(BASE + img.src)}">
<meta property="og:image:width" content="${img.w}"><meta property="og:image:height" content="${img.h}"><meta property="og:image:alt" content="${esc(img.alt)}">
<meta name="twitter:card" content="summary_large_image">`;
const TITLE = /<title>[^<]*<\/title>/, DESC = /<meta name="description" content="[^"]*">/;
const urls = [''];

// ---------- copy ----------
for (const c of CATEGORIES) if (!SHOP.templates.some(t => t.id === c.id)) stop(`src/categories.js: no template folder called ${c.id}.`);
for (const f of ['images/og.png', 'js/home.js', 'css/home.css']) if (!existsSync(join(SRC, f))) stop(`QuickBuild/${f} is missing.`);
mkdirSync(OUT, { recursive: true });
// If this folder is also your git repository, its history and hand-added files stay.
const keep = n => ['.git', '.github', '.gitignore', 'CNAME', 'README.md', 'LICENSE'].includes(n) || /^google[0-9a-f]+\.html$/.test(n);
for (const n of readdirSync(OUT)) if (!keep(n)) rmSync(join(OUT, n), { recursive: true });
cpSync(SRC, OUT, { recursive: true, filter: f => { const r = relative(SRC, f).replaceAll('\\', '/'); return !/(^|\/)README\.txt$/.test(r) && !/^images\/[^/]+\.jpg$/.test(r); } });

// ---------- homepage ----------
const pages = CATEGORIES.map(c => ({ name: c.name, url: c.slug + '/' }));
write('js/data.js', read('js/data.js') + `\n// Added by build-site.mjs\nwindow.SHOP.hosted = true;\nwindow.SHOP.pages = ${JSON.stringify(pages)};\n`);
let home = read('index.html');
const homeTitle = home.match(/<title>([^<]*)<\/title>/)[1], homeDesc = home.match(/<meta name="description" content="([^"]*)">/)[1];
const all = SHOP.templates.flatMap(t => t.designs.map(d => ({ t, d })));
const org = { '@type': 'Organization', '@id': BASE + '#org', name: 'QuickBuild', url: BASE, logo: BASE + 'images/logo/icon-512.png', contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+' + SHOP.whatsapp } };
const priceList = `<ul>${PRICES.map(p => `<li><b>${esc(p.h)}</b>: ${esc(p.p)} ${esc(p.s)}, ${esc(p.q)}. ${esc(p.t)}</li>`).join('')}</ul>`;
home = swap(home, /<meta property="og:title"[^\n]*/, social({ title: homeTitle, desc: homeDesc, path: '', img: OG })
  + (cfg.googleVerification ? `\n<meta name="google-site-verification" content="${esc(cfg.googleVerification)}">` : '')
  + '\n' + ld({ '@context': 'https://schema.org', '@graph': [org, { '@type': 'WebSite', '@id': BASE + '#site', name: 'QuickBuild', url: BASE, publisher: { '@id': BASE + '#org' } }, { '@type': 'ItemList', name: 'Website designs', itemListElement: all.map(({ t, d }, i) => ({ '@type': 'ListItem', position: i + 1, name: `${d.brand}, ${t.name} website design`, url: BASE + demo(t, d) })) }] }), 'index.html');
home = swap(home, /<noscript>[\s\S]*?<\/noscript>/, `<noscript><main style="max-width:44rem;margin:4rem auto;padding:0 1.25rem"><h1>We build websites for your business</h1><p>${homeDesc}</p>
<h2>Prices</h2>${priceList}
<h2>Websites by business</h2><ul>${pages.map(p => `<li><a href="${p.url}">${esc(p.name)}</a></li>`).join('')}</ul>
<h2>All designs</h2><ul>${all.map(({ t, d }) => `<li><a href="${demo(t, d)}">${esc(t.name)}: ${esc(d.brand)}</a>. ${esc(d.line)}</li>`).join('')}</ul>
<h2>Questions</h2>${FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
<p><a href="${wa('Hello QuickBuild, I need a website.')}">Message us on WhatsApp</a></p></main></noscript>`, 'index.html');
home = swap(home, /<link rel="stylesheet" href="css\/home.css">/, '<link rel="manifest" href="site.webmanifest">\n<link rel="stylesheet" href="css/home.css">', 'index.html');
write('index.html', home);
write('site.webmanifest', JSON.stringify({ name: 'QuickBuild', short_name: 'QuickBuild', start_url: './', display: 'browser', background_color: '#F4F3EF', theme_color: '#F4F3EF', icons: [192, 512].map(n => ({ src: `images/logo/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));

// ---------- demos ----------
const INNER = {
  'about.html': ['About page', 'The team, the story and the way of working'], 'contact.html': ['Contact page', 'An enquiry form that opens WhatsApp, with address and hours'],
  'properties.html': ['Property listings page', 'Homes for sale and rent, laid out for quick comparison'], 'property-detail.html': ['Property detail page', 'One home with its photos, facts and a way to book a visit'],
  'services.html': ['Services and fees page', 'What the agency does for buyers, sellers and tenants, and what it charges'],
};
for (const { t, d } of all) {
  const dir = demo(t, d), kind = t.name.toLowerCase(), n = d.key === 'multi' ? 'six pages' : 'Design ' + d.key.slice(1);
  // Copy guard: one squeezed script locked to this address, squeezed styles, no settings file or notes
  // Online demos use the QuickBuild number, and every message names the template. The templates you sell are not changed.
  const phone = SHOP.whatsapp.replace(/^91(\d{5})(\d{5})$/, '+91 $1 $2'), sample = d.brand.startsWith('Your Name') ? '' : ` (${d.brand.replace(', six pages', '')})`;
  const intro = `Hello QuickBuild, I am interested in the ${t.name} website template, ${d.key === 'multi' ? 'multi-page version' : n}${sample}.`;
  let set = swap(read(dir + 'settings.js'), /"whatsapp": "910000000000"/, `"whatsapp": "${SHOP.whatsapp}"`, dir + 'settings.js');
  write(dir + 'settings.js', swap(set, /"phone": "\+91 00000 00000"/, `"phone": "${phone}"`, dir + 'settings.js'));
  let main = swap(read(dir + 'js/main.js'), /'\?text='\+encodeURIComponent\(t\)/, `'?text='+encodeURIComponent(${JSON.stringify(intro)}+(t?'\\n\\nSent from the demo:\\n'+t:''))`, dir + 'js/main.js');
  write(dir + 'js/main.js', swap(main, /waLink\('Hello '\+S\.name\+', I found your website\.'\)/, "waLink('')", dir + 'js/main.js'));
  const tags = /(?:<script src="[^"]+"><\/script>\s*)+/, js = [...read(dir + 'index.html').match(tags)[0].matchAll(/src="([^"]+)"/g)].map(x => x[1]), code = js.map(f => read(dir + f) + (f.includes('motion') ? '\nwindow.Motion=Motion;' : '')).join('\n;');
  if (js[0] !== 'settings.js' || js.at(-1) !== 'js/main.js') stop(`${dir}index.html: scripts must start with settings.js and end with js/main.js.`);
  rmSync(join(OUT, dir, 'tools'), { recursive: true, force: true }); // helpers for buyers, not for the demo
  write(dir + 'js/demo.js', '/* Copyright QuickBuild. Demo for viewing only. Third-party licences: LICENSES.txt */\n' + transformSync(guard(url.hostname, BASE, code), { minify: true, legalComments: 'eof', charset: 'utf8' }).code);
  js.forEach(f => rmSync(join(OUT, dir, f)));
  write(dir + 'css/style.css', transformSync(read(dir + 'css/style.css'), { loader: 'css', minify: true, charset: 'utf8' }).code);
  const buy = wa(`Hello QuickBuild, I want the ${t.name} website, ${d.key === 'multi' ? 'multi-page version' : n} (${d.brand}).`), chip = 'color:#15171C;padding:13px 14px;text-decoration:none';
  const brand = d.brand.startsWith('Your Name') ? '' : d.brand.replace(', six pages', '');
  for (const f of readdirSync(join(OUT, dir)).filter(x => x.endsWith('.html')).sort()) {
    const inner = INNER[f];
    if (f !== 'index.html' && !inner) stop(`${dir}${f} is a new page. Add its title to INNER in build-site.mjs.`);
    const path = dir + (inner ? f : ''), title = inner ? `${inner[0]}, ${kind} website demo | QuickBuild` : `${brand ? brand + ', ' : ''}${brand ? kind : t.name} website demo, ${n} | QuickBuild`;
    const desc = inner ? `${inner[1]}. Part of the six-page ${kind} website design by QuickBuild. Sample business.` : `${d.line} Live demo of a ready-made ${kind} website by QuickBuild, from ${d.key === 'multi' ? '₹699' : '₹499'}. ${brand ? 'Sample business.' : 'Sample content.'}`;
    let s = read(dir + f);
    s = swap(s, TITLE, `<title>${esc(title)}</title>`, path);
    s = swap(s, DESC, `<meta name="description" content="${esc(desc)}">\n${social({ title, desc, path, img: shot(t, d) })}`, path);
    s = swap(s, tags, '', path);
    const lift = s.match(/bottom:(\d+px)[^>]*>All templates</)?.[1] ?? '18px'; // sits where the design leaves room
    s = swap(s, /<a href="\.\.\/\.\.\/index\.html"[^>]*>All templates<\/a>/, `<div id="${LINK_ID}" style="position:fixed;left:14px;bottom:${lift};z-index:60;display:flex;background:#fff;border:1px solid #B9BFCA;border-radius:10px;font:600 15px/1.2 sans-serif"><a href="../../" style="${chip}">All designs</a><a href="${buy}" target="_blank" rel="noopener" style="${chip};border-left:1px solid #B9BFCA">Buy this design</a></div>\n<script src="js/demo.js"></script>`, path);
    s = s.replace(/<!--[\s\S]*?-->\s*/g, '').replace(/^<!DOCTYPE html>/i, '$&\n<!-- Copyright QuickBuild. This demo is for viewing only. To use the design, buy it at ' + BASE + ' -->');
    s = s.replaceAll('href="index.html"', 'href="./"');
    write(dir + f, s); urls.push(path);
  }
}

// ---------- one page per kind of business ----------
const mark = `<svg class="mark" viewBox="${BOX}" aria-hidden="true"><path fill="currentColor" d="${Q}"/><path fill="${ACCENT}" fill-rule="evenodd" d="${B}"/></svg>`;
const themeJs = home.match(/<script>\(\(\)=>\{let t;[\s\S]*?<\/script>/)?.[0] ?? stop('index.html: theme script not found.');
const shell = ({ up, title, head, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${head}
<meta name="theme-color" content="#F4F3EF">
<link rel="icon" href="${up}images/logo/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="${up}images/logo/favicon.svg" sizes="any" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}images/logo/apple-touch-icon.png">
<link rel="manifest" href="${up}site.webmanifest">
<link rel="stylesheet" href="${up}css/home.css">
<link rel="stylesheet" href="${up}css/page.css">
${themeJs}
</head>
<body class="page">
<a class="skip" href="#main">Skip to content</a>
<header><div class="w"><a class="logo" href="${up}">${mark}<span><b>Quick</b>Build</span></a><div class="hx"><a class="btn sm" href="${wa('Hello QuickBuild, I need a website.')}" target="_blank" rel="noopener">WhatsApp</a></div></div></header>
<main id="main">
${body}
</main>
<footer><div class="w"><a class="logo" href="${up}">${mark}<span><b>Quick</b>Build</span></a><p>Business names, prices and reviews inside the designs are samples.</p></div></footer>
</body>
</html>
`;
cpSync(join(here, 'src/page.css'), join(OUT, 'css/page.css'));
for (const c of CATEGORIES) {
  const t = SHOP.templates.find(x => x.id === c.id), path = c.slug + '/', two = t.designs.filter(d => d.key !== 'multi'), multi = t.designs.find(d => d.key === 'multi');
  const card = (d, i) => `<article class="card"><a class="pic" href="../${demo(t, d)}"><img src="../${shot(t, d).src}" alt="${esc(shot(t, d).alt)}" width="1440" height="900"${i ? ' loading="lazy"' : ''}></a><div class="ct"><div><h3>${esc(d.brand)}</h3><p>${esc(d.line)}</p></div></div><div class="lk"><a class="go" href="../${demo(t, d)}">Open live demo<span class="sr"> of ${esc(d.brand)}</span></a><a class="go" href="${wa(`Hello QuickBuild, I want the ${t.name} website, ${d.key === 'multi' ? 'multi-page version' : 'Design ' + (i + 1)} (${d.brand}).`)}" target="_blank" rel="noopener">${d.key === 'multi' ? 'Buy from ₹699' : 'Buy for ₹499'}</a></div></article>`;
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'QuickBuild', item: BASE }, { '@type': 'ListItem', position: 2, name: c.h1, item: BASE + path }] };
  write(path + 'index.html', shell({ up: '../', title: c.title,
    head: `<meta name="description" content="${esc(c.desc)}">\n${social({ title: c.title, desc: c.desc, path, img: shot(t, two[1]) })}\n${ld(crumbs)}`,
    body: `<section class="top"><div class="w"><nav class="crumb" aria-label="Breadcrumb"><a href="../">Home</a><span aria-hidden="true">/</span><span aria-current="page">${esc(c.name)}</span></nav>
<h1>${esc(c.h1)}</h1><p class="lead">${esc(c.intro)}</p><div class="acts"><a class="btn" href="#designs">See the designs</a><a class="btn line" href="${wa(`Hello QuickBuild, I need a website. My business: ${t.name}.`)}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div></section>
<section id="designs" class="tight"><div class="w"><h2>${multi ? 'Three versions' : two.length > 2 ? 'Four designs' : 'Two designs'} you can try now</h2><div class="grid two">${[...two, ...(multi ? [multi] : [])].map(card).join('')}</div></div></section>
<section class="soft"><div class="w"><h2>What the website should do</h2><div class="needs">${c.needs.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section><div class="w"><h2>Prices</h2><div class="plans">${PRICES.map(p => `<div><h3>${esc(p.h)}</h3><p class="cost">${esc(p.p)} <small>${esc(p.s)}, ${esc(p.q)}</small></p><p>${esc(p.t)}</p><ul>${p.l.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}</div><p class="mu note">Domain names are extra.</p></div></section>
<section class="soft"><div class="w"><h2>Questions</h2><div class="faq">${c.faq.map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</div></div></section>
<section class="tight"><div class="w"><h2 class="sm">Websites for other businesses</h2><ul class="more">${CATEGORIES.filter(x => x !== c).map(x => `<li><a href="../${x.slug}/">${esc(x.name)}</a></li>`).join('')}</ul></div></section>` }));
  urls.push(path);
}

// ---------- 404, sitemap ----------
write('404.html', shell({ up: BASE, title: 'Page not found | QuickBuild', head: '<meta name="robots" content="noindex">', body: `<section class="top"><div class="w"><h1>This page does not exist</h1><p class="lead">The address may have changed. All the designs are on the homepage.</p><div class="acts"><a class="btn" href="${esc(BASE)}">Go to the homepage</a></div></div></section>` }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(BASE + u)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('.nojekyll', '');
write('LICENSE.txt', `Copyright QuickBuild. All rights reserved.

The website designs and code here are demos for viewing only. You may not copy, reuse,
publish or resell them. To use a design, buy it at ${BASE}

This does not cover material that belongs to others and keeps its own licence: the photos, fonts
and open-source scripts. See LICENSES.txt and PHOTO-CREDITS.txt in the demo folders.
`);
console.log(`\nBuilt ${urls.length} pages in the site folder for ${BASE}\nSitemap to submit in Search Console: ${BASE}sitemap.xml\n`);
