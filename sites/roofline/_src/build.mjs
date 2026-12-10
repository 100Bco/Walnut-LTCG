// Builds the Roofline static site from shared partials + page content.
// Run: node _src/build.mjs  (from sites/roofline)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { biz, services, areas, projects, articles, faqs, reviews, moreReviews, materials, team, processSteps, geo } from './content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.rooflineatx.com';

const ROOF_PATH = 'M0 8 L18 8 L38 1 L58 8 L100 8';
const wordmark = (tag = 'span', extra = '') => `<${tag} class="wordmark"${extra}><svg viewBox="0 0 100 9" preserveAspectRatio="none" aria-hidden="true"><path d="${ROOF_PATH}"/></svg>ROOFLINE</${tag}>`;

const NAV = [
  ['about/', 'About'],
  ['services/', 'Services'],
  ['projects/', 'Projects'],
  ['service-areas/', 'Service Areas'],
  ['learn/', 'Learn'],
  ['faq/', 'FAQ'],
  ['contact/', 'Contact'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fonts() {
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Inter:wght@400;500;600;700&display=swap">`;
}

const orgLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'RoofingContractor',
  '@id': `${SITE}/#business`,
  name: biz.name,
  alternateName: 'Roofline',
  url: `${SITE}/`,
  logo: `${SITE}/assets/img/logo.png`,
  image: `${SITE}/assets/layers/s6-scene-3840.webp`,
  telephone: biz.phoneE164,
  email: biz.email,
  priceRange: '$$',
  foundingDate: String(biz.founded),
  address: {
    '@type': 'PostalAddress',
    streetAddress: biz.street,
    addressLocality: 'Austin',
    addressRegion: 'TX',
    postalCode: biz.zip,
    addressCountry: 'US',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 30.2462, longitude: -97.7714 },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:00', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '14:00' },
  ],
  areaServed: areas.map((a) => ({ '@type': 'City', name: `${a.name}, TX` })),
  aggregateRating: { '@type': 'AggregateRating', ratingValue: biz.rating, reviewCount: biz.reviewCount },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Roofing services',
    itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name } })),
  },
});

const crumbsLd = (trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}/${url}` })),
});

const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;

function head({ title, desc, canonical, pre, css = [], ldList = [], ogImage = 'assets/layers/s6-scene-3840.webp' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${canonical}">
<meta name="theme-color" content="#15191d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(biz.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${canonical}">
<meta property="og:image" content="${SITE}/${ogImage}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="US-TX">
<meta name="geo.placename" content="Austin">
<link rel="icon" href="${pre}assets/img/favicon.svg" type="image/svg+xml">
${fonts()}
<link rel="stylesheet" href="${pre}assets/css/site.css">
${css.map((c) => `<link rel="stylesheet" href="${pre}assets/css/${c}">`).join('\n')}
${ldList.map(ld).join('\n')}
</head>`;
}

function menuPanel(pre) {
  return `<div class="menu-panel" id="menu-panel" role="dialog" aria-modal="true" aria-label="Site menu">
  <div class="menu-top">
    <a href="${pre}" aria-label="Roofline home">${wordmark()}</a>
    <button class="menu-toggle" style="display:inline-flex" type="button" data-menu-close>Close</button>
  </div>
  <ul>
    <li><a href="${pre}">Home</a></li>
    ${NAV.map(([u, n]) => `<li><a href="${pre}${u}">${n}</a></li>`).join('\n    ')}
  </ul>
  <div class="menu-foot">
    <a href="tel:${biz.phoneE164}">${biz.phone}</a>
    <span>${biz.hoursShort}</span>
    <button class="btn btn-primary" type="button" data-open="estimate-dialog">Get a Free Estimate</button>
  </div>
</div>`;
}

const serviceOptions = () => services.map((s) => `<option value="${s.slug}">${s.name}</option>`).join('');

function dialogs() {
  return `<dialog class="sheet" id="estimate-dialog" aria-labelledby="estimate-title">
  <div class="sheet-inner">
    <div class="sheet-head"><h2 id="estimate-title">Get a free estimate</h2><button class="sheet-close" type="button" data-close aria-label="Close">&times;</button></div>
    <p class="sheet-sub">Tell us about your roof. A project manager will call within one business day to set a time.</p>
    <form data-demo novalidate>
      <div class="form-grid">
        <div class="field"><label for="e-name">Full name</label><input id="e-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="e-phone">Phone</label><input id="e-phone" name="phone" type="tel" autocomplete="tel" required></div>
        <div class="field full"><label for="e-email">Email</label><input id="e-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field full"><label for="e-address">Property address</label><input id="e-address" name="address" autocomplete="street-address" required></div>
        <div class="field full"><label for="e-service">What do you need?</label><select id="e-service" name="service">${serviceOptions()}<option value="not-sure">Not sure yet</option></select></div>
        <div class="field full"><label for="e-msg">Anything we should know?</label><textarea id="e-msg" name="message" placeholder="Leak over the garage, roof is about 18 years old..."></textarea></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Request my estimate <span class="arrow" aria-hidden="true">&rarr;</span></button></div>
      <p class="form-note">No pressure, no obligation. We never share your information.</p>
      <div class="form-success" role="status"><h3>Thanks, we have it.</h3><p>A Roofline project manager will call you within one business day. Roof actively leaking? Call ${biz.phone} for same-day tarping.</p><button class="btn btn-ghost-dark" type="button" data-close>Close</button></div>
    </form>
  </div>
</dialog>
<dialog class="sheet" id="inspection-dialog" aria-labelledby="inspection-title">
  <div class="sheet-inner">
    <div class="sheet-head"><h2 id="inspection-title">Schedule an inspection</h2><button class="sheet-close" type="button" data-close aria-label="Close">&times;</button></div>
    <p class="sheet-sub">Free, about 45 minutes, with a photo report in your inbox within 24 hours.</p>
    <form data-demo novalidate>
      <div class="form-grid">
        <div class="field"><label for="i-name">Full name</label><input id="i-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="i-phone">Phone</label><input id="i-phone" name="phone" type="tel" autocomplete="tel" required></div>
        <div class="field full"><label for="i-address">Property address</label><input id="i-address" name="address" autocomplete="street-address" required></div>
        <div class="field"><label for="i-date">Preferred day</label><input id="i-date" name="date" type="date" required></div>
        <div class="field"><label for="i-time">Time window</label><select id="i-time" name="time"><option>Morning (8 to 11)</option><option>Midday (11 to 2)</option><option>Afternoon (2 to 5)</option></select></div>
        <div class="field full"><label for="i-reason">Reason for the visit</label><select id="i-reason" name="reason"><option>Recent hail or wind storm</option><option>Active leak</option><option>Buying or selling a home</option><option>Roof is getting old</option><option>Insurance renewal</option><option>Other</option></select></div>
      </div>
      <div class="form-actions"><button class="btn btn-primary" type="submit">Book my inspection <span class="arrow" aria-hidden="true">&rarr;</span></button></div>
      <p class="form-note">We confirm by text the day before, with your inspector's name and photo.</p>
      <div class="form-success" role="status"><h3>You're on the schedule.</h3><p>We'll text you to confirm the exact time. Questions before then? Call ${biz.phone}.</p><button class="btn btn-ghost-dark" type="button" data-close>Close</button></div>
    </form>
  </div>
</dialog>`;
}

function siteHeader(pre, current, overHero = true) {
  return `<header class="site-header${overHero ? ' over-hero' : ''}">
  <a href="${pre}" aria-label="Roofline home">${wordmark()}</a>
  <nav aria-label="Primary">
    ${NAV.map(([u, n]) => `<a href="${pre}${u}"${u === current ? ' aria-current="page"' : ''}>${n}</a>`).join('\n    ')}
  </nav>
  <div class="header-actions">
    <button class="btn btn-primary" type="button" data-open="estimate-dialog">Get a Free Estimate</button>
    <button class="menu-toggle" type="button" data-menu-open aria-expanded="false" aria-controls="menu-panel">Menu</button>
  </div>
</header>`;
}

function footer(pre) {
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        ${wordmark()}
        <p>Roof replacement, repair, and storm restoration for homes across Austin and Central Texas since ${biz.founded}.</p>
      </div>
      <div>
        <h3>Services</h3>
        <ul>${services.map((s) => `<li><a href="${pre}services/#${s.slug}">${s.name}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Company</h3>
        <ul>${NAV.filter(([u]) => u !== 'services/').map(([u, n]) => `<li><a href="${pre}${u}">${n}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Visit or call</h3>
        <address style="font-style:normal">
          <p style="margin:0 0 .75rem">${biz.street}<br>Austin, TX ${biz.zip}</p>
          <p style="margin:0 0 .25rem"><a href="tel:${biz.phoneE164}">${biz.phone}</a></p>
          <p style="margin:0 0 .75rem"><a href="mailto:${biz.email}">${biz.email}</a></p>
          <p style="margin:0">${biz.hoursShort}</p>
        </address>
      </div>
    </div>
    <div class="footer-base">
      <span>&copy; ${new Date().getFullYear()} ${biz.name}. Sample website for demonstration.</span>
      <span>Serving Austin, Round Rock, Cedar Park, Georgetown, Lakeway and more</span>
    </div>
  </div>
</footer>`;
}

function shell({ pre, current, title, desc, canonical, css = [], ldList = [], body, overHero = true, ogImage }) {
  return `${head({ title, desc, canonical, pre, css: ['pages.css', ...css], ldList, ogImage })}
<body>
<a class="skip-link" href="#main">Skip to content</a>
${siteHeader(pre, current, overHero)}
${menuPanel(pre)}
<main id="main">
${body}
</main>
${footer(pre)}
${dialogs()}
<script src="${pre}assets/js/site.js" defer></script>
<script src="${pre}assets/js/motion.js" defer></script>
</body>
</html>
`;
}

const img = (pre, name, alt, { sizes = '100vw', eager = false, cls = '', w = 1600, h = 1067, extra = '' } = {}) =>
  `<img${cls ? ` class="${cls}"` : ''} src="${pre}assets/img/${name}.webp" srcset="${pre}assets/img/${name}-960.webp 960w, ${pre}assets/img/${name}.webp 1600w" sizes="${sizes}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} width="${w}" height="${h}"${extra}>`;
const icon = (pre, name, alt = '') => `<img src="${pre}assets/img/${name}.webp" alt="${esc(alt)}" loading="lazy" width="640" height="640">`;
const teamImg = (pre, id, alt) => `<img src="${pre}assets/img/team-${id}.webp" srcset="${pre}assets/img/team-${id}-960.webp 640w, ${pre}assets/img/team-${id}.webp 1200w" sizes="(max-width: 700px) 50vw, 25vw" alt="${esc(alt)}" loading="lazy" width="1200" height="1500">`;

function pageHero({ pre, img: im, alt, h1, lede, trail, cta = true }) {
  const crumbs = trail
    ? `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${pre}">Home</a>${trail.map(([n, u]) => `<span aria-hidden="true">/</span>${u ? `<a href="${pre}${u}">${n}</a>` : `<span aria-current="page">${n}</span>`}`).join('')}</nav>`
    : '';
  return `<section class="page-hero">
  <div class="hero-media">${img(pre, im, alt, { eager: true, cls: 'hero-img' })}</div>
  <div class="wrap">
    ${crumbs}
    <h1 class="wsplit">${h1}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ''}
    ${cta ? `<button class="btn btn-primary" type="button" data-open="estimate-dialog">Get a Free Estimate <span class="arrow" aria-hidden="true">&rarr;</span></button>` : ''}
  </div>
</section>`;
}

function ctaBand(pre, { h = 'Not sure what your roof needs?', p = 'Free inspection, photo report in 24 hours.', img: im = 's6-scene-3840', tone = 'dark' } = {}) {
  const src = im.includes('scene') ? `${pre}assets/layers/${im}.webp` : `${pre}assets/img/${im}.webp`;
  return `<section class="cta-band" data-tone="${tone}">
  <div class="cta-media"><img src="${src}" alt="" loading="lazy" data-parallax="70"></div>
  <div class="wrap" data-rise>
    <h2 class="wsplit">${h}</h2>
    <p>${p}</p>
    <div class="actions">
      <button class="btn btn-primary" type="button" data-open="inspection-dialog">Schedule an Inspection <span class="arrow" aria-hidden="true">&rarr;</span></button>
      <a class="btn btn-ghost-light" href="tel:${biz.phoneE164}">Call ${biz.phone}</a>
    </div>
  </div>
</section>`;
}

function materialCards(pre) {
  return `<div class="mat-grid" data-stagger>
    ${materials.map((m) => `<article class="mat" data-tilt>
      <div class="mat-img" data-tilt-target>${icon(pre, m.img, m.alt)}</div>
      <h3>${m.name}</h3>
      <p class="mat-tag">${m.tag}</p>
      <div class="life" aria-hidden="true"><span style="--w:${(m.max / 60).toFixed(3)}"></span></div>
      <p class="life-l"><strong>${m.years}</strong> years</p>
      <p class="mat-cost">${m.cost}</p>
    </article>`).join('\n    ')}
  </div>`;
}

function areaMap(pre, base) {
  const X = (lon) => (lon + 98.22) * 865, Y = (lat) => (30.72 - lat) * 1000;
  const ax = X(geo.austin[1]), ay = Y(geo.austin[0]);
  const left = new Set(['leander', 'lakeway', 'bee-cave', 'west-lake-hills']);
  const pins = areas.map((a, i) => {
    const [la, lo] = geo[a.slug];
    const x = X(lo), y = Y(la), hq = a.slug === 'austin', l = left.has(a.slug);
    return `<a class="pin${hq ? ' hq' : ''}" href="${base}#${a.slug}" style="--i:${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hq ? 11 : 7}"/><text x="${(x + (l ? -13 : 13)).toFixed(1)}" y="${(y + 5 + (a.slug === 'bee-cave' ? -6 : a.slug === 'west-lake-hills' ? 8 : 0)).toFixed(1)}"${l ? ' text-anchor="end"' : ''}>${a.name}</text></a>`;
  }).join('');
  return `<figure class="area-map" data-map>
  <svg viewBox="40 40 640 740" role="img" aria-label="Map of the ${areas.length} cities Roofline serves around Austin">
    <circle class="ring" cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="217"/>
    <circle class="ring" cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="435"/>
    <text class="ring-l" x="${(ax - 160).toFixed(1)}" y="${(ay - 160).toFixed(1)}" text-anchor="end">15 mi</text>
    <text class="ring-l" x="${(ax - 312).toFixed(1)}" y="${(ay - 312).toFixed(1)}" text-anchor="end">30 mi</text>
    ${pins}
  </svg>
</figure>`;
}

const stars = '<span class="stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>';

function homePage() {
  const pre = '';
  const layer = (n, kind, alt = '') => `<img class="layer z-${kind}" src="assets/layers/s${n}-${kind}-3840.webp" alt="${esc(alt)}" width="3840" height="2160"${n > 2 ? ' loading="eager"' : ''}>`;
  const scenes = [
    { n: 1, fx: 0.5, mid: 1.22, header: 'dark', layers: ['scene', 'mid', 'near'], title: true, alt: 'Modern Texas Hill Country farmhouse with a charcoal standing-seam metal roof at sunset' },
    { n: 2, fx: 0.74, header: 'dark', layers: ['scene', 'mid', 'near'], alt: 'Hailstorm over an older Austin home with a worn shingle roof' },
    { n: 3, fx: 0.66, header: 'light', layers: ['scene', 'mid', 'near'], alt: 'Roof inspector photographing shingles on an Austin home' },
    { n: 4, fx: 0.55, header: 'light', layers: ['scene', 'mid'], alt: 'Metal, shingle, clay tile and copper roofing samples on a workbench' },
    { n: 5, fx: 0.62, header: 'light', layers: ['scene', 'near'], alt: 'Roofing crew installing standing-seam metal panels at golden hour' },
    { n: 6, fx: 0.5, header: 'dark', layers: ['scene', 'mid', 'near'], alt: 'Finished limestone farmhouse with a new metal roof at blue hour' },
  ];
  const sceneHtml = scenes.map((s) => `<div class="scene" data-fx="${s.fx}" data-mid-scale="${s.mid || 1}" data-header="${s.header}">
    <div class="frame">
      ${s.layers.map((k) => (k === 'scene' ? layer(s.n, k, s.alt) : layer(s.n, k))).join('\n      ')}
      ${s.title ? '<p class="cover-title" aria-hidden="true">ROOFLINE</p>' : ''}
    </div>
  </div>`).join('\n  ');

  const est = `<button class="btn btn-primary" type="button" data-open="estimate-dialog">Get a Free Estimate <span class="arrow" aria-hidden="true">&rarr;</span></button>`;
  const insp = (cls = 'btn-ghost-light') => `<button class="btn ${cls}" type="button" data-open="inspection-dialog">Schedule an Inspection</button>`;

  const copy = `
  <section class="copy copy-c1 dark" aria-labelledby="c1">
    <h1 id="c1" class="sr-only">Roofline: roof replacement, repair and storm restoration in Austin, Texas</h1>
    <p>Austin roofs built for what Texas throws at them. Replacement, repair, and storm work from a crew that picks up the phone.</p>
    <div class="actions">${est}<a class="btn btn-ghost-dark" href="services/">Explore Our Services</a></div>
  </section>
  <section class="copy copy-c2 light" aria-labelledby="c2">
    <h2 id="c2">Hail, heat, and a 20-year-old roof</h2>
    <p>Central Texas roofs take spring hail, 105&deg; August afternoons, and gusty fronts all year. A small leak at the flashing today becomes stained drywall and soft decking by fall.</p>
    <div class="actions"><a class="btn btn-ghost-light" href="learn/hail-damage-signs/">Signs of hail damage</a></div>
  </section>
  <section class="copy copy-c3 dark" aria-labelledby="c3">
    <h2 id="c3">We get on the roof before we quote</h2>
    <p>Every free inspection covers shingles, flashing, vents, decking, gutters, and the attic. You get a photo report within 24 hours that separates what needs fixing now from what can wait.</p>
    <div class="actions">${insp('btn-primary')}</div>
  </section>
  <section class="copy copy-c4 dark" aria-labelledby="c4">
    <h2 id="c4">Metal, shingle, or tile. See the tradeoffs first.</h2>
    <p>We bring real samples to your kitchen table and price two or three options side by side, so you can weigh lifespan, heat, hail rating, and budget before you sign anything.</p>
    <div class="actions"><a class="btn btn-primary" href="services/">Explore Our Services</a></div>
  </section>
  <section class="copy copy-c5 dark" aria-labelledby="c5">
    <h2 id="c5">A crew that cleans up like guests</h2>
    <p>Our own trained crews, not day labor. Most Austin homes are done in one to three days, with a magnetic sweep for nails and a text update from your project manager every evening.</p>
  </section>
  <section class="copy copy-c6 light" aria-labelledby="c6">
    <h2 id="c6">Your roof, done right.</h2>
    <p>Start with a free inspection. If your roof still has good years left, we will tell you that too.</p>
    <div class="actions">${est}${insp()}</div>
    <p class="meta"><a href="tel:${biz.phoneE164}">${biz.phone}</a> &middot; Austin and ${areas.length - 1} nearby cities</p>
  </section>`;

  const allReviews = [...reviews, ...moreReviews];
  const revCards = (hidden) => allReviews.map((r) => `<blockquote class="rq"${hidden ? ' aria-hidden="true"' : ''}>${stars}<p>&ldquo;${r.text}&rdquo;</p><cite>${r.name}, ${r.city}</cite></blockquote>`).join('');
  const roofSteps = [
    ['Solid decking', 'Soft plywood swapped at a fixed price per sheet.'],
    ['Ice and water shield', 'Sealed eaves and valleys, where leaks start.'],
    ['Synthetic underlayment', 'A second waterproof layer under everything.'],
    ['Standing-seam panels', 'Roll-formed on site. No horizontal seams.'],
    ['Copper trim and ridge', 'Drip edge and ridge vent close the system.'],
  ];

  const below = `
<div class="after">
  <section class="hs" data-hscroll data-tone="dark" aria-labelledby="svc-h">
    <div class="hs-sticky">
      <div class="wrap hs-head"><h2 id="svc-h" class="wsplit">Six ways we keep you dry</h2><a class="text-link" href="services/">All services &rarr;</a></div>
      <div class="hs-track" data-hs-track>
        ${services.map((s, i) => `<a class="hs-card" href="services/#${s.slug}">
          <div class="hs-img">${img(pre, s.img, s.alt, { sizes: '(max-width: 760px) 80vw, 34vw' })}</div>
          <div class="hs-meta"><span class="hs-n">0${i + 1}</span><h3>${s.name}</h3><p>${s.tag}</p><span class="hs-price">${s.price}</span></div>
        </a>`).join('\n        ')}
      </div>
      <div class="wrap hs-bar" aria-hidden="true"><span data-hs-bar></span></div>
    </div>
  </section>

  <section class="layers" data-roof3d data-tone="light" aria-labelledby="layers-h">
    <div class="layers-sticky">
      <div class="layers-stage" data-roof-stage>
        <canvas aria-label="3D roof section that assembles layer by layer" role="img"></canvas>
        <img class="layers-fallback" src="assets/img/svc-metal-960.webp" alt="Standing-seam metal roof with copper drip edge" loading="lazy">
        <p class="layers-hint" aria-hidden="true">Drag to turn</p>
      </div>
      <div class="layers-copy">
        <h2 id="layers-h" class="wsplit">What goes under a Roofline roof</h2>
        <p class="layers-count" aria-hidden="true"><span data-roof-num>1</span> / ${roofSteps.length}</p>
        <ol class="layers-steps">
          ${roofSteps.map(([h, t]) => `<li data-roof-step><h3>${h}</h3><p>${t}</p></li>`).join('\n          ')}
        </ol>
        <div class="layers-bar" aria-hidden="true"><span data-roof-bar></span></div>
      </div>
    </div>
  </section>

  <section class="stats-band" data-tone="dark" aria-label="Roofline in numbers">
    <div class="wrap fig-row four" data-stagger>
      <div><span class="fig"><span data-count="3100">3,100</span>+</span><span class="lbl">Roofs since ${biz.founded}</span></div>
      <div><span class="fig"><span data-count="10">10</span> yr</span><span class="lbl">Workmanship warranty</span></div>
      <div><span class="fig"><span data-count="24">24</span> h</span><span class="lbl">Photo report</span></div>
      <div><span class="fig"><span data-count="4.9" data-dec="1">4.9</span></span><span class="lbl">From ${biz.reviewCount} reviews</span></div>
    </div>
  </section>

  <section class="section mats" data-tone="light" aria-labelledby="mat-h">
    <div class="wrap">
      <div class="head-row"><h2 id="mat-h" class="wsplit">Pick your roof</h2><a class="text-link" href="learn/metal-vs-shingle/">Metal vs. shingle &rarr;</a></div>
      ${materialCards(pre)}
    </div>
  </section>

  <section class="zoom" data-zoom data-tone="dark" aria-labelledby="proj-h">
    <div class="zoom-sticky">
      <div class="wrap zoom-head" data-zoom-head><h2 id="proj-h">Recent roofs around Austin</h2><a class="text-link" href="projects/">Every project &rarr;</a></div>
      <div class="wrap zoom-grid">
        ${projects.map((p, i) => `<a class="zoom-tile${i === 1 ? ' zoom-hero' : ''}" href="projects/"${i === 1 ? ' data-zoom-hero' : ''}>
          <span class="zt-in">${img(pre, p.img, p.alt, { sizes: '(max-width: 760px) 100vw, 34vw' })}</span>
          <span class="zt-cap"><strong>${p.title}</strong>${p.where}</span>
        </a>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="revs" data-tone="light" aria-labelledby="rev-h">
    <div class="wrap rev-top">
      <h2 id="rev-h" class="wsplit">What neighbors say</h2>
      <div class="rev-score"><span class="big" data-count="4.9" data-dec="1">4.9</span><div>${stars}<span>${biz.reviewCount} Google reviews</span></div></div>
    </div>
    <div class="marquee"><div class="mq-track">${revCards(false)}${revCards(true)}</div></div>
  </section>

  <section class="section areas-sec" data-tone="light" aria-labelledby="area-h">
    <div class="wrap map-split">
      <div data-rise>
        <h2 id="area-h" class="wsplit">Within 30 miles of downtown</h2>
        <p class="sub">${areas.length} cities, one crew, no travel fees.</p>
        <ul class="area-chips">${areas.map((a) => `<li><a href="service-areas/#${a.slug}">${a.name}</a></li>`).join('')}</ul>
      </div>
      ${areaMap(pre, 'service-areas/')}
    </div>
  </section>
  ${ctaBand(pre, { h: 'Storm last night? Start with a photo report.', img: 's2-scene-3840' })}
  ${footer(pre)}
</div>`;

  return `${head({
    title: 'Roofline | Austin Roofing Company: Replacement, Repair & Storm Damage',
    desc: 'Roofline is an Austin, TX roofing contractor for roof replacement, roof repair, hail and storm damage, and metal roofing. Free inspections with a 24-hour photo report.',
    canonical: '',
    pre,
    css: ['pages.css', 'home.css'],
    ldList: [orgLd(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Roofline', url: `${SITE}/` }],
  })}
<body class="home">
<a class="skip-link" href="#main">Skip to content</a>
<div id="stage-loader" aria-hidden="true">${wordmark()}</div>
<header class="corner-header">
  <a href="#top" aria-label="Back to top" onclick="scrollTo({top:0,behavior:'smooth'});return false;">${wordmark()}</a>
  <div class="corner-actions">
    <button class="btn btn-primary" type="button" data-open="estimate-dialog">Get a Free Estimate</button>
    <button class="menu-btn" type="button" data-menu-open aria-expanded="false" aria-controls="menu-panel">Menu</button>
  </div>
</header>
${menuPanel(pre)}
<main id="main">
<div class="stage" id="top">
  ${sceneHtml}
  ${copy}
</div>
<div class="scroll-track" aria-hidden="true"></div>
</main>
${below}
${dialogs()}
<script src="assets/js/site.js" defer></script>
<script src="assets/js/home.js" defer></script>
<script src="assets/js/motion.js" defer></script>
<script type="importmap">{"imports":{"three":"./assets/vendor/three.module.min.js"}}</script>
<script type="module" src="assets/js/roof3d.js"></script>
</body>
</html>
`;
}

/* ---------------- About ---------------- */
function aboutPage() {
  const pre = '../';
  const body = `${pageHero({ pre, img: 'about-crew', alt: 'Roofline crew talking beside a work truck in front of a finished metal roof', h1: 'Roofers who answer to their neighbors', lede: `One truck in South Austin in ${biz.founded}. ${biz.roofs} roofs later, still local.`, trail: [['About']] })}
<section class="section">
  <div class="wrap">
    <p class="scrub-text" data-scrub>A roofer should be easy to reach, clear about price, and still around when your warranty matters. That is the whole idea behind Roofline.</p>
  </div>
</section>
<section class="stats-band" data-tone="dark" aria-label="Roofline in numbers">
  <div class="wrap fig-row four" data-stagger>
    <div><span class="fig"><span data-count="${biz.founded}">${biz.founded}</span></span><span class="lbl">Founded in Austin</span></div>
    <div><span class="fig"><span data-count="3100">3,100</span>+</span><span class="lbl">Roofs finished</span></div>
    <div><span class="fig"><span data-count="4.9" data-dec="1">4.9</span></span><span class="lbl">From ${biz.reviewCount} reviews</span></div>
    <div><span class="fig"><span data-count="10">10</span> yr</span><span class="lbl">Workmanship warranty</span></div>
  </div>
</section>
<section class="section">
  <div class="wrap founder">
    <figure class="founder-img" data-clip>${img(pre, 'team-marcus', 'Marcus Reyes, founder of Roofline, in front of a limestone home with a metal roof', { sizes: '(max-width: 860px) 100vw, 45vw', w: 1200, h: 1500, extra: ' data-parallax="50"' }).replace('team-marcus-960.webp 960w', 'team-marcus-960.webp 640w').replace('team-marcus.webp 1600w', 'team-marcus.webp 1200w')}</figure>
    <div data-rise>
      <h2 class="wsplit">Why Marcus started Roofline</h2>
      <p>After every big hailstorm he saw out-of-town crews knock on doors, rush installs, then vanish. Roofline was built the other way around.</p>
      <ul class="ticks">
        <li>Local, full-time crews</li>
        <li>One project manager, first call to final walk-through</li>
        <li>Bilingual team, English and Spanish</li>
      </ul>
    </div>
  </div>
</section>
<section class="steps" data-steps data-tone="dark" aria-labelledby="steps-h">
  <div class="steps-sticky">
    <div class="wrap steps-grid">
      <div class="steps-side">
        <h2 id="steps-h" class="wsplit">What happens after you call</h2>
        <p class="steps-count" aria-hidden="true"><span data-steps-num>1</span> / ${processSteps.length}</p>
        <div class="steps-bar" aria-hidden="true"><span data-steps-bar></span></div>
      </div>
      <ol class="steps-list">
        ${processSteps.map((s) => `<li data-step><div class="step-icon">${icon(pre, s.icon)}</div><div><h3>${s.h}</h3><p>${s.p}</p></div></li>`).join('\n        ')}
      </ol>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="head-row"><h2 class="wsplit">The people on your roof</h2></div>
    <ul class="team-grid" data-stagger>
      ${team.map((t) => `<li class="person"><div class="person-img">${teamImg(pre, t.id, `${t.name}, ${t.role} at Roofline`)}<p class="person-note">${t.note}</p></div><h3>${t.name}</h3><p class="role">${t.role}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>
<section class="section section-tint">
  <div class="wrap">
    <div class="head-row"><h2 class="wsplit">What we stand behind</h2></div>
    <div class="value-tiles" data-stagger>
      <div class="vt"><span class="vt-big">Honest</span><h3>Straight answers</h3><p>If a repair buys five more years, we say so.</p></div>
      <div class="vt"><span class="vt-big">Itemized</span><h3>Prices in writing</h3><p>The number we sign is the number you pay.</p></div>
      <div class="vt hl"><span class="vt-big">10 yr</span><h3>Warranty that holds</h3><p>Plus manufacturer coverage up to 50 years.</p></div>
    </div>
  </div>
</section>
${ctaBand(pre)}`;
  return shell({ pre, current: 'about/', title: 'About Roofline | Local Austin Roofing Contractor Since 2009', desc: `Meet Roofline, a locally owned Austin roofing company since ${biz.founded}. Full-time crews, one project manager per job, and a 10-year workmanship warranty.`, canonical: 'about/', ldList: [orgLd(), crumbsLd([['Home', ''], ['About', 'about/']])], body, ogImage: 'assets/img/about-crew.webp' });
}

/* ---------------- Services ---------------- */
function servicesPage() {
  const pre = '../';
  const cards = services.map((s) => `<article class="stack-card" id="${s.slug}">
    <div class="sc-img">${img(pre, s.img, s.alt, { sizes: '(max-width: 860px) 100vw, 50vw' })}</div>
    <div class="sc-body">
      <h2>${s.name}</h2>
      <p class="sc-short">${s.short}</p>
      <dl class="sc-figs">${s.figs.map(([v, l]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <ul class="chips">${s.points.slice(0, 3).map((p) => `<li>${p}</li>`).join('')}</ul>
      <button class="btn btn-primary" type="button" data-open="${s.slug === 'roof-inspections' ? 'inspection-dialog' : 'estimate-dialog'}" data-service="${s.slug}">${s.cta} <span class="arrow" aria-hidden="true">&rarr;</span></button>
    </div>
  </article>`).join('\n  ');

  const body = `${pageHero({ pre, img: 'svc-metal', alt: 'Standing-seam metal roof with copper drip edge on a limestone home', h1: 'Roofing services for Central Texas', lede: 'One crew, one warranty, one number to call.', trail: [['Services']] })}
<nav class="jump wrap" aria-label="Services on this page">${services.map((s) => `<a href="#${s.slug}">${s.name}</a>`).join('')}</nav>
<section class="section stack-sec">
  <div class="wrap stack" data-stack>
  ${cards}
  </div>
</section>
<section class="section section-dark mats dark" data-tone="dark">
  <div class="wrap">
    <div class="head-row"><h2 class="wsplit">Materials compared</h2><p class="sub">Typical ranges for a 2,500 sq ft Austin home.</p></div>
    ${materialCards(pre)}
  </div>
</section>
${ctaBand(pre)}`;

  const svcLd = services.map((s) => ({
    '@context': 'https://schema.org', '@type': 'Service', serviceType: s.name, name: `${s.name} in Austin, TX`, description: s.answer,
    provider: { '@id': `${SITE}/#business` }, areaServed: { '@type': 'City', name: 'Austin, TX' }, url: `${SITE}/services/#${s.slug}`,
  }));
  return shell({ pre, current: 'services/', title: 'Roofing Services in Austin, TX | Replacement, Repair, Hail Damage | Roofline', desc: 'Roof replacement, roof repair, hail and storm damage restoration, standing-seam metal roofing, free roof inspections, and maintenance plans in Austin, Texas.', canonical: 'services/', ldList: [...svcLd, crumbsLd([['Home', ''], ['Services', 'services/']])], body, ogImage: 'assets/img/svc-metal.webp' });
}

/* ---------------- Projects ---------------- */
function projectsPage() {
  const pre = '../';
  const body = `${pageHero({ pre, img: 'proj-lakeway', alt: 'Lake house above Lake Travis with charcoal metal roofs at dusk', h1: 'Recent roofs around Austin', lede: 'From 1930s bungalows to new Hill Country builds.', trail: [['Projects']] })}
<section class="section">
  <div class="wrap">
    <div class="filter-row">
      <fieldset class="segmented" id="project-filter" aria-label="Filter by roof type">
        <label><input type="radio" name="ptype" value="all" checked><span>All roofs</span></label>
        <label><input type="radio" name="ptype" value="metal"><span>Metal</span></label>
        <label><input type="radio" name="ptype" value="shingle"><span>Shingle</span></label>
        <label><input type="radio" name="ptype" value="tile"><span>Tile</span></label>
      </fieldset>
      <p class="muted"><span data-count-shown>${projects.length}</span> projects</p>
    </div>
    <div class="proj-grid" data-stagger>
      ${projects.map((p, i) => `<article class="project${i % 3 === 0 ? ' wide' : ''}" data-type="${p.type}">
        <figure>
          ${img(pre, p.img, p.alt, { sizes: '(max-width: 800px) 100vw, 60vw' })}
          <figcaption><span class="where">${p.where}</span><h3>${p.title}</h3><p>${p.text}</p></figcaption>
        </figure>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand(pre, { h: 'Want a roof like one of these?', p: 'Name the project. We price the same system for your home.' })}`;
  return shell({ pre, current: 'projects/', title: 'Roofing Projects in Austin, TX | Metal, Shingle & Tile Roofs | Roofline', desc: 'See recent Roofline roof replacements across Austin, Round Rock, Lakeway, and the Texas Hill Country: standing-seam metal, architectural shingle, and clay tile.', canonical: 'projects/', ldList: [crumbsLd([['Home', ''], ['Projects', 'projects/']])], body, ogImage: 'assets/img/proj-lakeway.webp' });
}

/* ---------------- Service areas ---------------- */
function areasPage() {
  const pre = '../';
  const body = `${pageHero({ pre, img: 'areas-austin', alt: 'Aerial view of the Austin skyline and Hill Country at golden hour', h1: 'Austin, and the towns around it', lede: `${areas.length} cities. Same crews, same warranty, no travel fees.`, trail: [['Service Areas']] })}
<section class="section areas-sec">
  <div class="wrap map-split">
    <div data-rise>
      <h2 class="wsplit">Tap a town</h2>
      <p class="sub">Every pin is a city we roof every week.</p>
      <div class="fig-row two" data-stagger>
        <div><span class="fig"><span data-count="${areas.length}">${areas.length}</span></span><span class="lbl">Cities served</span></div>
        <div><span class="fig"><span data-count="25">25</span> min</span><span class="lbl">Typical drive from South Lamar</span></div>
      </div>
    </div>
    ${areaMap(pre, '')}
  </div>
</section>
<section class="section section-tint">
  <div class="wrap">
    <div class="area-tiles" data-stagger>
      ${areas.map((a) => `<article class="area-tile" id="${a.slug}"><h3>${a.name}</h3><p>${a.text}</p><p class="zips">${a.zips}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap outside" data-rise>
    <h2 class="wsplit">Outside the list?</h2>
    <p>Bastrop, San Marcos, Marble Falls and Taylor on larger jobs. Send your address for a same-day answer.</p>
    <button class="btn btn-primary" type="button" data-open="estimate-dialog">Check my address <span class="arrow" aria-hidden="true">&rarr;</span></button>
  </div>
</section>
${ctaBand(pre)}`;
  return shell({ pre, current: 'service-areas/', title: 'Service Areas | Roofer in Austin, Round Rock, Cedar Park, Georgetown & More | Roofline', desc: 'Roofline provides roof replacement and repair in Austin, Round Rock, Cedar Park, Georgetown, Pflugerville, Leander, Lakeway, Bee Cave, Dripping Springs, Kyle, Buda and more.', canonical: 'service-areas/', ldList: [orgLd(), crumbsLd([['Home', ''], ['Service Areas', 'service-areas/']])], body, ogImage: 'assets/img/areas-austin.webp' });
}

/* ---------------- Learn ---------------- */
function learnIndex() {
  const pre = '../';
  const [lead, ...rest] = articles;
  const body = `${pageHero({ pre, img: 'learn-hail', alt: 'Hand holding a large hailstone beside a dented gutter', h1: 'Roofing answers for Texas homeowners', lede: 'Plain-English guides from our project managers.', trail: [['Learn']], cta: false })}
<section class="section">
  <div class="wrap">
    <a class="l-lead" href="${lead.slug}/">
      <figure class="l-lead-img" data-clip>${img(pre, lead.img, lead.alt, { sizes: '(max-width: 860px) 100vw, 60vw', extra: ' data-parallax="50"' })}</figure>
      <div class="l-lead-body" data-rise><p class="byline">${lead.read} min read &middot; ${lead.updated}</p><h2>${lead.title}</h2><p>${lead.summary}</p><span class="btn btn-ghost-dark">Read the guide</span></div>
    </a>
    <div class="l-rest" data-stagger>
      ${rest.map((a) => `<a class="l-card" href="${a.slug}/"><div class="l-img">${img(pre, a.img, a.alt, { sizes: '(max-width: 760px) 100vw, 45vw' })}</div><p class="byline">${a.read} min read &middot; ${a.updated}</p><h2>${a.title}</h2></a>`).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand(pre)}`;
  return shell({ pre, current: 'learn/', title: 'Roofing Guides for Austin Homeowners | Hail, Materials, Insurance | Roofline', desc: 'Expert roofing guides for Central Texas: how to spot hail damage, metal vs. shingle roofs in Austin heat, and how roof insurance claims work in Texas.', canonical: 'learn/', ldList: [crumbsLd([['Home', ''], ['Learn', 'learn/']])], body, ogImage: 'assets/img/learn-hail.webp' });
}

function articlePage(a) {
  const pre = '../../';
  const others = articles.filter((x) => x.slug !== a.slug);
  const body = `<div class="read-bar" aria-hidden="true"><span data-read-bar></span></div>
${pageHero({ pre, img: a.img, alt: a.alt, h1: a.title, lede: '', trail: [['Learn', 'learn/'], [a.short]], cta: false })}
<article class="article-body">
  <p class="byline">By ${a.author} &middot; ${a.read} min read &middot; Updated ${a.updated}</p>
  <div class="tldr"><p>${a.tldr}</p></div>
  ${a.html}
  <p style="margin-top:2.5rem"><button class="btn btn-primary" type="button" data-open="inspection-dialog">Schedule a free inspection <span class="arrow" aria-hidden="true">&rarr;</span></button></p>
</article>
<section class="section section-tint">
  <div class="wrap">
    <div class="head-row"><h2 class="wsplit">Keep reading</h2></div>
    <div class="l-rest" data-stagger>
      ${others.map((o) => `<a class="l-card" href="${pre}learn/${o.slug}/"><div class="l-img">${img(pre, o.img, o.alt, { sizes: '(max-width: 760px) 100vw, 45vw' })}</div><p class="byline">${o.read} min read</p><h2>${o.title}</h2></a>`).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand(pre)}`;
  const art = {
    '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.summary,
    author: { '@type': 'Person', name: a.author }, publisher: { '@id': `${SITE}/#business` },
    datePublished: a.iso, dateModified: a.iso, image: `${SITE}/assets/img/${a.img}.webp`, mainEntityOfPage: `${SITE}/learn/${a.slug}/`,
  };
  return shell({ pre, current: 'learn/', title: `${a.title} | Roofline Austin`, desc: a.summary, canonical: `learn/${a.slug}/`, ldList: [art, crumbsLd([['Home', ''], ['Learn', 'learn/'], [a.short, `learn/${a.slug}/`]])], body, ogImage: `assets/img/${a.img}.webp` });
}

/* ---------------- FAQ ---------------- */
function faqPage() {
  const pre = '../';
  const groups = [...new Set(faqs.map((f) => f.group))];
  const gid = (g) => g.toLowerCase().replace(/[^a-z]+/g, '-');
  const body = `${pageHero({ pre, img: 'learn-insurance', alt: 'Project manager reviewing roof photos with a homeowner', h1: 'Roofing questions, answered straight', lede: 'Cost, insurance, warranties and install day.', trail: [['FAQ']] })}
<section class="section">
  <div class="wrap faq-grid">
    <nav class="faq-nav" aria-label="FAQ topics">
      ${groups.map((g) => `<a href="#${gid(g)}"><span>${g}</span><span class="n">${faqs.filter((f) => f.group === g).length}</span></a>`).join('\n      ')}
    </nav>
    <div>
      ${groups.map((g) => `<div class="faq-group faq" id="${gid(g)}"><h2 class="wsplit">${g}</h2>
        ${faqs.filter((f) => f.group === g).map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('\n        ')}
      </div>`).join('\n      ')}
    </div>
  </div>
</section>
${ctaBand(pre, { h: 'Still have a question?', p: `Call ${biz.phone}. A person in our Austin office picks up.` })}`;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return shell({ pre, current: 'faq/', title: 'Roofing FAQ | Cost, Insurance & Timelines in Austin, TX | Roofline', desc: 'Answers to common roofing questions in Austin: roof replacement cost, how long it takes, hail damage insurance claims, warranties, and financing.', canonical: 'faq/', ldList: [faqLd, crumbsLd([['Home', ''], ['FAQ', 'faq/']])], body, ogImage: 'assets/img/learn-insurance.webp' });
}

/* ---------------- Contact ---------------- */
function contactPage() {
  const pre = '../';
  const hours = [['Monday', '7 am to 6 pm'], ['Tuesday', '7 am to 6 pm'], ['Wednesday', '7 am to 6 pm'], ['Thursday', '7 am to 6 pm'], ['Friday', '7 am to 6 pm'], ['Saturday', '8 am to 2 pm'], ['Sunday', 'Emergencies only']];
  const body = `${pageHero({ pre, img: 'svc-inspection', alt: 'Inspection drone above a shingle roof', h1: 'Talk to a roofer in Austin', lede: 'Reply within one business day. Same day for leaks.', trail: [['Contact']], cta: false })}
<section class="section">
  <div class="wrap reach-tiles" data-stagger>
    <a class="rt" href="tel:${biz.phoneE164}"><span class="rt-l">Call</span><span class="rt-val">${biz.phone}</span><span class="rt-sub">Mon to Fri 7 to 6, Sat 8 to 2</span></a>
    <a class="rt" href="mailto:${biz.email}"><span class="rt-l">Email</span><span class="rt-val rt-email">${biz.email}</span><span class="rt-sub">Photos of the problem help</span></a>
    <button class="rt rt-hl" type="button" data-open="inspection-dialog"><span class="rt-l">Book</span><span class="rt-val">Free inspection</span><span class="rt-sub">About 45 minutes on site</span></button>
  </div>
</section>
<section class="section section-tint">
  <div class="wrap visit-grid">
    <div data-rise>
      <h2 class="wsplit">${biz.street.split(',')[0]}</h2>
      <p class="sub">${biz.street}, Austin, TX ${biz.zip}. Parking in front.</p>
      <table class="hours"><caption class="sr-only">Office hours</caption><tbody>
        ${hours.map(([d, h]) => `<tr data-day="${d}"><th scope="row">${d}</th><td>${h}</td></tr>`).join('\n        ')}
      </tbody></table>
    </div>
    <div class="contact-form" data-rise>
      <h2>Request a free estimate</h2>
      <form data-demo novalidate>
        <div class="form-grid">
          <div class="field"><label for="c-name">Full name</label><input id="c-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" autocomplete="tel" required></div>
          <div class="field full"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
          <div class="field full"><label for="c-address">Property address</label><input id="c-address" name="address" autocomplete="street-address" required></div>
          <div class="field full"><label for="c-service">Service</label><select id="c-service" name="service">${serviceOptions()}<option value="not-sure">Not sure yet</option></select></div>
          <div class="field full"><label for="c-msg">Message</label><textarea id="c-msg" name="message"></textarea></div>
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">Send request <span class="arrow" aria-hidden="true">&rarr;</span></button></div>
        <p class="form-note">We may call or text you about your project. No spam, ever.</p>
        <div class="form-success" role="status"><h3>Thanks, we have it.</h3><p>Expect a call from a Roofline project manager within one business day.</p></div>
      </form>
    </div>
  </div>
</section>`;
  return shell({ pre, current: 'contact/', title: 'Contact Roofline | Free Roof Estimate in Austin, TX | (512) 555-0148', desc: `Contact Roofline for a free roof estimate or inspection in Austin, TX. Call ${biz.phone} or visit ${biz.street}. Same-day help for active leaks.`, canonical: 'contact/', ldList: [orgLd(), crumbsLd([['Home', ''], ['Contact', 'contact/']])], body, ogImage: 'assets/img/svc-inspection.webp' });
}

/* ---------------- Write ---------------- */
function write(rel, html) {
  const out = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('wrote', rel, (html.length / 1024).toFixed(1) + ' KB');
}

write('index.html', homePage());
write('about/index.html', aboutPage());
write('services/index.html', servicesPage());
write('projects/index.html', projectsPage());
write('service-areas/index.html', areasPage());
write('learn/index.html', learnIndex());
for (const a of articles) write(`learn/${a.slug}/index.html`, articlePage(a));
write('faq/index.html', faqPage());
write('contact/index.html', contactPage());

const urls = ['', 'about/', 'services/', 'projects/', 'service-areas/', 'learn/', ...articles.map((a) => `learn/${a.slug}/`), 'faq/', 'contact/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write('assets/img/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#15191d"/><path d="M8 42 L32 18 L56 42" fill="none" stroke="#c26f3d" stroke-width="6" stroke-linejoin="miter"/></svg>`);
