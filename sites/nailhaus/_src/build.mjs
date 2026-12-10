// Builds the Nailhaus static site. Run from sites/nailhaus: node _src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { biz, services, addons, artists, palette, finishes, shapes, looks, reviews, faqGroups, policies, articles } from './content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.nailhausatx.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => `$${n}`;
const fromPrice = (s) => Math.min(...s.items.filter((i) => !/removal/.test(i.id)).map((i) => i.price));

const wordmark = (cls = '') => `<span class="wordmark ${cls}">Nailhaus<i aria-hidden="true"></i></span>`;

const NAV = [
  ['services/', 'Services'],
  ['gallery/', 'Gallery'],
  ['about/', 'About'],
  ['journal/', 'Journal'],
  ['faq/', 'FAQ'],
  ['contact/', 'Contact'],
];

const img = (pre, name, alt, { sizes = '(max-width: 760px) 100vw, 50vw', eager = false, cls = '' } = {}) =>
  `<img class="${cls}" src="${pre}assets/img/${name}-960.webp" srcset="${pre}assets/img/${name}-960.webp 960w, ${pre}assets/img/${name}.webp 1600w" sizes="${sizes}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;

/* ---------- Structured data ---------- */
const bizLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'NailSalon',
  '@id': `${SITE}/#salon`,
  name: biz.name,
  alternateName: biz.legal,
  description: 'Boutique nail studio on South Congress in Austin, Texas, offering manicures, pedicures, gel nails, Gel-X extensions and hand-painted nail art.',
  url: `${SITE}/`,
  image: `${SITE}/assets/layers/s5-scene-3840.webp`,
  telephone: biz.phoneE164,
  email: biz.email,
  priceRange: '$$',
  foundingDate: String(biz.founded),
  address: { '@type': 'PostalAddress', streetAddress: biz.street, addressLocality: 'Austin', addressRegion: 'TX', postalCode: biz.zip, addressCountry: 'US' },
  geo: { '@type': 'GeoCoordinates', latitude: 30.2475, longitude: -97.7505 },
  areaServed: ['South Congress', 'Travis Heights', 'Bouldin Creek', 'Zilker', 'Downtown Austin', 'South Lamar'].map((n) => ({ '@type': 'Place', name: `${n}, Austin, TX` })),
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '20:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '19:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '11:00', closes: '17:00' },
  ],
  aggregateRating: { '@type': 'AggregateRating', ratingValue: biz.rating, reviewCount: biz.reviewCount },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Nail services',
    itemListElement: services.map((s) => ({
      '@type': 'OfferCatalog',
      name: s.name,
      itemListElement: s.items.map((i) => ({ '@type': 'Offer', price: i.price, priceCurrency: 'USD', itemOffered: { '@type': 'Service', name: i.name, description: i.desc } })),
    })),
  },
});
const crumbsLd = (trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', ''], ...trail].map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}/${url}` })),
});
const faqLd = (pairs) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pairs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

/* ---------- Shell ---------- */
function head({ title, desc, canonical, pre, css = [], ldList = [], ogImage = 'assets/layers/s1-scene-3840.webp' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${canonical}">
<meta name="theme-color" content="#101113">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nailhaus">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${canonical}">
<meta property="og:image" content="${SITE}/${ogImage}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="US-TX">
<meta name="geo.placename" content="Austin">
<link rel="icon" href="${pre}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..800;1,6..96,400..700&family=Inter+Tight:wght@400;500;600&display=swap">
<link rel="stylesheet" href="${pre}assets/css/site.css">
${css.map((c) => `<link rel="stylesheet" href="${pre}assets/css/${c}">`).join('\n')}
${ldList.map(ld).join('\n')}
</head>`;
}

function menuPanel(pre) {
  return `<div class="menu-panel" id="menu-panel" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
  <div class="menu-top">
    <a href="${pre}" aria-label="Nailhaus home">${wordmark()}</a>
    <button class="menu-btn" type="button" data-menu-close>Close</button>
  </div>
  <nav aria-label="All pages"><ul>
    <li><a href="${pre}">Home</a></li>
    <li><a href="${pre}services/">Service Menu</a></li>
    ${services.map((s) => `<li class="sub"><a href="${pre}services/${s.slug}/">${s.name}</a></li>`).join('\n    ')}
    <li><a href="${pre}gallery/">Design Gallery</a></li>
    <li><a href="${pre}about/">About the Studio</a></li>
    <li><a href="${pre}journal/">Journal</a></li>
    <li><a href="${pre}faq/">FAQ</a></li>
    <li><a href="${pre}booking-policy/">Booking Policy</a></li>
    <li><a href="${pre}contact/">Contact</a></li>
  </ul></nav>
  <div class="menu-foot">
    <a class="btn btn-primary" href="${pre}book/">Book Your Appointment</a>
    <p>${biz.street}, Austin<br><a href="tel:${biz.phoneE164}">${biz.phone}</a></p>
  </div>
</div>`;
}

function siteHeader(pre, current, overHero = true) {
  return `<header class="site-header${overHero ? ' over-hero' : ' is-solid'}">
  <a class="brand" href="${pre}" aria-label="Nailhaus home">${wordmark()}</a>
  <nav class="main-nav" aria-label="Main"><ul>
    ${NAV.map(([u, n]) => `<li><a href="${pre}${u}"${current === u ? ' aria-current="page"' : ''}>${n}</a></li>`).join('\n    ')}
  </ul></nav>
  <div class="header-actions">
    <a class="btn btn-primary btn-sm" href="${pre}book/">Book Now</a>
    <button class="menu-btn" type="button" data-menu-open aria-controls="menu-panel" aria-expanded="false">Menu</button>
  </div>
</header>`;
}

function footer(pre) {
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <p class="foot-line">Your next set starts here.</p>
      <a class="btn btn-light" href="${pre}book/">Book Your Appointment</a>
    </div>
    <div class="foot-grid">
      <div>
        <a href="${pre}" aria-label="Nailhaus home">${wordmark('wm-light')}</a>
        <p>Boutique nail studio and nail art on South Congress, Austin, Texas. Open since ${biz.founded}.</p>
      </div>
      <div>
        <h2>Services</h2>
        <ul>${services.map((s) => `<li><a href="${pre}services/${s.slug}/">${s.name}</a></li>`).join('')}<li><a href="${pre}services/">Full menu and prices</a></li></ul>
      </div>
      <div>
        <h2>Studio</h2>
        <ul><li><a href="${pre}gallery/">Design Gallery</a></li><li><a href="${pre}about/">About</a></li><li><a href="${pre}journal/">Journal</a></li><li><a href="${pre}faq/">FAQ</a></li><li><a href="${pre}booking-policy/">Booking Policy</a></li><li><a href="${pre}contact/">Contact</a></li></ul>
      </div>
      <div>
        <h2>Visit</h2>
        <address>${biz.street}<br>Austin, TX ${biz.zip}<br><a href="tel:${biz.phoneE164}">${biz.phone}</a><br><a href="mailto:${biz.email}">${biz.email}</a></address>
        <p>${biz.hoursShort}. Closed Monday.</p>
      </div>
    </div>
    <div class="foot-base"><span>&copy; 2026 Nailhaus. Sample website for demonstration; business details are fictional.</span><span>Serving South Congress, Travis Heights, Bouldin, Zilker and Downtown Austin</span></div>
  </div>
</footer>`;
}

const stickyBook = (pre) => `<div class="sticky-book" data-sticky-book><a class="btn btn-primary" href="${pre}book/">Book Your Appointment</a><a class="sticky-call" href="tel:${biz.phoneE164}" aria-label="Call Nailhaus">Call</a></div>`;

function page({ out, title, desc, canonical, pre, body, current, css = ['pages.css'], ldList = [], overHero = true, ogImage, scripts = [], sticky = true }) {
  const html = `${head({ title, desc, canonical, pre, css, ldList, ogImage })}
<body>
<a class="skip" href="#main">Skip to content</a>
${siteHeader(pre, current, overHero)}
${menuPanel(pre)}
<main id="main">
${body}
</main>
${footer(pre)}
${sticky ? stickyBook(pre) : ''}
<script src="${pre}assets/js/site.js" defer></script>
<script src="${pre}assets/js/pages.js" defer></script>
${scripts.map((s) => `<script src="${pre}assets/js/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
  write(out, html);
}

function write(rel, content) {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
  console.log('wrote', rel, (content.length / 1024).toFixed(1), 'KB');
}

const crumbs = (pre, trail) => `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${pre}">Home</a>${trail.map(([n, u], i) => i === trail.length - 1 ? `<span aria-hidden="true">/</span><span aria-current="page">${n}</span>` : `<span aria-hidden="true">/</span><a href="${pre}${u}">${n}</a>`).join('')}</nav>`;

function pageHero({ pre, img: im, alt, h1, lede, trail, ctas = true, tone = 'dark' }) {
  return `<section class="page-hero tone-${tone}" data-tone="dark">
  ${img(pre, im, alt, { sizes: '100vw', eager: true, cls: 'hero-img' })}
  <div class="wrap">
    ${crumbs(pre, trail)}
    <h1 class="split">${h1}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ''}
    ${ctas ? `<div class="actions"><a class="btn btn-primary" href="${pre}book/">Book Your Appointment</a></div>` : ''}
  </div>
</section>`;
}

const ctaBand = (pre, h = 'Your next set starts with one tap', p = 'Most guests book in under a minute.') => `<section class="cta-band">
  <img src="${pre}assets/layers/s6-scene-3840.webp" alt="" loading="lazy" decoding="async" data-parallax="60">
  <div class="wrap">
    <h2 class="split">${h}</h2>
    <p data-rise>${p}</p>
    <div class="actions" data-rise><a class="btn btn-primary" href="${pre}book/">Book Your Appointment</a><a class="btn btn-ghost-light" href="${pre}gallery/">Explore Nail Designs</a></div>
  </div>
</section>`;

function lookCard(pre, l, { link = true } = {}) {
  return `<article class="look" data-style="${l.style}" data-season="${l.season}">
  <a class="look-img" href="${pre}book/?look=${l.slug}" aria-label="Book the ${l.name} look">${img(pre, 'lb-' + l.slug, l.alt, { sizes: '(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 25vw' })}<span class="look-cta" aria-hidden="true">${link ? 'Book this look' : ''}</span></a>
  <div class="look-body">
    <h3>${l.name}</h3>
    <p class="look-meta">${l.style} &middot; from ${money(l.price)}</p>
  </div>
</article>`;
}

// Aftercare 3D icons per service, in the same order as each service's care list
const CARE_ICONS = {
  manicure: ['care-wait', 'care-oil', 'care-gloves'],
  pedicure: ['care-sandal', 'care-cream', 'care-calendar'],
  'gel-nails': ['care-gem', 'care-oil', 'care-foil'],
  'nail-extensions': ['care-spoon', 'care-calendar', 'care-glue'],
  'nail-art': ['care-sun', 'care-oil', 'care-calendar'],
};
const iconImg = (pre, name) => `<img src="${pre}assets/img/${name}.webp" alt="" width="640" height="640" loading="lazy" decoding="async">`;

const reel = (pre, id, title, items, action = '') => `<div class="reel" data-reel>
    <div class="sec-head"><h2 class="split" id="${id}">${title}</h2><div class="reel-nav">${action}<button class="reel-btn" type="button" data-reel-prev aria-label="Previous">&larr;</button><button class="reel-btn" type="button" data-reel-next aria-label="Next">&rarr;</button></div></div>
    <div class="reel-track" data-reel-track tabindex="0" aria-labelledby="${id}">${items}</div>
  </div>`;

/* ---------- Home ---------- */
function buildHome() {
  const pre = '';
  const scenes = [
    { n: 1, fx: 0.5, header: 'light', layers: ['scene', 'mid', 'near'], alt: 'Hand with glossy cherry red almond nails rising beside a travertine plinth', nearOff: '-6,12' },
    { n: 2, fx: 0.62, fy: 0.82, header: 'light', nearOff: '-4,24', layers: ['scene', 'mid', 'near'], alt: 'Hand with chipped nude polish typing on a laptop by a rainy Austin office window' },
    { n: 3, fx: 0.45, header: 'light', layers: ['scene', 'mid'], alt: 'Wall of nail polish bottles arranged as a color gradient in the Nailhaus studio' },
    { n: 4, fx: 0.72, header: 'dark', nearOff: '10,-16', layers: ['scene', 'near'], alt: 'Nail artist painting a fine chrome line on a cherry red almond nail under a lamp' },
    { n: 5, fx: 0.5, header: 'light', layers: ['scene', 'mid', 'near'], alt: 'Calm Nailhaus salon interior with travertine floor, arched window and manicure stations' },
    { n: 6, fx: 0.62, header: 'dark', nearOff: '-14,-30', midOff: '6,20', layers: ['scene', 'mid', 'near'], alt: 'Hand with cherry red nails holding tortoiseshell sunglasses on South Congress at golden hour' },
  ];
  const stage = `<div class="stage" aria-hidden="false">
${scenes.map((s) => `  <div class="scene s${s.n}" data-fx="${s.fx}"${s.fy ? ` data-fy="${s.fy}"` : ''} data-header="${s.header}"${s.nearOff ? ` data-near-off="${s.nearOff}"` : ''}${s.midOff ? ` data-mid-off="${s.midOff}"` : ''}>
    <div class="frame">
      ${s.layers.map((l) => {
        if (l === 'scene') return `<img class="layer z-scene" src="assets/layers/s${s.n}-scene-3840.webp" alt="${s.n === 1 ? esc(s.alt) : ''}" width="3840" height="2160"${s.n === 1 ? ' fetchpriority="high"' : ''}>${s.n === 1 ? '\n      <p class="cover-title" aria-hidden="true">NAIL<wbr>HAUS</p>' : ''}`;
        return `<img class="layer z-${l}" src="assets/layers/s${s.n}-${l}-3840.webp" alt="" width="3840" height="2160">`;
      }).join('\n      ')}
    </div>
  </div>`).join('\n')}
</div>`;

  const book = `<a class="btn btn-primary" href="book/">Book Your Appointment</a>`;
  const copy = `
<section class="copy copy-c1 dark" aria-labelledby="c1">
  <h1 id="c1" class="sr-only">Nailhaus: nail salon and nail art studio on South Congress, Austin, Texas</h1>
  <p class="kick-line">A nail studio on South Congress for people who treat their hands like part of the outfit.</p>
  <div class="actions">${book}<a class="btn btn-ghost-dark" href="gallery/">Explore Nail Designs</a></div>
</section>
<section class="copy copy-c2 dark" aria-labelledby="c2">
  <h2 id="c2">You deserve better than chipped polish</h2>
  <p>Back-to-back calls, Austin heat, a laptop that never closes. One unhurried hour with us resets the whole week.</p>
</section>
<section class="copy copy-c3 dark" aria-labelledby="c3">
  <h2 id="c3">Find the color that feels like you</h2>
  <p>More than 400 shades on one wall, from milky sheers to our house cherry. Your artist helps you narrow it down to one.</p>
  <div class="actions"><a class="btn btn-ghost-dark" href="#color-studio">Try the Color Studio</a></div>
</section>
<section class="copy copy-c4 light" aria-labelledby="c4">
  <h2 id="c4">Art, at macro scale</h2>
  <p>Hand-painted line work, chrome, French tips and custom sets, painted with brushes finer than an eyelash.</p>
  <div class="actions"><a class="btn btn-ghost-light" href="gallery/">Explore Nail Designs</a></div>
</section>
<section class="copy copy-c5 dark" aria-labelledby="c5">
  <h2 id="c5">An hour that belongs to you</h2>
  <p>Sparkling water, quiet music, autoclave-sterilized tools and a chair you will not want to leave.</p>
  <div class="actions"><a class="btn btn-ghost-dark" href="services/">View Service Menu</a></div>
</section>
<section class="copy copy-c6 dark" aria-labelledby="c6">
  <h2 id="c6">Walk out ready for anything</h2>
  <p>Book online in under a minute. Most visits take 45 to 90 minutes, and every gel set is covered by our 7-day promise.</p>
  <div class="actions">${book}<a class="btn btn-ghost-dark" href="services/">View Service Menu</a></div>
  <p class="meta">${biz.street} &middot; ${biz.phone}</p>
</section>`;

  const colorStudio = `<section class="color-studio" data-tone="dark" id="color-studio" aria-labelledby="cs-title">
  <div class="cs-canvas-wrap" data-cs-stage>
    <canvas class="cs-canvas" data-cs-canvas role="img" aria-label="3D preview of a polish bottle and five nail tips in the selected color, finish and shape"></canvas>
    <p class="cs-hint" aria-hidden="true">Drag to turn</p>
  </div>
  <div class="cs-panel">
    <h2 id="cs-title" class="split">Find your shade</h2>
    <p class="cs-readout" aria-live="polite"><span data-cs-name>Cherry Lacquer</span><span data-cs-detail>Gloss, almond</span></p>
    <fieldset class="swatches"><legend class="sr-only">Color</legend>
      ${palette.map((c) => `<label class="swatch" style="--c:${c.hex}" title="${c.name}"><input type="radio" name="cs-color" value="${c.id}"${c.id === 'cherry-lacquer' ? ' checked' : ''}><span class="sr-only">${c.name}</span></label>`).join('')}
    </fieldset>
    <div class="cs-row">
      <fieldset class="seg seg-dark"><legend class="sr-only">Finish</legend>
        ${finishes.map((f) => `<label><input type="radio" name="cs-finish" value="${f.id}"${f.id === 'gloss' ? ' checked' : ''}><span>${f.name}</span></label>`).join('')}
      </fieldset>
      <fieldset class="seg seg-dark"><legend class="sr-only">Shape</legend>
        ${shapes.map((s) => `<label><input type="radio" name="cs-shape" value="${s.id}"${s.id === 'almond' ? ' checked' : ''}><span>${s.name}</span></label>`).join('')}
      </fieldset>
    </div>
    <a class="btn btn-primary" data-cs-book href="book/?color=cherry-lacquer&amp;finish=gloss&amp;shape=almond">Book this look</a>
    <p class="cs-note" data-cs-note>Included with every gel service</p>
  </div>
  <script type="application/json" id="cs-data">${JSON.stringify({ palette, finishes, shapes })}</script>
</section>`;

  const tag = { manicure: 'Shape, care, polish', pedicure: 'Soak, smooth, glow', 'gel-nails': 'Three weeks of shine', 'nail-extensions': 'Length that feels real', 'nail-art': 'Painted at tiny scale' };
  const menuTeaser = `<section class="h-scroll" data-tone="light" aria-labelledby="hm-title" data-hscroll>
  <div class="hs-sticky">
    <div class="hs-head wrap">
      <h2 id="hm-title" class="split">Five ways in</h2>
      <a class="btn btn-ghost-dark" href="services/">View Service Menu</a>
    </div>
    <ol class="hs-track" data-hs-track>
      ${services.map((s) => `<li class="hs-card"><a href="services/${s.slug}/">
        <div class="hs-img">${img(pre, s.img, s.alt, { sizes: '(max-width: 760px) 78vw, 30vw' })}</div>
        <div class="hs-meta"><h3>${s.name}</h3><span>from ${money(fromPrice(s))}</span></div>
        <p>${tag[s.slug]}</p></a></li>`).join('\n      ')}
    </ol>
    <div class="hs-progress" aria-hidden="true"><i data-hs-bar></i></div>
  </div>
</section>`;

  const lookTeaser = `<section class="ring-sec" data-tone="dark" aria-labelledby="hl-title" data-ring>
  <div class="ring-sticky">
    <div class="ring-copy">
      <h2 id="hl-title" class="split">This season</h2>
      <a class="btn btn-ghost-dark" href="gallery/">Explore Nail Designs</a>
    </div>
    <div class="ring-scene">
      <ul class="ring" data-ring-el>
        ${looks.map((l, i) => `<li style="--i:${i}"><a href="gallery/" aria-label="${esc(l.name)}">${img(pre, 'lb-' + l.slug, l.alt, { sizes: '220px' })}<span>${l.name}</span></a></li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;

  const icons = [
    ['icon-sterile', 'Sealed, sterile tools', 'Autoclaved and opened in front of you.', 'Sealed sterilization pouch holding steel cuticle tools'],
    ['icon-gel', 'Gel that lasts', 'Chip in 7 days? We fix it free.', 'Cherry red gel polish bottle with a glossy drop'],
    ['icon-brush', 'Artists, not a line', 'Salaried, licensed, never rushed.', 'Fine nail art brush loaded with cherry paint'],
    ['icon-air', 'Air you can breathe', 'Vents at every table. No fumes.', 'Glass sphere with eucalyptus and soft vapor'],
  ];
  const why = `<section class="why3d" data-tone="light" aria-labelledby="why-title">
  <div class="wrap">
    <h2 id="why-title" class="split">Every visit, every time</h2>
    <ul class="icon-grid">
      ${icons.map(([f, t, d, a]) => `<li class="icon-card" data-tilt><div class="icon-img"><img src="assets/img/${f}.webp" alt="${a}" width="640" height="640" loading="lazy" decoding="async"></div><h3>${t}</h3><p>${d}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>`;

  const quotes = [
    ['Lasted three full weeks through a lake weekend.', 'Alexis R., Travis Heights'],
    ['In and out on my lunch break. Zero upsell.', 'Priya S., Downtown'],
    ['People stop me at the grocery store.', 'Morgan T., Zilker'],
    ['The calmest hour of my whole week.', 'Hannah L., Bouldin'],
    ['Best micro French in Austin, easily.', 'Jess K., South Lamar'],
    ['Tools come out of a sealed pouch every time.', 'Dana M., East Austin'],
  ];
  const qItem = ([q, n]) => `<li><blockquote>${q}</blockquote><span>${n}</span></li>`;
  const revs = `<section class="rev3" data-tone="light" aria-labelledby="rv-title">
  <div class="wrap rev-top">
    <p class="rev-score"><span data-count="${biz.rating}">${biz.rating}</span><small>out of 5</small></p>
    <h2 id="rv-title" class="split">Loved by ${biz.reviewCount} Austin regulars</h2>
  </div>
  <div class="marquee" aria-label="Client reviews">
    <ul>${quotes.map(qItem).join('')}</ul>
    <ul aria-hidden="true">${quotes.map(qItem).join('')}</ul>
  </div>
</section>`;

  const visit = `<section class="visit2" data-tone="dark" aria-labelledby="vs-title">
  <div class="v-img" data-reveal-img>${img(pre, 'hero-storefront', 'Nailhaus storefront with limestone facade and black steel windows on South Congress Avenue', { sizes: '100vw' })}</div>
  <div class="v-card">
    <h2 id="vs-title">1611 S Congress</h2>
    <p>${biz.hoursShort}. Closed Monday.<br>Free parking behind the building.</p>
    <div class="actions"><a class="btn btn-primary" href="book/">Book Your Appointment</a><a class="btn btn-ghost-dark" href="tel:${biz.phoneE164}">Call</a></div>
  </div>
</section>`;

  const html = `${head({
    title: 'Nailhaus | Nail Salon & Nail Art Studio on South Congress, Austin TX',
    desc: 'Boutique nail salon on South Congress in Austin, TX. Gel manicures, pedicures, Gel-X extensions and hand-painted nail art in a calm, sterilized studio. Book online in a minute.',
    canonical: '',
    pre,
    css: ['home.css', 'pages.css'],
    ldList: [bizLd(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Nailhaus', url: `${SITE}/` }],
  })}
<body class="home">
<a class="skip" href="#main">Skip to content</a>
<div id="stage-loader" aria-hidden="true">${wordmark()}</div>
<header class="corner-header" inert>
  <a class="brand" href="#top" aria-label="Nailhaus, back to top">${wordmark()}</a>
  <div class="corner-actions">
    <a class="btn btn-primary btn-sm" href="book/">Book Now</a>
    <button class="menu-btn" type="button" data-menu-open aria-controls="menu-panel" aria-expanded="false">Menu</button>
  </div>
</header>
${menuPanel(pre)}
<main id="main">
<div id="top"></div>
${stage}
<div class="copy-layer">${copy}</div>
<div class="scroll-track" aria-hidden="true"></div>
<div class="after">
${colorStudio}
${menuTeaser}
${lookTeaser}
${why}
${revs}
${visit}
</div>
</main>
${footer(pre)}
${stickyBook(pre)}
<script src="assets/js/site.js" defer></script>
<script src="assets/js/home.js" defer></script>
<script type="importmap">{"imports":{"three":"./assets/vendor/three.module.min.js"}}</script>
<script src="assets/js/motion.js" defer></script>
<script type="module" src="assets/js/studio3d.js"></script>
</body>
</html>
`;
  write('index.html', html);
}

/* ---------- Services ---------- */
function buildServices() {
  const pre = '../';
  const body = `${pageHero({ pre, img: 'hero-palette', alt: 'Overhead flat lay of curated nail polish bottles, swatches and steel tools on travertine', h1: 'Service menu and prices', lede: 'Clear prices, honest timing, no surprises at checkout.', trail: [['Services', 'services/']] })}
<nav class="jump" aria-label="Service categories"><div class="wrap scroll-x">${services.map((s) => `<a href="#${s.slug}">${s.name}</a>`).join('')}<a href="#addons">Add-ons</a></div></nav>
<section class="menu-stack" aria-label="Services">
  <div class="wrap">
    <div class="stack" data-stack>
    ${services.map((s, i) => `<article class="stack-card" id="${s.slug}" style="--i:${i}" aria-labelledby="h-${s.slug}">
      <div class="sc-img">${img(pre, s.img, s.alt, { sizes: '(max-width: 760px) 100vw, 45vw' })}</div>
      <div class="sc-body">
        <h2 id="h-${s.slug}">${s.name}</h2>
        <p class="sc-short">${s.short}</p>
        <ul class="mini-prices">
          ${s.items.map((it) => `<li><a href="${pre}book/?service=${it.id}"><span class="mp-name">${it.name}${it.popular ? ' <em>Most booked</em>' : ''}</span><span class="mp-mins">${it.mins} min</span><strong>${it.addon ? '+' : ''}${money(it.price)}</strong></a></li>`).join('\n          ')}
        </ul>
        <a class="btn btn-ghost-dark" href="${pre}services/${s.slug}/">All about ${s.name.toLowerCase()}</a>
      </div>
    </article>`).join('\n    ')}
    </div>
  </div>
</section>
<section class="addons-band" id="addons" aria-labelledby="h-addons">
  <div class="wrap">
    <h2 class="split" id="h-addons">Add-ons</h2>
    <ul class="addon-tiles" data-stagger>${addons.map((a) => `<li><span class="at-price">+${money(a.price)}</span><span class="at-name">${a.name}</span><span class="at-mins">${a.mins} min</span></li>`).join('')}</ul>
    <p class="fine">Prices are for natural length. Gel removal is free with a new gel service. See the <a href="${pre}booking-policy/">booking policy</a>.</p>
  </div>
</section>
${ctaBand(pre)}`;
  page({
    out: 'services/index.html', pre, current: 'services/', body,
    title: 'Nail Salon Prices Austin | Manicure, Gel, Extensions & Nail Art Menu | Nailhaus',
    desc: 'Full Nailhaus service menu with prices: manicures from $25, pedicures from $42, gel manicures $52, Gel-X extensions from $85 and nail art from $10. South Congress, Austin TX.',
    canonical: 'services/',
    ldList: [bizLd(), crumbsLd([['Services', 'services/']])],
  });

  services.forEach((s, idx) => {
    const pre2 = '../../';
    const related = looks.filter((l) => l.service.toLowerCase().includes(s.name.split(' ')[0].toLowerCase()) || (s.slug === 'nail-art' && l.style !== 'Minimal'));
    const rel = related.length >= 4 ? related : [...related, ...looks.filter((l) => !related.includes(l))].slice(0, 6);
    const others = services.filter((o) => o.slug !== s.slug);
    const core = s.items.filter((i) => !i.addon && !/removal/.test(i.id));
    const base = core.length ? core : s.items;
    const minMins = Math.min(...base.map((i) => i.mins));
    const icons = CARE_ICONS[s.slug] || [];
    const body2 = `${pageHero({ pre: pre2, img: s.img, alt: s.alt, h1: s.title, lede: s.short, trail: [['Services', 'services/'], [s.name, `services/${s.slug}/`]] })}
<section class="svc-answer" aria-label="The short answer">
  <div class="wrap">
    <p class="scrub-text" data-scrub>${s.answer}</p>
    <dl class="fig-row" data-stagger>
      <div><dt>Starting price</dt><dd>$<span data-count="${Math.min(...base.map((i) => i.price))}">${Math.min(...base.map((i) => i.price))}</span></dd></div>
      <div><dt>Shortest visit</dt><dd><span data-count="${minMins}">${minMins}</span> min</dd></div>
      <div><dt>Options</dt><dd><span data-count="${base.length}">${base.length}</span></dd></div>
    </dl>
  </div>
</section>
<section class="svc-menu" aria-labelledby="sm-title">
  <div class="wrap narrow">
    <h2 class="split" id="sm-title">${s.name} menu</h2>
    <ul class="mini-prices big" data-stagger>
      ${s.items.map((i) => `<li><a href="${pre2}book/?service=${i.id}"><span class="mp-name">${i.name}${i.popular ? ' <em>Most booked</em>' : ''}<small>${i.desc}</small></span><span class="mp-mins">${i.mins} min</span><strong>${i.addon ? '+' : ''}${money(i.price)}</strong></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>
<section class="chair" data-chair aria-labelledby="st-title">
  <div class="chair-sticky">
    <div class="wrap chair-grid">
      <div class="chair-img">${img(pre2, s.img, '', { sizes: '(max-width: 760px) 100vw, 45vw' })}</div>
      <div class="chair-copy">
        <h2 id="st-title">In the chair</h2>
        <p class="chair-count" aria-hidden="true"><span data-chair-num>1</span><span>/${s.steps.length}</span></p>
        <ol class="chair-steps">${s.steps.map((t) => `<li data-chair-step>${t}</li>`).join('')}</ol>
        <span class="chair-bar" aria-hidden="true"><i data-chair-bar></i></span>
      </div>
    </div>
  </div>
</section>
<section class="care" aria-labelledby="care-title">
  <div class="wrap">
    <h2 class="split" id="care-title">Make it last</h2>
    <ul class="icon-grid three">
      ${s.care.map((t, i) => `<li class="icon-card st" style="--i:${i}" data-tilt><div class="icon-img" data-tilt-target>${iconImg(pre2, icons[i] || 'care-oil')}</div><p>${t}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>
<section class="svc-looks" aria-label="Looks to try">
  <div class="wrap">
    ${reel(pre2, 'sl-title', 'Looks to try', rel.map((l) => lookCard(pre2, l)).join('\n'), `<a class="btn btn-ghost-dark" href="${pre2}gallery/">All designs</a>`)}
  </div>
</section>
<section class="faq-block" aria-labelledby="sf-title">
  <div class="wrap narrow">
    <h2 class="split" id="sf-title">${s.name} questions</h2>
    ${s.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n    ')}
  </div>
</section>
<section class="other-svcs">
  <div class="wrap">
    <h2 class="split">More services</h2>
    <ul class="svc-tiles" data-stagger>${others.map((o) => `<li><a href="${pre2}services/${o.slug}/"><div class="svt-img">${img(pre2, o.img, '', { sizes: '(max-width: 760px) 50vw, 25vw' })}</div><span class="svt-name">${o.name}</span><span class="svt-price">from ${money(fromPrice(o))}</span></a></li>`).join('')}</ul>
  </div>
</section>
${ctaBand(pre2)}`;
    page({
      out: `services/${s.slug}/index.html`, pre: pre2, current: 'services/', body: body2,
      title: `${s.title} | Nailhaus South Congress`,
      desc: s.answer.slice(0, 155).replace(/\s\S*$/, '') + '.',
      canonical: `services/${s.slug}/`,
      ogImage: `assets/img/${s.img}.webp`,
      ldList: [
        { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.answer, provider: { '@id': `${SITE}/#salon` }, areaServed: { '@type': 'City', name: 'Austin, TX' }, offers: s.items.map((i) => ({ '@type': 'Offer', name: i.name, price: i.price, priceCurrency: 'USD' })) },
        faqLd(s.faqs),
        crumbsLd([['Services', 'services/'], [s.name, `services/${s.slug}/`]]),
      ],
    });
  });
}

/* ---------- Gallery ---------- */
function buildGallery() {
  const pre = '../';
  const styles = ['All', ...new Set(looks.map((l) => l.style))];
  const seasons = ['Any season', 'Spring', 'Summer', 'Fall', 'Winter', 'All year'];
  const body = `${pageHero({ pre, img: 'lb-gallery-abstract', alt: 'Long almond nails with black and cobalt brushstrokes and silver chrome droplets', h1: 'Nail design gallery', lede: 'Hand-painted on South Congress. Tap a set to book it.', trail: [['Gallery', 'gallery/']], ctas: false })}
<section class="gallery" aria-labelledby="g-title">
  <div class="wrap">
    <h2 id="g-title" class="sr-only">Lookbook</h2>
    <div class="filters" role="group" aria-label="Filter designs">
      <fieldset class="seg" aria-label="Style">${styles.map((s, i) => `<label><input type="radio" name="f-style" value="${s}"${i === 0 ? ' checked' : ''}><span>${s}</span></label>`).join('')}</fieldset>
      <label class="select-field"><span class="sr-only">Season</span><select name="f-season" aria-label="Season">${seasons.map((s) => `<option>${s}</option>`).join('')}</select></label>
      <p class="count" aria-live="polite"><span data-count-shown>${looks.length}</span> designs</p>
    </div>
    <div class="look-grid masonry" data-looks data-stagger>
      ${looks.map((l) => lookCard(pre, l)).join('\n')}
    </div>
    <p class="empty" data-empty hidden>No designs match yet. Try another season, or ask your artist to create one.</p>
  </div>
</section>
${ctaBand(pre, 'Seen something you love?', 'Book the look, or bring your own reference.')}`;
  page({
    out: 'gallery/index.html', pre, current: 'gallery/', body,
    title: 'Nail Design Gallery | Chrome, French & Nail Art Ideas | Nailhaus Austin',
    desc: 'Browse nail designs hand-painted at Nailhaus in Austin: soap nails, micro French, mirror chrome, cat eye, tortoiseshell and Texas wildflower art. Filter by style and season.',
    canonical: 'gallery/',
    ogImage: 'assets/img/lb-mirror-chrome.webp',
    ldList: [crumbsLd([['Gallery', 'gallery/']]), { '@context': 'https://schema.org', '@type': 'ImageGallery', name: 'Nailhaus nail design gallery', image: looks.map((l) => ({ '@type': 'ImageObject', contentUrl: `${SITE}/assets/img/lb-${l.slug}.webp`, name: l.name, description: l.alt })) }],
    scripts: ['gallery.js'],
  });
}

/* ---------- About ---------- */
function buildAbout() {
  const pre = '../';
  const team = artists.filter((a) => a.id !== 'any');
  const standards = [
    ['icon-sterile', 'Autoclave sterilized', 'Pouches opened at your table.'],
    ['icon-gel', 'Gel only, no acrylic', 'Lighter nails, gentler removal.'],
    ['icon-brush', 'Licensed and salaried', 'Never paid per set, never rushed.'],
    ['icon-air', 'Fresh air at every table', 'Vents pull dust and fumes away.'],
  ];
  const body = `${pageHero({ pre, img: 'about-station', alt: 'White-oak manicure station with chrome lamp, steel tools on linen and sparkling water', h1: 'A nail studio built like an atelier', lede: `Four chairs on South Congress since ${biz.founded}.`, trail: [['About', 'about/']] })}
<section class="statement">
  <div class="wrap">
    <p class="scrub-text" data-scrub>We would rather do one set beautifully than three in a hurry. Longer appointments, sterilized tools opened in front of you, and prices you know before you sit down.</p>
  </div>
</section>
<section class="stats-band" aria-label="Nailhaus in numbers">
  <div class="wrap">
    <dl class="fig-row four" data-stagger>
      <div><dt>Open since</dt><dd>${biz.founded}</dd></div>
      <div><dt>Average rating</dt><dd><span data-count="${biz.rating}" data-dec="1">${biz.rating}</span></dd></div>
      <div><dt>Reviews</dt><dd><span data-count="${biz.reviewCount}">${biz.reviewCount}</span></dd></div>
      <div><dt>Day promise on gel</dt><dd><span data-count="7">7</span></dd></div>
    </dl>
  </div>
</section>
<section class="founder">
  <div class="wrap split-grid">
    <div class="split-img" data-clip>${img(pre, 'about-founder', 'Nailhaus founder in a black apron standing beside a manicure station', { sizes: '(max-width: 760px) 100vw, 50vw' }).replace('<img ', '<img data-parallax="50" ')}</div>
    <div>
      <h2 class="split">Why Vivian opened Nailhaus</h2>
      <p data-rise>Fifteen years in salons from Houston to London showed ${biz.founder} the same thing: great artists rushed through cheap, fast sets. Nailhaus does it the other way around.</p>
    </div>
  </div>
</section>
<section class="team" aria-labelledby="team-title">
  <div class="wrap">
    <h2 class="split" id="team-title">The artists</h2>
    <ul class="team-grid" data-stagger>
      ${team.map((a) => `<li class="artist" data-tilt>
        <div class="artist-img" data-tilt-target>${img(pre, 'team-' + a.id, `Portrait of ${a.name}, ${a.role.toLowerCase()} at Nailhaus`, { sizes: '(max-width: 600px) 50vw, 25vw' })}<p class="artist-bio">${a.bio}</p></div>
        <h3>${a.name}</h3>
        <p class="role">${a.role}</p>
        <a class="text-link" href="${pre}book/?artist=${a.id}">Book with ${a.name.split(' ')[0]}</a>
      </li>`).join('\n      ')}
    </ul>
  </div>
</section>
<section class="standards" data-tone="dark" aria-labelledby="std-title">
  <div class="wrap">
    <h2 class="split" id="std-title">Our studio standards</h2>
    <ul class="icon-grid" data-stagger>
      ${standards.map(([ic, t, d]) => `<li class="icon-card" data-tilt><div class="icon-img" data-tilt-target>${iconImg(pre, ic)}</div><h3>${t}</h3><p>${d}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>
${ctaBand(pre)}`;
  page({
    out: 'about/index.html', pre, current: 'about/', body,
    title: 'About Nailhaus | Boutique Nail Studio on South Congress, Austin',
    desc: `Meet Nailhaus, a boutique nail studio on South Congress in Austin since ${biz.founded}. Licensed, salaried artists, autoclave-sterilized tools and a 7-day promise on every gel set.`,
    canonical: 'about/', ldList: [bizLd(), crumbsLd([['About', 'about/']])],
  });
}

/* ---------- FAQ ---------- */
function buildFaq() {
  const pre = '../';
  const all = faqGroups.flatMap((g) => g.items);
  const body = `${pageHero({ pre, img: 'j-make-gel-last', alt: 'Hand with glossy cobalt gel nails applying cuticle oil', h1: 'Questions, answered', lede: `Still curious? Text us at ${biz.sms}.`, trail: [['FAQ', 'faq/']], ctas: false })}
<section class="faq-layout">
  <div class="wrap faq-grid">
    <nav class="faq-nav" aria-label="FAQ topics"><ul>${faqGroups.map((g, i) => `<li><a href="#faq-${i}">${g.name}<span>${g.items.length}</span></a></li>`).join('')}</ul></nav>
    <div class="faq-block">
      ${faqGroups.map((g, i) => `<div class="faq-group" id="faq-${i}"><h2 class="split">${g.name}</h2>
      ${g.items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ')}</div>`).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand(pre)}`;
  page({ out: 'faq/index.html', pre, current: 'faq/', body, title: 'Nail Salon FAQ | Gel, Extensions, Hygiene & Booking | Nailhaus Austin', desc: 'Answers about gel vs dip, extensions, sterilization, walk-ins, parking and prices at Nailhaus, a nail studio on South Congress in Austin, TX.', canonical: 'faq/', ldList: [faqLd(all), crumbsLd([['FAQ', 'faq/']])] });
}

/* ---------- Policy ---------- */
function buildPolicy() {
  const pre = '../';
  const figs = { Booking: '1 min', 'Card hold': '$20', 'Cancellations and changes': '24 h', 'Late arrivals': '15 min', 'Our 7-day promise': '7 days', 'Children and guests': '10+', Health: 'Rest', Payment: 'Tap' };
  const body = `${pageHero({ pre, img: 'hero-palette', alt: 'Nail polish bottles and swatches on travertine', h1: 'Booking policy', lede: 'Simple rules that keep the schedule fair.', trail: [['Booking Policy', 'booking-policy/']], ctas: false })}
<section class="policy">
  <div class="wrap">
    <dl class="policy-tiles" data-stagger>
      ${policies.map(([t, d]) => `<div class="${t.includes('promise') ? 'hl' : ''}"><span class="pt-fig" aria-hidden="true">${figs[t] || ''}</span><dt>${t}</dt><dd>${d}</dd></div>`).join('\n      ')}
    </dl>
    <p class="fine">Last updated November 2026. Questions? Call ${biz.phone} or email ${biz.email}.</p>
  </div>
</section>
${ctaBand(pre)}`;
  page({ out: 'booking-policy/index.html', pre, current: '', body, title: 'Booking & Cancellation Policy | Nailhaus Nail Studio Austin', desc: 'Nailhaus booking policy: 24-hour cancellation, $20 card hold for long and Saturday appointments, 15-minute late window and a free 7-day fix on gel and extensions.', canonical: 'booking-policy/', ldList: [crumbsLd([['Booking Policy', 'booking-policy/']])] });
}

/* ---------- Contact ---------- */
function buildContact() {
  const pre = '../';
  const body = `${pageHero({ pre, img: 'hero-storefront', alt: 'Nailhaus storefront with limestone facade on South Congress Avenue', h1: 'Visit the studio', lede: 'Free parking behind the building.', trail: [['Contact', 'contact/']], ctas: false })}
<section class="reach" aria-label="Ways to reach us">
  <div class="wrap">
    <ul class="reach-tiles" data-stagger>
      <li><a href="tel:${biz.phoneE164}"><span class="rt-label">Call</span><span class="rt-val">${biz.phone}</span></a></li>
      <li><div><span class="rt-label">Text</span><span class="rt-val">${biz.sms}</span></div></li>
      <li><a href="mailto:${biz.email}"><span class="rt-label">Email</span><span class="rt-val rt-email">${biz.email}</span></a></li>
    </ul>
  </div>
</section>
<section class="visit-info">
  <div class="wrap visit-grid2">
    <div>
      <h2 class="split">${biz.street.split(',')[0]}</h2>
      <p class="addr" data-rise>${biz.street}, Austin, TX ${biz.zip}</p>
      <p class="fine" data-rise>${biz.parking}</p>
    </div>
    <table class="hours" data-rise><caption class="sr-only">Opening hours</caption><tbody>${biz.hours.map(([d, h]) => `<tr data-day="${d}"><th scope="row">${d}</th><td>${h}</td></tr>`).join('')}</tbody></table>
  </div>
</section>
<section class="contact">
  <div class="wrap contact-grid">
    <div>
      <h2 class="split">Send a message</h2>
      <p data-rise>Groups, events and gift cards. For one appointment, <a href="${pre}book/">book online</a>.</p>
    </div>
    <div class="contact-form">
      <form data-demo novalidate>
        <div class="field"><label for="c-name">Name</label><input id="c-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="c-topic">Topic</label><select id="c-topic" name="topic"><option>General question</option><option>Group or bridal booking</option><option>Private event</option><option>Gift cards</option><option>Careers</option></select></div>
        <div class="field"><label for="c-msg">Message</label><textarea id="c-msg" name="message" rows="5" required></textarea></div>
        <button class="btn btn-primary" type="submit">Send message</button>
        <p class="form-note" role="status" hidden>Thank you. This is a demo form, so nothing was sent, but a real studio would reply within one business day.</p>
      </form>
    </div>
  </div>
</section>`;
  page({ out: 'contact/index.html', pre, current: 'contact/', body, title: 'Contact Nailhaus | Nail Salon at 1611 S Congress Ave, Austin TX', desc: `Nailhaus nail studio, ${biz.street}, Austin TX ${biz.zip}. Call ${biz.phone}. Open Tuesday to Sunday with free parking behind the building.`, canonical: 'contact/', ldList: [bizLd(), crumbsLd([['Contact', 'contact/']])] });
}

/* ---------- Book ---------- */
function buildBook() {
  const pre = '../';
  const data = { services: services.map((s) => ({ slug: s.slug, name: s.name, items: s.items.filter((i) => !i.addon) })).filter((s) => s.items.length), addons: [...addons, { id: 'editorial', name: 'Editorial Art Set', price: 35, mins: 30 }], artists, looks: looks.map((l) => ({ slug: l.slug, name: l.name, service: l.service })), palette: palette.map((c) => ({ id: c.id, name: c.name })), finishes, shapes, hours: biz.hours };
  const body = `<section class="book">
  <div class="wrap book-grid">
    <div class="book-main">
      ${crumbs(pre, [['Book', 'book/']])}
      <h1>Book your appointment</h1>
      <p class="lede">Four quick steps. You will get a text to confirm.</p>
      <ol class="book-progress" aria-label="Booking steps">
        <li data-prog="1" aria-current="step">Service</li><li data-prog="2">Artist</li><li data-prog="3">Time</li><li data-prog="4">Details</li>
      </ol>
      <form class="book-form" data-book novalidate>
        <fieldset data-step="1">
          <legend>Choose your service</legend>
          <div class="svc-tabs" data-svc-tabs></div>
          <div class="svc-options" data-svc-options></div>
          <h3>Add-ons</h3>
          <div class="addon-list" data-addons></div>
          <p class="inspo" data-inspo hidden></p>
        </fieldset>
        <fieldset data-step="2" hidden>
          <legend>Choose your artist</legend>
          <div class="artist-list" data-artists></div>
        </fieldset>
        <fieldset data-step="3" hidden>
          <legend>Pick a day and time</legend>
          <div class="day-strip" data-days role="radiogroup" aria-label="Day"></div>
          <div class="time-grid" data-times role="radiogroup" aria-label="Time"></div>
        </fieldset>
        <fieldset data-step="4" hidden>
          <legend>Your details</legend>
          <div class="field"><label for="b-name">Full name</label><input id="b-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="b-phone">Mobile number</label><input id="b-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required></div>
          <div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" autocomplete="email"></div>
          <div class="field"><label for="b-notes">Anything we should know? <span class="opt">(optional)</span></label><textarea id="b-notes" name="notes" rows="3" placeholder="Inspiration, nail concerns, accessibility needs"></textarea></div>
          <label class="check"><input type="checkbox" name="policy" required> I agree to the <a href="${pre}booking-policy/" target="_blank" rel="noopener">booking policy</a>, including 24-hour cancellation.</label>
        </fieldset>
        <div class="book-nav">
          <button class="btn btn-ghost-dark" type="button" data-back hidden>Back</button>
          <button class="btn btn-primary" type="button" data-next>Continue</button>
        </div>
        <p class="form-error" role="alert" data-error></p>
      </form>
      <div class="book-done" data-done hidden tabindex="-1">
        <h2>You are booked. See you soon.</h2>
        <p data-done-summary></p>
        <p class="fine">This is a demo booking flow, so no appointment was created and nothing was sent.</p>
        <a class="btn btn-ghost-dark" href="${pre}">Back to home</a>
      </div>
    </div>
    <aside class="book-summary" aria-label="Your appointment">
      <h2>Your appointment</h2>
      <dl data-summary>
        <div><dt>Service</dt><dd data-sum-service>Not selected</dd></div>
        <div><dt>Add-ons</dt><dd data-sum-addons>None</dd></div>
        <div><dt>Artist</dt><dd data-sum-artist>First available</dd></div>
        <div><dt>When</dt><dd data-sum-when>Not selected</dd></div>
      </dl>
      <p class="sum-total"><span>Estimated total</span><strong data-sum-total>$0</strong></p>
      <p class="sum-time" data-sum-mins>0 min</p>
      <p class="fine">${biz.street}, Austin. Free parking behind the building. Pay after your visit.</p>
    </aside>
  </div>
  <script type="application/json" id="book-data">${JSON.stringify(data)}</script>
</section>`;
  page({ out: 'book/index.html', pre, current: '', body, overHero: false, sticky: false, title: 'Book a Nail Appointment Online | Nailhaus South Congress, Austin', desc: 'Book a manicure, pedicure, gel, extensions or nail art at Nailhaus in Austin. Choose your service, artist and time online in under a minute.', canonical: 'book/', ldList: [crumbsLd([['Book', 'book/']])], scripts: ['book.js'] });
}

/* ---------- Journal ---------- */
function buildJournal() {
  const pre = '../';
  const [lead, ...rest] = articles;
  const body = `${pageHero({ pre, img: 'j-summer-colors', alt: 'Hand with butter yellow nails holding an iced coffee on a sunny patio', h1: 'The Journal', lede: 'Care, trends and honest advice from our artists.', trail: [['Journal', 'journal/']], ctas: false })}
<section class="journal-list">
  <div class="wrap">
    <article class="j-lead">
      <a class="j-img" href="${pre}journal/${lead.slug}/" tabindex="-1" aria-hidden="true" data-clip>${img(pre, lead.img, lead.alt, { sizes: '(max-width: 760px) 100vw, 60vw' }).replace('<img ', '<img data-parallax="40" ')}</a>
      <div>
        <p class="j-meta">${lead.date} &middot; ${lead.mins} min read</p>
        <h2 class="split"><a href="${pre}journal/${lead.slug}/">${lead.title}</a></h2>
        <a class="btn btn-ghost-dark" href="${pre}journal/${lead.slug}/" data-rise>Read the article</a>
      </div>
    </article>
    <div class="j-rest" data-stagger>
    ${rest.map((a) => `<article class="j-card2">
      <a class="j-img" href="${pre}journal/${a.slug}/" tabindex="-1" aria-hidden="true">${img(pre, a.img, a.alt, { sizes: '(max-width: 760px) 100vw, 45vw' })}</a>
      <p class="j-meta">${a.date} &middot; ${a.mins} min read</p>
      <h2><a href="${pre}journal/${a.slug}/">${a.title}</a></h2>
    </article>`).join('\n    ')}
    </div>
  </div>
</section>
${ctaBand(pre)}`;
  page({ out: 'journal/index.html', pre, current: 'journal/', body, title: 'Nail Care Journal | Tips & Trends from Nailhaus Austin', desc: 'Nail care advice and trend reports from Austin nail artists: gel vs dip, summer colors and how to make a gel manicure last.', canonical: 'journal/', ldList: [crumbsLd([['Journal', 'journal/']])] });

  articles.forEach((a) => {
    const pre2 = '../../';
    const body2 = `<div class="read-bar" aria-hidden="true"><i data-read-bar></i></div>
<article class="article">
  <header class="article-head">
    <div class="wrap narrow">
      ${crumbs(pre2, [['Journal', 'journal/'], [a.title, `journal/${a.slug}/`]])}
      <h1 class="split">${a.title}</h1>
      <p class="j-meta">By ${a.author} &middot; <time datetime="${a.iso}">${a.date}</time> &middot; ${a.mins} min read</p>
    </div>
  </header>
  <figure class="article-fig wrap"><div class="af-frame">${img(pre2, a.img, a.alt, { sizes: '(max-width: 1100px) 100vw, 1100px', eager: true }).replace('<img ', '<img data-parallax="50" ')}</div></figure>
  <div class="wrap narrow article-body">
    <aside class="tldr"><h2>In short</h2><p>${a.tldr}</p></aside>
    ${a.body}
    <div class="article-cta"><p>Want an artist's opinion on your nails?</p><a class="btn btn-primary" href="${pre2}book/">Book Your Appointment</a></div>
  </div>
</article>
<section class="other-svcs"><div class="wrap"><h2 class="split">Keep reading</h2><ul class="svc-tiles two" data-stagger>${articles.filter((o) => o.slug !== a.slug).map((o) => `<li><a href="${pre2}journal/${o.slug}/"><div class="svt-img">${img(pre2, o.img, '', { sizes: '(max-width: 760px) 50vw, 40vw' })}</div><span class="svt-name">${o.title}</span><span class="svt-price">${o.mins} min</span></a></li>`).join('')}</ul></div></section>`;
    page({
      out: `journal/${a.slug}/index.html`, pre: pre2, current: 'journal/', body: body2, overHero: false,
      title: `${a.title} | Nailhaus Journal`, desc: a.desc, canonical: `journal/${a.slug}/`, ogImage: `assets/img/${a.img}.webp`,
      ldList: [
        { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.desc, image: `${SITE}/assets/img/${a.img}.webp`, datePublished: a.iso, dateModified: a.iso, author: { '@type': 'Person', name: a.author, jobTitle: 'Nail artist' }, publisher: { '@id': `${SITE}/#salon` }, mainEntityOfPage: `${SITE}/journal/${a.slug}/` },
        crumbsLd([['Journal', 'journal/'], [a.title, `journal/${a.slug}/`]]),
      ],
    });
  });
}

function buildMeta() {
  const urls = ['', 'services/', ...services.map((s) => `services/${s.slug}/`), 'gallery/', 'about/', 'faq/', 'booking-policy/', 'contact/', 'book/', 'journal/', ...articles.map((a) => `journal/${a.slug}/`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>2026-12-09</lastmod></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  write('assets/img/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#101113"/><path d="M32 10c9 0 14 10 14 24s-6 22-14 22-14-8-14-22 5-24 14-24z" fill="#7e1526"/><path d="M27 20c2-4 5-5 7-5" stroke="#f2f1ee" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/></svg>`);
}

buildHome();
buildServices();
buildGallery();
buildAbout();
buildFaq();
buildPolicy();
buildContact();
buildBook();
buildJournal();
buildMeta();
