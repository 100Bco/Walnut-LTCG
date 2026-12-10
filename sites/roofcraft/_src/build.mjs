import { bpSvg } from './bpsvg.mjs';
// Builds the Roofcraft static site. Run from sites/roofcraft: node _src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { biz, services, materials, projects, areas, process, reviews, faqs, articles } from './content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.roofcrafthtx.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ARR = '<span class="arr" aria-hidden="true">&rarr;</span>';
const S = Object.fromEntries(services.map((s) => [s.slug, s]));
const MARK = '<svg class="mk" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 22 L20 4 L38 22"/><path d="M11 22 L20 13 L29 22"/></svg>';
const wm = (pre) => `<a class="wm" href="${pre}" aria-label="Roofcraft home">${MARK}<span>Roofcraft</span></a>`;
const img = (pre, name, alt, { sizes = '100vw', eager = false, cls = '', w = 1800, h = 1200 } = {}) =>
  `<img${cls ? ` class="${cls}"` : ''} src="${pre}assets/img/${name}.webp" srcset="${pre}assets/img/${name}-800.webp 800w, ${pre}assets/img/${name}.webp 1800w" sizes="${sizes}" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const roofLd = () => ({
  '@context': 'https://schema.org', '@type': 'RoofingContractor', '@id': `${SITE}/#business`, name: biz.name, legalName: biz.legal,
  url: `${SITE}/`, telephone: biz.phone, email: biz.email, image: `${SITE}/assets/img/p-riveroaks.webp`, priceRange: '$$$', foundingDate: String(biz.founded),
  address: { '@type': 'PostalAddress', streetAddress: biz.street, addressLocality: biz.city, addressRegion: 'TX', postalCode: biz.zip, addressCountry: 'US' },
  geo: { '@type': 'GeoCoordinates', latitude: biz.lat, longitude: biz.lon },
  areaServed: areas.map(([n]) => ({ '@type': 'Place', name: `${n}, TX` })),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:00', closes: '18:00' }, { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '13:00' }],
  aggregateRating: { '@type': 'AggregateRating', ratingValue: biz.rating, reviewCount: biz.reviewCount },
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Roofing services', itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${SITE}/${s.slug}/` } })) },
});
const crumbsLd = (trail) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITE}/${u}` })) });
const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/* ---------- Shell ---------- */
function head({ title, desc, url, pre, lds = [], og = 'p-riveroaks' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${url}">
<meta name="theme-color" content="#11181d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${biz.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${url}">
<meta property="og:image" content="${SITE}/assets/img/${og}.webp">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="US-TX">
<meta name="geo.placename" content="Houston">
<meta name="geo.position" content="${biz.lat};${biz.lon}">
<link rel="icon" href="${pre}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&family=Instrument+Sans:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${pre}assets/css/site.css">
${[roofLd(), ...lds].map(ld).join('\n')}
</head>`;
}

const NAV = [['materials/', 'Materials'], ['projects/', 'Projects'], ['process/', 'Process'], ['about/', 'About'], ['learn/', 'Learn'], ['contact/', 'Contact']];

function header(pre, cur) {
  const dd = services.map((s) => `<a href="${pre}${s.slug}/">${img(pre, s.img, '', { sizes: '64px', w: 64, h: 64 })}<span><b>${s.name}</b><small>${s.short}</small></span></a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr">
  <div class="wrap hdr-in">
    ${wm(pre)}
    <nav class="nav" aria-label="Main">
      <div class="dd"><button type="button" aria-expanded="false" aria-haspopup="true"${S[cur] ? ' aria-current="page"' : ''}>Services</button><div class="dd-panel">${dd}<a class="dd-all" href="${pre}service-areas/"><span><b>Service areas</b><small>Houston and 13 nearby communities</small></span></a></div></div>
      ${NAV.map(([u, n]) => `<a href="${pre}${u}"${cur === u ? ' aria-current="page"' : ''}>${n}</a>`).join('\n      ')}
    </nav>
    <div class="hdr-cta">
      <a class="tel" href="tel:${biz.phoneE164}">${biz.phone}</a>
      <a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate</a>
    </div>
    <button class="menu-btn" type="button" data-menu-open aria-controls="menu" aria-expanded="false">Menu</button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu">
  <div class="menu-top">${wm(pre)}<button class="menu-btn on" type="button" data-menu-close>Close</button></div>
  <ul>
    <li><a href="${pre}">Home</a></li>
    ${services.map((s) => `<li class="sub"><a href="${pre}${s.slug}/">${s.name}</a></li>`).join('\n    ')}
    ${NAV.map(([u, n]) => `<li><a href="${pre}${u}">${n}</a></li>`).join('\n    ')}
    <li><a href="${pre}service-areas/">Service Areas</a></li><li><a href="${pre}faq/">FAQ</a></li>
  </ul>
  <div class="menu-foot"><a href="tel:${biz.phoneE164}">${biz.phone}</a><a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate ${ARR}</a></div>
</div>`;
}

function footer(pre) {
  return `<footer class="ft" data-tone="dark">
  <div class="wrap">
    <div class="ft-top">
      <p class="ft-say">Every roof we build is a facade someone will look at for fifty years.</p>
      <a class="btn btn-verd" href="${pre}contact/#consult">Schedule a Consultation ${ARR}</a>
    </div>
    <div class="ft-grid">
      <div><h3>Services</h3><ul>${services.map((s) => `<li><a href="${pre}${s.slug}/">${s.name}</a></li>`).join('')}</ul></div>
      <div><h3>Studio</h3><ul>
        <li><a href="${pre}about/">About Roofcraft</a></li><li><a href="${pre}projects/">Project gallery</a></li><li><a href="${pre}materials/">Material catalog</a></li><li><a href="${pre}process/">Our process</a></li><li><a href="${pre}learn/">Learn</a></li><li><a href="${pre}faq/">FAQ</a></li>
      </ul></div>
      <div><h3>Areas</h3><ul>${areas.slice(0, 7).map(([n]) => `<li><a href="${pre}service-areas/#${n.toLowerCase().replace(/[^a-z]+/g, '-')}">${n}</a></li>`).join('')}<li><a href="${pre}service-areas/">All service areas</a></li></ul></div>
      <div><h3>Studio</h3><ul>
        <li>${biz.street}<br>${biz.city}, TX ${biz.zip}</li>
        <li><a href="tel:${biz.phoneE164}">${biz.phone}</a></li>
        <li><a href="mailto:${biz.email}">${biz.email}</a></li>
        <li>${biz.hoursShort}</li>
        <li>24-hour storm line in season</li>
      </ul></div>
    </div>
    <div class="ft-big" data-fit aria-hidden="true">Roofcraft</div>
    <div class="ft-low">
      <span>&copy; 2026 ${biz.legal}. Sample website for demonstration. Not a real roofing company.</span>
      <span>RCAT licensed &middot; $5M liability &middot; Haag certified inspectors</span>
    </div>
  </div>
</footer>`;
}

const pages = [];
function page({ url, title, desc, cur, lds, body, og, cls = '' }) {
  const depth = url ? url.split('/').filter(Boolean).length : 0;
  const pre = '../'.repeat(depth);
  const html = `${head({ title, desc, url, pre, lds, og })}
<body${cls ? ` class="${cls}"` : ''}>
${header(pre, cur)}
<main id="main">
${body(pre)}
</main>
${footer(pre)}
<script type="importmap">{"imports":{"three":"${pre || './'}assets/vendor/three.module.min.js"}}</script>
<script src="${pre}assets/js/main.js" defer></script>
</body>
</html>
`;
  const out = path.join(ROOT, url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  pages.push(url);
}

/* ---------- Shared pieces ---------- */
const crumbs = (pre, trail) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${pre}">Home</a>${trail.map(([n, u]) => `<span aria-hidden="true">/</span>${u ? `<a href="${pre}${u}">${n}</a>` : `<span aria-current="page">${n}</span>`}`).join('')}</nav>`;
const qaList = (items) => `<div class="qa">${items.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const hoursTable = () => `<table class="hours"><caption class="sr">Office hours</caption><tbody>${biz.hours.map(([d, h]) => `<tr data-day="${d}"><td>${d}</td><td>${h}</td></tr>`).join('')}</tbody></table>`;
const ctaBand = (pre, h = 'Let us look at your roof.', p = 'Free drone survey and written estimate, usually within the week.') => `<section class="cta" data-tone="dark">
  ${img(pre, 'p-tanglewood', '', { cls: 'cta-bg' })}
  <div class="wrap cta-in">
    <h2 class="ws">${h}</h2>
    <p>${p}</p>
    <div class="btns"><a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate ${ARR}</a><a class="btn btn-line" href="tel:${biz.phoneE164}">Call ${biz.phone}</a></div>
  </div>
</section>`;
const slug = (n) => n.toLowerCase().replace(/[^a-z]+/g, '-');

// Roof elevation drawing that draws in on scroll (used on home and about)
const elevation = () => `<svg class="elev" viewBox="0 0 1200 420" aria-hidden="true">
  <g class="e-house">
    <path pathLength="1" d="M120 400 H1080"/>
    <path pathLength="1" d="M190 400 V230 H560 V400"/>
    <path pathLength="1" d="M560 400 V170 H1010 V400"/>
    <path pathLength="1" d="M240 300 h70 v100 h-70z M380 300 h70 v60 h-70z M620 230 h90 v80 h-90z M760 230 h90 v80 h-90z M900 230 h70 v80 h-70z M640 330 h60 v70 h-60z M760 330 h120 v70 h-120z"/>
    <path pathLength="1" d="M300 230 V180 h40 v50"/>
  </g>
  <g class="e-roof">
    <path pathLength="1" d="M160 232 L375 112 L590 232"/>
    <path pathLength="1" d="M530 172 L785 44 L1040 172"/>
    <path pathLength="1" d="M215 202 L375 112 M535 202 L375 112 M600 145 L785 44 M970 145 L785 44" />
  </g>
  <g class="e-dim">
    <path pathLength="1" d="M1100 44 V400 M1090 44 h20 M1090 400 h20"/>
    <text x="1112" y="230">28'-6"</text>
    <path pathLength="1" d="M530 20 L785 20 M530 12 v16 M785 12 v16"/>
    <text x="620" y="14">8/12 PITCH</text>
  </g>
</svg>`;

/* ---------- Parallax hero (home) ---------- */
function parallaxHero(pre) {
  const B = { '1-mid': [0, 0.06, 1.02, 0.5, 1], '1-near': [0.3, -0.24, 0.8, 1, 0], '2-mid': [0.04, 0.06, 0.96, 1, 1], '2-near': [-0.16, 0.3, 0.8, 0, 1], '3-mid': [-0.2, 0.3, 0.85, 0, 1], '3-near': [0.1, -0.14, 0.9, 1, 0], '4-mid': [0.06, 0.1, 0.95, 1, 1], '4-near': [0.12, -0.3, 0.82, 1, 0], '5-mid': [0.04, 0.08, 1, 1, 1], '5-near': [-0.04, 0.1, 1, 0, 1] };
  const L = (n, k, alt = '') => `<img class="layer z-${k}" src="${pre}assets/layers/s${n}-${k}-3840.webp" alt="${esc(alt)}" width="3840" height="2160"${B[n + '-' + k] ? ` data-b="${B[n + '-' + k].join(',')}"` : ''}${n > 2 ? ' loading="lazy"' : ''}>`;
  const scenes = [
    { n: 1, fx: 0.5, alt: 'Golden hour over River Oaks, Houston, with a charcoal standing-seam metal roof below a live oak and the downtown skyline on the horizon' },
    { n: 2, fx: 0.42, alt: 'A roofer in leather gloves folding a standing seam with a hand seamer on a charcoal metal roof' },
    { n: 3, fx: 0.55, alt: 'A Gulf Coast thunderstorm over a clay barrel tile roof seen from a wrought-iron balcony' },
    { n: 4, fx: 0.42, alt: 'An architect holding a slate sample over elevation drawings and roofing samples on an oak table' },
    { n: 5, fx: 0.58, alt: 'A finished modern Houston home at blue hour with a standing-seam roof and a reflecting pool' },
  ];
  return `<section class="ph" data-ph aria-label="Roofcraft, architectural roofing in Houston">
  <div class="ph-stick">
    <div class="ph-stage">
      ${scenes.map((s) => `<div class="ph-scene" data-fx="${s.fx}">
        <div class="ph-frame">
          ${L(s.n, 'scene', s.alt)}
          ${s.n === 1 ? '<p class="ph-title" aria-hidden="true">ROOFCRAFT</p>' : ''}
          ${L(s.n, 'mid')}
          ${L(s.n, 'near')}
        </div>
      </div>`).join('\n      ')}
    </div>
    <div class="ph-copies">
      <div class="ph-copy c1">
        <h1><span class="sr">Roofcraft: </span>Architectural roofing for Houston homes</h1>
        <p>Metal, slate, tile and shingle roofs designed with your architect and built by our own crews since ${biz.founded}.</p>
        <div class="btns"><a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate ${ARR}</a><a class="btn btn-glass" href="#configure">Explore Roofing Materials</a></div>
      </div>
      <div class="ph-copy c2">
        <h2>Locked by hand, seam by seam</h2>
        <p>Standing-seam panels arrive cut to the length of each roof plane, and our crews lock every seam on the roof.</p>
      </div>
      <div class="ph-copy c3">
        <h2>Built for Gulf Coast storms</h2>
        <p>Every system is rated for 130 to 160 mph winds and inspected before hurricane season.</p>
      </div>
      <div class="ph-copy c4">
        <h2>Chosen with an architect's eye</h2>
        <p>Full-size samples on your table, drawings in hand, before a single tile is ordered.</p>
      </div>
      <div class="ph-copy c5">
        <h2>The fifth facade, finished.</h2>
        <p>&#9733; ${biz.rating} from ${biz.reviewCount} reviews &middot; ${biz.roofs.toLocaleString('en-US')} Houston roofs</p>
        <div class="btns"><a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate ${ARR}</a><a class="btn btn-glass" href="${pre}projects/">View Our Projects</a></div>
      </div>
    </div>
  </div>
</section>`;
}

/* ---------- Configurator ---------- */
const configurator = (pre, { lock = '', id = 'configure', title = 'Try a new roof on the house', compact = false } = {}) => {
  const mats = lock ? materials.filter((m) => m.key === lock) : materials.filter((m) => m.key !== 'copper' && m.key !== 'concrete');
  const styles = [['modern', 'Modern'], ['mediterranean', 'Mediterranean'], ['craftsman', 'Craftsman'], ['colonial', 'Colonial']];
  const first = mats[0];
  return `<section class="cfg${compact ? ' compact' : ''}" id="${id}" data-config${lock ? ` data-lock="${lock}"` : ''} data-mats='${JSON.stringify(materials.map(({ key, name, life, wind, cost, colors }) => ({ key, name, life, wind, cost, colors }))).replace(/'/g, '&#39;')}' aria-labelledby="${id}-h">
  <div class="cfg-stage" data-3d-stage>
    <canvas aria-hidden="true"></canvas>
    ${img(pre, lock === 'metal' ? 'p-woodlands' : 'p-riveroaks', 'A modern Houston home with a standing-seam metal roof', { cls: 'cfg-fallback', sizes: '(max-width: 900px) 100vw, 66vw' })}
    <p class="cfg-hint" aria-hidden="true">Drag to turn the house</p>
  </div>
  <div class="cfg-panel">
    <h2 id="${id}-h" class="ws">${title}</h2>
    ${lock ? '' : `<fieldset class="seg" aria-label="House style">${styles.map(([k, n], i) => `<label><input type="radio" name="${id}-style" value="${k}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`}
    <div class="cfg-row"${lock ? ' hidden' : ''}><span class="cfg-lab">Material</span><div class="mats">${mats.map((m, i) => `<label class="mat"><input type="radio" name="${id}-mat" value="${m.key}"${i === 0 ? ' checked' : ''}>${img(pre, m.img, '', { sizes: '64px', w: 64, h: 64 })}<span>${m.name}</span></label>`).join('')}</div></div>
    <div class="cfg-row"><span class="cfg-lab">Color <b data-color-name>${first.colors[0][0]}</b></span><div class="chips" data-chips>${first.colors.map(([n, c], i) => `<label class="chip" style="--c:${c}"><input type="radio" name="${id}-color" value="${i}"${i === 0 ? ' checked' : ''}><span class="sr">${n}</span></label>`).join('')}</div></div>
    <dl class="cfg-read">
      <div><dt>Lifespan</dt><dd><b data-r="life">${first.life}</b> yrs</dd></div>
      <div><dt>Wind rating</dt><dd><b data-r="wind">${first.wind}</b> mph</dd></div>
      <div><dt>Installed</dt><dd><b data-r="cost">${first.cost}</b> /sq ft</dd></div>
    </dl>
    <a class="btn btn-ink" href="${pre}contact/#estimate" data-cfg-cta>Price this roof for my home ${ARR}</a>
  </div>
</section>`;
};

/* ---------- Hotspot photo ---------- */
const hotspots = (pre, name, alt, pins, cls = '') => `<figure class="hs ${cls}" data-hs>
  ${img(pre, name, alt, { sizes: '(max-width: 900px) 100vw, 60vw' })}
  ${pins.map(([x, y, t, d], i) => `<button type="button" class="pin" style="--x:${x}%;--y:${y}%" aria-expanded="${i === 0}" aria-controls="${name}-pin${i}"><span class="sr">${t}</span></button><div class="pop${i === 0 ? ' on' : ''}" id="${name}-pin${i}" style="--x:${x}%;--y:${y}%" role="note"><b>${t}</b><span>${d}</span></div>`).join('')}
</figure>`;

/* ============================ HOME ============================ */
const weather = () => {
  const dial = (v, max, unit, label, sub) => {
    const r = 86, c = Math.PI * r * 1.5;
    return `<figure class="dial" data-dial="${v / max}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="d-bg" cx="100" cy="100" r="${r}" stroke-dasharray="${c} 999" transform="rotate(135 100 100)"/><circle class="d-fg" cx="100" cy="100" r="${r}" stroke-dasharray="0 999" data-len="${c}" transform="rotate(135 100 100)"/>${Array.from({ length: 28 }, (_, i) => { const a = (135 + (270 * i) / 27) * Math.PI / 180; return `<line x1="${100 + Math.cos(a) * 70}" y1="${100 + Math.sin(a) * 70}" x2="${100 + Math.cos(a) * (i % 9 === 0 ? 60 : 65)}" y2="${100 + Math.sin(a) * (i % 9 === 0 ? 60 : 65)}"/>`; }).join('')}</svg>
    <div class="d-num"><b data-count="${v}">${v}</b><small>${unit}</small></div><figcaption><b>${label}</b><span>${sub}</span></figcaption></figure>`;
  };
  return `<section class="wx" data-tone="dark" aria-labelledby="wx-h">
  <canvas class="rain" data-rain aria-hidden="true"></canvas>
  <div class="wrap">
    <h2 id="wx-h" class="ws">Houston is hard on a roof.</h2>
    <p class="lede">Heat, flooding rain and hurricane wind, often in the same month. We design for all three.</p>
    <div class="dials">
      ${dial(98, 120, '&deg;F', 'Average August high', 'Shingles reach 160&deg;F in direct sun')}
      ${dial(53, 70, 'in', 'Rain per year', 'About 30% more than Seattle')}
      ${dial(160, 180, 'mph', 'Our top wind rating', 'Standing-seam metal and set tile')}
    </div>
  </div>
</section>`;
};

const serviceSlices = (pre) => `<section class="svx" aria-labelledby="svx-h">
  <div class="wrap svx-head"><h2 id="svx-h" class="ws">Seven ways we care for a roof</h2><a class="lnk" href="${pre}contact/#estimate">Not sure which? Ask for a free inspection ${ARR}</a></div>
  <ul class="slices">
    ${services.map((s, i) => `<li class="slice${i === 0 ? ' on' : ''}"><a href="${pre}${s.slug}/">
      ${img(pre, s.img, '', { sizes: '(max-width: 900px) 100vw, 50vw' })}
      <span class="sl-name">${s.name}</span>
      <span class="sl-body"><b>${s.tag}</b><span>${s.price}</span><span>${s.time}</span><span class="sl-go">Explore ${ARR}</span></span>
    </a></li>`).join('')}
  </ul>
</section>`;

const xray = (pre) => {
  const labels = [[20, 30, 'Charcoal architectural shingle', '130 mph six-nail pattern'], [36, 42, 'Synthetic underlayment', 'Breathable, tear resistant'], [55, 20, 'New plywood decking', 'Replaced where soft'], [74, 36, 'Ice and water shield', 'Along eaves and valleys'], [86, 62, 'Metal drip edge', 'Guides water into the gutter']];
  return `<section class="xr" data-xray aria-labelledby="xr-h">
  <div class="wrap xr-head"><h2 id="xr-h" class="ws">Look under the shingles</h2><p class="lede">Move the lens across the roof. Five layers keep water out; the shingles are only the last one.</p></div>
  <div class="wrap">
    <div class="xr-frame" data-xr-frame>
      ${img(pre, 'storm-after', 'A two-story brick home in Meyerland with a new charcoal shingle roof', { sizes: '(max-width: 1200px) 100vw, 1200px' })}
      <div class="xr-under" aria-hidden="true">${img(pre, 'layers', '', { sizes: '(max-width: 1200px) 100vw, 1200px' })}</div>
      <div class="xr-ring" aria-hidden="true"></div>
      ${labels.map(([x, y, t, d]) => `<div class="xr-lab" style="--x:${x}%;--y:${y}%" data-x="${x}" data-y="${y}"><b>${t}</b><span>${d}</span></div>`).join('')}
    </div>
    <ul class="xr-legend">${labels.map(([, , t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
  </div>
</section>`;
};

const stormStory = (pre) => {
  const marks = [['Jul 8, 4:52 am', 'Hurricane Beryl makes landfall. Wind gusts of 84 mph in Meyerland.'], ['Jul 8, 11:10 am', 'Our crew has a tarp on the open slope.'], ['Jul 12', 'Drone report and adjuster meeting on the roof.'], ['Jul 26', 'New roof installed in two days.']];
  return `<section class="st" data-storm data-tone="dark" aria-labelledby="st-h">
  <div class="st-stick">
    <div class="st-imgs">
      ${img(pre, 'storm-after', 'The same Meyerland home with a brand new roof two weeks later')}
      <div class="st-before">${img(pre, 'storm-before', 'A Meyerland home the morning after Hurricane Beryl with missing shingles and a blue tarp')}</div>
      <span class="st-line" aria-hidden="true"></span>
      <figure class="st-clip"><video data-src="${pre}assets/video/storm.mp4" poster="${pre}assets/img/storm-poster.webp" muted loop playsinline preload="none" aria-label="Rain pouring over a clay tile roof during a storm"></video></figure>
    </div>
    <div class="st-copy">
      <h2 id="st-h">From tarp to new roof in 18 days</h2>
      <ol class="st-marks">${marks.map(([d, t]) => `<li><time>${d}</time><span>${t}</span></li>`).join('')}</ol>
      <a class="btn btn-verd" href="${pre}storm-damage-restoration/">Storm Damage Restoration ${ARR}</a>
    </div>
  </div>
</section>`;
};

const covers = (pre) => `<section class="cv" aria-labelledby="cv-h">
  <div class="wrap cv-head"><h2 id="cv-h" class="ws">Recent work across Houston</h2><a class="btn btn-ink" href="${pre}projects/">View Our Projects ${ARR}</a></div>
  <div class="cv-deck" data-covers tabindex="0" aria-roledescription="carousel" aria-label="Projects, use arrow keys">
    ${projects.map((p, i) => `<a class="cover" href="${pre}projects/#${p.slug}" data-i="${i}">
      ${img(pre, p.img, `${p.name}, ${p.area}: ${p.mat}`, { sizes: '(max-width: 700px) 80vw, 420px', w: 1800, h: 1200 })}
      <span class="cv-top"><b>Roofcraft</b><span>${p.year}</span></span>
      <span class="cv-t"><span>${p.area}</span><b>${p.name}</b><span>${p.mat}</span></span>
    </a>`).join('')}
  </div>
  <div class="cv-ctrl"><button type="button" data-cv="-1" aria-label="Previous project">&larr;</button><span data-cv-n>1 / ${projects.length}</span><button type="button" data-cv="1" aria-label="Next project">&rarr;</button></div>
</section>`;

const blueprint = (pre, full = false) => `<section class="bp${full ? ' full' : ''}" data-bp aria-labelledby="bp-h">
  <div class="bp-stick"><div class="wrap">
    ${full ? '<h2 id="bp-h" class="sr">The sixteen-day schedule</h2>' : `<div class="bp-head"><h2 id="bp-h" class="ws">Sixteen days, drawn out</h2><a class="lnk" href="${pre}process/">See the full process ${ARR}</a></div>`}
    <div class="bp-sheet">
      <div class="bp-frame">
        <span class="bp-c bp-tl">Roof replacement</span><span class="bp-c bp-tr">TX / HOU</span>
        <span class="bp-c bp-bl">Meyerland, Houston, Texas</span><span class="bp-c bp-br">Permit 26-0418</span>
        <div class="bp-body">
          <figure class="bp-fig">${bpSvg}<figcaption>Illustrative roof study, gable with architectural shingles</figcaption></figure>
          <div class="bp-side">
            <ol class="bp-steps">${process.map(([t, d, p], i) => `<li style="--i:${i}"><span class="bp-day">${d}</span><b>${t}</b>${full ? `<p>${p}</p>` : ''}</li>`).join('')}</ol>
            <dl class="bp-tb"><div class="w"><dt>Project</dt><dd>Illustrative roof study</dd></div><div><dt>Drawn by</dt><dd>Roofcraft Studio</dd></div><div><dt>Sheet</dt><dd>A-201</dd></div><div><dt>Scale</dt><dd>1:48</dd></div><div><dt>Schedule</dt><dd>16 working days</dd></div></dl>
          </div>
        </div>
      </div>
    </div>
  </div>
  </div>
</section>`;

const quotes = () => `<section class="qt" aria-labelledby="qt-h">
  <div class="wrap">
    <h2 id="qt-h" class="sr">What clients and architects say</h2>
    <div class="qt-stage" data-quotes>
      ${reviews.map(([q, n, r], i) => `<figure class="q${i === 0 ? ' on' : ''}"><blockquote>${q}</blockquote><figcaption><b>${n}</b><span>${r}</span></figcaption></figure>`).join('')}
    </div>
    <div class="qt-bars" aria-hidden="true">${reviews.map(() => '<i><i></i></i>').join('')}</div>
    <p class="qt-score"><b>${biz.rating}</b> average from ${biz.reviewCount} Google reviews</p>
  </div>
</section>`;

const mapSvg = (pre, big = false) => `<svg class="map" viewBox="0 0 1000 700" role="img" aria-label="Map of the Houston area showing the communities Roofcraft serves">
  <defs><pattern id="g${big ? 'b' : 's'}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none"/></pattern></defs>
  <rect class="m-grid" width="1000" height="700" fill="url(#g${big ? 'b' : 's'})"/>
  <path class="m-bay" d="M760 470 C 820 440, 900 450, 1000 420 L1000 700 L700 700 C 720 640, 790 600, 780 540 C 770 510, 740 500, 760 470Z"/>
  <path class="m-bayou" d="M0 330 C 120 340, 250 320, 380 345 S 560 330, 640 360 S 760 420, 800 470"/>
  <ellipse class="m-road" cx="455" cy="355" rx="95" ry="85"/>
  <ellipse class="m-road b8" cx="450" cy="360" rx="250" ry="215"/>
  <path class="m-road" d="M0 300 L1000 330 M470 0 L470 700 M455 355 L820 560 M455 355 L150 620"/>
  <text class="m-lab" x="760" y="660">Galveston Bay</text><text class="m-lab" x="505" y="440">Loop 610</text><text class="m-lab" x="645" y="165">Beltway 8</text>
  ${areas.map(([n, x, y, m, c], i) => `<g class="pt" data-area="${slug(n)}" transform="translate(${x} ${y})" style="--i:${i}"><circle r="${6 + Math.sqrt(c) * 0.9}" class="pt-halo"/><circle r="5" class="pt-dot"/><text x="${x > 760 ? -12 : 12}" y="4"${x > 760 ? ' text-anchor="end"' : ''}>${n}</text></g>`).join('')}
  <g class="hq" transform="translate(${452} ${398})"><path d="M-9 6 L0 -6 L9 6Z"/><text x="12" y="16">Roofcraft studio</text></g>
</svg>`;

const estimateForm = (pre, id = 'estimate') => `<form class="est" id="${id}" data-form novalidate>
  <fieldset><legend class="sr">What do you need?</legend>
    <div class="est-svcs">${[...services.map((s) => s.name), 'Not sure yet'].map((n, i) => `<label><input type="radio" name="service" value="${esc(n)}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
  </fieldset>
  <div class="est-grid">
    <label><span>Full name</span><input name="name" autocomplete="name" required></label>
    <label><span>Phone</span><input name="phone" type="tel" autocomplete="tel" required></label>
    <label><span>Email</span><input name="email" type="email" autocomplete="email"></label>
    <label><span>Property address or ZIP</span><input name="address" autocomplete="street-address" required></label>
    <label class="full"><span>Tell us about the roof (optional)</span><textarea name="msg" rows="3" placeholder="Age of the roof, a leak, a style you like..."></textarea></label>
  </div>
  <button class="btn btn-verd" type="submit">Request a Free Estimate ${ARR}</button>
  <p class="est-ok" role="status" hidden>Thank you. A Roofcraft consultant will call within one business day to schedule your drone survey. (Sample site: nothing was sent.)</p>
</form>`;

page({
  url: '', cur: '', cls: 'home',
  title: 'Roofcraft | Architectural Roofing Contractor in Houston, TX',
  desc: 'Houston roofing studio for metal, slate, tile and architectural shingle roofs. Roof replacement, repair, storm restoration and inspections. Free drone estimate.',
  lds: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: biz.name, url: `${SITE}/` }],
  body: (pre) => `
${parallaxHero(pre)}

<section class="fac" aria-labelledby="fac-h">
  <div class="wrap fac-in">
    <h2 id="fac-h" class="fac-h"><span class="ws">A roof is the fifth facade.</span></h2>
    <p class="lede">From the street, the roof is up to half of what you see. We design it with the same care as the front door, then build it to stand up to the Gulf.</p>
  </div>
  <div class="wrap" data-draw>${elevation()}</div>
</section>

${configurator(pre)}

${weather()}

${serviceSlices(pre)}

${xray(pre)}

${stormStory(pre)}


${covers(pre)}

${blueprint(pre)}

${quotes()}

<section class="ar" aria-labelledby="ar-h">
  <div class="wrap ar-in">
    <div class="ar-copy">
      <h2 id="ar-h" class="ws">Roofing Houston from Bissonnet Street</h2>
      <p class="lede">Our studio sits between West U and Rice Village. Most of our homes are within a 30 minute drive.</p>
      <ul class="ar-list">${areas.slice(0, 8).map(([n, , , m]) => `<li data-area-link="${slug(n)}"><a href="${pre}service-areas/#${slug(n)}">${n}</a><span>${m} min</span></li>`).join('')}</ul>
      <a class="lnk" href="${pre}service-areas/">All 14 service areas ${ARR}</a>
    </div>
    <div class="ar-map" data-map>${mapSvg(pre)}</div>
  </div>
</section>

<section class="est-sec" data-tone="dark" aria-labelledby="es-h">
  <div class="wrap est-in">
    <div><h2 id="es-h" class="ws">Request a free estimate</h2><p class="lede">A consultant calls within one business day. The drone survey takes about 40 minutes and you do not need to be home.</p>
    <ul class="ticks"><li>Written, itemized estimate</li><li>Full-size material samples</li><li>No pressure, no deposit to hold a date</li></ul></div>
    ${estimateForm(pre)}
  </div>
</section>`,
});

/* ============================ SERVICE PAGES ============================ */
const serviceHero = (pre, s) => {
  const top = `${crumbs(pre, [['Services', ''], [s.name]])}`;
  const H = (cls, inner) => `<section class="shero ${cls}" data-tone="dark">${inner}</section>`;
  const spec = `<dl class="spec"><div><dt>Typical cost</dt><dd>${s.price}</dd></div><div><dt>Timeline</dt><dd>${s.time}</dd></div><div><dt>Best for</dt><dd>${s.tag}</dd></div></dl>`;
  switch (s.hero) {
    case 'estimator':
      return `<section class="shero est-hero" data-tone="dark">
  ${img(pre, s.img, 'Aerial view of a Houston roof replacement halfway done, half new decking and half new shingles', { eager: true, cls: 'sh-bg' })}
  <div class="wrap sh-split">
    <div class="sh-copy">${top}<h1>Roof Replacement in Houston</h1><p class="lede">Tear-off to decking, one matched system, permit handled. Set your home below for a ballpark.</p><a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate ${ARR}</a></div>
    <form class="calc" data-calc aria-label="Roof replacement price estimator">
      <label><span>Home size <b data-calc-sq>2,800</b> sq ft</span><input type="range" min="1200" max="8000" step="100" value="2800" name="sq"></label>
      <fieldset class="seg sm" aria-label="Stories"><label><input type="radio" name="st" value="1"><span>1 story</span></label><label><input type="radio" name="st" value="2" checked><span>2 stories</span></label><label><input type="radio" name="st" value="3"><span>3 stories</span></label></fieldset>
      <label><span>Material</span><select name="mat">${materials.filter((m) => m.key !== 'copper').map((m) => `<option value="${m.key}">${m.name}</option>`).join('')}</select></label>
      <output data-calc-out><small>Estimated installed price</small><b>$18,500 to $26,000</b><span data-calc-note>About 30 squares of roof</span></output>
      <p class="fine">Ballpark only. Your written estimate is based on a drone measurement.</p>
    </form>
  </div>
</section>`;
    case 'symptoms':
      return `<section class="shero sym-hero" data-tone="dark">
  <div class="wrap sh-split">
    <div class="sh-copy">${top}<h1>Roof Repair in Houston</h1><p class="lede">Tap a spot on the photo to see what usually causes it and what the fix costs.</p>${spec}<a class="btn btn-verd" href="${pre}contact/#estimate">Book a Repair Visit ${ARR}</a></div>
    ${hotspots(pre, 'storm-before', 'A Houston home with storm-damaged shingles, a blue tarp and a bent gutter', [[48, 18, 'Missing shingles', 'Wind lifts the seal strip. Repair $450 to $1,200 per slope.'], [60, 25, 'Tarp over open decking', 'Temporary only. Water gets under in the next storm. Repair or replace within weeks.'], [77, 31, 'Bent gutter', 'Water spills behind the fascia and rots it. Rehang $380 to $900.'], [30, 36, 'Gable flashing', 'The most common leak we find. Reflash $650 to $1,800.']], 'dark')}
  </div>
</section>`;
    case 'metal':
      return `<section class="shero metal-hero" data-tone="dark">
  <div class="wrap">${top}<h1 class="mega">Metal Roofing</h1><p class="lede">Standing seam in 24-gauge steel or aluminum. Pick a color and turn the house.</p></div>
  <div class="wrap">${configurator(pre, { lock: 'metal', id: 'metal3d', title: 'Choose your steel', compact: true })}</div>
</section>`;
    case 'shingle':
      return `<section class="shero sh-gauge" data-tone="dark">
  ${img(pre, 'm-shingle', 'Close-up of dimensional architectural shingles in a weathered wood blend', { eager: true, cls: 'sh-bg' })}
  <div class="wrap sh-split">
    <div class="sh-copy">${top}<h1>Architectural Shingles</h1><p class="lede">Laminated, dimensional and nailed six times each for Gulf Coast wind.</p><a class="btn btn-verd" href="${pre}contact/#estimate">Request a Free Estimate ${ARR}</a></div>
    <figure class="gauge" data-gauge="130"><svg viewBox="0 0 300 180" aria-hidden="true"><path class="g-bg" d="M30 160 A120 120 0 0 1 270 160"/><path class="g-fg" pathLength="1" d="M30 160 A120 120 0 0 1 270 160"/>${[0, 40, 80, 120, 160].map((v) => { const a = Math.PI * (1 - v / 160); return `<text x="${150 + Math.cos(a) * 140}" y="${165 - Math.sin(a) * 140}">${v}</text>`; }).join('')}<line class="g-needle" x1="150" y1="160" x2="150" y2="58"/><circle cx="150" cy="160" r="8"/></svg><figcaption><b data-count="130">130</b><span>mph wind rating with our six-nail pattern. Code minimum is 90.</span></figcaption></figure>
  </div>
</section>`;
    case 'tile':
      return `<section class="shero tile-hero" data-tone="dark">
  ${img(pre, 'm-clay', 'Rows of handmade terracotta barrel tiles in warm sun', { eager: true, cls: 'sh-bg' })}
  <div class="wrap">${top}<h1 class="mega"><span>Tile</span> <span>Roofing</span></h1><p class="lede">Fired once, good for a century. Clay and concrete, set by hand.</p>
    <div class="profiles" data-profiles>
      <div class="pf-tabs" role="tablist" aria-label="Tile profiles">${['Barrel', 'S-tile', 'Flat'].map((n, i) => `<button role="tab" type="button" aria-selected="${i === 0}" data-pf="${i}">${n}</button>`).join('')}</div>
      <svg viewBox="0 0 600 120" aria-hidden="true"><path class="pf on" pathLength="1" d="M0 100 ${Array.from({ length: 6 }, (_, i) => `C ${i * 100 + 10} 20, ${i * 100 + 90} 20, ${i * 100 + 100} 100`).join(' ')}"/><path class="pf" pathLength="1" d="M0 70 ${Array.from({ length: 6 }, (_, i) => `C ${i * 100 + 25} 10, ${i * 100 + 50} 10, ${i * 100 + 55} 70 S ${i * 100 + 90} 110, ${i * 100 + 100} 70`).join(' ')}"/><path class="pf" pathLength="1" d="M0 80 ${Array.from({ length: 6 }, (_, i) => `H ${i * 100 + 92} V 62 H ${i * 100 + 100} V 80`).join(' ')}"/></svg>
      <p data-pf-note>Barrel: the classic Mediterranean half-round. Deep shadows, about 11 lb per sq ft.</p>
    </div>
  </div>
</section>`;
    case 'storm':
      return `<section class="shero storm-hero" data-tone="dark">
  <video class="sh-vid" data-src="${pre}assets/video/storm.mp4" poster="${pre}assets/img/storm-poster.webp" muted loop playsinline preload="none" aria-hidden="true"></video>
  <div class="wrap">${top}<h1 class="mega">Storm Damage Restoration</h1>
    <div class="storm-row"><p class="big24"><b data-count="24">24</b><span>hours or less to tarp an open roof, all hurricane season</span></p><p class="lede">Drone documentation, Haag-certified reports and a Roofcraft inspector on the roof with your adjuster.</p></div>
    <div class="btns"><a class="btn btn-verd" href="tel:${biz.phoneE164}">Call the Storm Line ${ARR}</a><a class="btn btn-line" href="${pre}contact/#estimate">Request an Inspection</a></div>
  </div>
</section>`;
    default:
      return `<section class="shero scan-hero" data-tone="dark">
  <div class="wrap sh-split">
    <div class="sh-copy">${top}<h1>Roof Inspection in Houston</h1><p class="lede">A 42-point drone and attic inspection with a photo report in 24 hours.</p>${spec}<a class="btn btn-verd" href="${pre}contact/#estimate">Schedule an Inspection ${ARR}</a></div>
    <figure class="scan" data-scan>${img(pre, s.img, 'A roof inspector photographing a cracked clay tile with a tablet, a drone on the ridge', { eager: true, sizes: '(max-width: 900px) 100vw, 55vw' })}<span class="scan-grid" aria-hidden="true"></span><span class="scan-bar" aria-hidden="true"></span><figcaption><b data-count="42">42</b> points checked<span class="scan-list">${['Field shingles', 'Ridge and hips', 'Valleys', 'Chimney flashing', 'Pipe boots', 'Ventilation', 'Decking', 'Attic moisture'].map((t) => `<i>${t}</i>`).join('')}</span></figcaption></figure>
  </div>
</section>`;
  }
};

const pointPins = { 'roof-replacement': [[36, 46], [62, 30], [82, 80], [22, 78]], 'roof-repair': [[72, 22], [46, 50], [60, 78], [30, 30]], 'metal-roofing': [[40, 26], [56, 34], [70, 22], [24, 60]], 'architectural-shingles': [[48, 38], [74, 46], [30, 40], [62, 24]], 'tile-roofing': [[46, 32], [66, 22], [30, 40], [80, 50]], 'storm-damage-restoration': [[34, 40], [62, 58], [76, 28], [50, 22]], 'roof-inspection': [[70, 42], [40, 60], [24, 36], [56, 72]] };

for (const s of services) {
  const others = services.filter((o) => o.slug !== s.slug);
  const relMats = { 'metal-roofing': ['metal', 'copper'], 'architectural-shingles': ['shingle'], 'tile-roofing': ['clay', 'concrete'], 'roof-replacement': ['shingle', 'metal', 'clay', 'slate'], 'roof-repair': ['shingle', 'clay', 'slate'], 'storm-damage-restoration': ['shingle', 'metal'], 'roof-inspection': ['shingle', 'clay', 'metal'] }[s.slug].map((k) => materials.find((m) => m.key === k));
  page({
    url: `${s.slug}/`, cur: s.slug, og: s.img,
    title: `${s.name} in Houston, TX | Roofcraft`,
    desc: `${s.intro.split('. ')[0]}. Serving River Oaks, West U, Bellaire, Memorial and greater Houston.`.slice(0, 158),
    lds: [crumbsLd([['Home', ''], [s.name, `${s.slug}/`]]), faqLd(s.faqs), { '@context': 'https://schema.org', '@type': 'Service', serviceType: s.name, provider: { '@id': `${SITE}/#business` }, areaServed: { '@type': 'City', name: 'Houston' }, offers: { '@type': 'Offer', description: s.price } }],
    body: (pre) => `
${serviceHero(pre, s)}

<section class="ans" aria-labelledby="ans-h">
  <div class="wrap ans-in">
    <h2 id="ans-h" class="sr">What ${s.name.toLowerCase()} includes</h2>
    <p class="ans-p" data-scrub>${s.intro}</p>
    <dl class="spec light"><div><dt>Typical cost</dt><dd>${s.price}</dd></div><div><dt>Timeline</dt><dd>${s.time}</dd></div><div><dt>Warranty</dt><dd>${s.slug === 'roof-repair' ? '2 to 5 years' : s.slug === 'roof-inspection' ? 'Report in 24 h' : 'Up to 50 years'}</dd></div></dl>
  </div>
</section>

<section class="pts" aria-labelledby="pts-h">
  <div class="wrap pts-in">
    <div class="pts-copy"><h2 id="pts-h" class="ws">What we do differently</h2>
      <ol class="pts-list">${s.points.map(([t, d], i) => `<li data-pt="${i}"${i === 0 ? ' class="on"' : ''}><button type="button"><b>${t}</b><span>${d}</span></button></li>`).join('')}</ol>
    </div>
    <figure class="pts-fig" data-pts>${img(pre, s.slug === 'storm-damage-restoration' ? 'storm-before' : s.slug === 'roof-inspection' ? 'attic' : s.slug === 'metal-roofing' ? 'p-tanglewood' : s.slug === 'tile-roofing' ? 'p-sugarland' : s.slug === 'architectural-shingles' ? 'storm-after' : s.slug === 'roof-repair' ? 's-repair' : 's-crew', '', { sizes: '(max-width: 900px) 100vw, 55vw' })}
      ${pointPins[s.slug].map(([x, y], i) => `<span class="ppin${i === 0 ? ' on' : ''}" style="--x:${x}%;--y:${y}%" aria-hidden="true">${i + 1}</span>`).join('')}
    </figure>
  </div>
</section>

<section class="mats-strip" aria-labelledby="ms-h">
  <div class="wrap"><h2 id="ms-h" class="ws">Materials we use for this</h2>
    <div class="ms-row">${relMats.map((m) => `<a class="ms" href="${pre}materials/#${m.key}">${img(pre, m.img, m.name, { sizes: '(max-width: 700px) 50vw, 25vw', w: 1800, h: 1800 })}<span><b>${m.name}</b><small>${m.life} yrs &middot; ${m.wind} mph</small></span></a>`).join('')}</div>
    <a class="lnk" href="${pre}materials/">Explore Roofing Materials ${ARR}</a>
  </div>
</section>

<section class="sfaq" aria-labelledby="sf-h">
  <div class="wrap sfaq-in"><h2 id="sf-h" class="ws">${s.name} questions</h2>${qaList(s.faqs)}</div>
</section>

<section class="rel" aria-labelledby="rel-h">
  <div class="wrap"><h2 id="rel-h">Other services</h2></div>
  <ul class="rel-row">${others.map((o) => `<li><a href="${pre}${o.slug}/">${img(pre, o.img, '', { sizes: '320px' })}<span><b>${o.name}</b><small>${o.short}</small></span></a></li>`).join('')}</ul>
</section>

${ctaBand(pre)}`,
  });
}

/* ============================ ABOUT ============================ */
page({
  url: 'about/', cur: 'about/', og: 'founder',
  title: 'About Roofcraft | Houston Roofing Studio Since 2009',
  desc: 'Roofcraft is a Houston roofing studio founded in 2009 by roofer Mateo Alvarez. Employed crews, manufacturer certified installs, Haag certified inspectors.',
  lds: [crumbsLd([['Home', ''], ['About', 'about/']])],
  body: (pre) => `
<section class="ab-hero" data-tone="dark">
  <div class="wrap ab-in">
    <div class="ab-copy">${crumbs(pre, [['About']])}
      <p class="ab-year" aria-hidden="true">2009</p>
      <h1>One crew that grew into a roofing studio</h1>
      <p class="lede">Mateo Alvarez started Roofcraft with one truck, one crew and a slate roof in West U. Today eleven crews build roofs across Houston, and Mateo still walks every job before it starts.</p>
    </div>
    <figure class="ab-port clip">${img(pre, 'founder', 'Mateo Alvarez, founder of Roofcraft, on a job site in West University Place', { eager: true, sizes: '(max-width: 900px) 100vw, 40vw', w: 1800, h: 2250 })}<figcaption>Mateo Alvarez, founder and project lead</figcaption></figure>
  </div>
</section>

<section class="fac" aria-labelledby="ab-h">
  <div class="wrap fac-in"><h2 id="ab-h" class="fac-h"><span class="ws">We think like architects and work like craftsmen.</span></h2></div>
  <div class="wrap" data-draw>${elevation()}</div>
</section>

<section class="vals" aria-labelledby="vl-h">
  <div class="wrap"><h2 id="vl-h" class="ws">Three things we will not compromise</h2>
    <div class="vals-row">
      ${[['m-copper', 'Details you can see', 'Soldered copper, hand-cut hips, straight courses from the street.'], ['attic', 'Details you cannot', 'Decking, ventilation and flashing get the same care as the finish.'], ['s-crew', 'Our own people', 'Every installer is on our payroll, trained in-house and insured.']].map(([im, t, d]) => `<figure class="val rv">${img(pre, im, '', { sizes: '(max-width: 900px) 100vw, 33vw' })}<figcaption><b>${t}</b><span>${d}</span></figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="creds" aria-labelledby="cd-h">
  <div class="wrap"><h2 id="cd-h" class="ws">Credentials</h2>
    <ul class="cred-row">${[['RCAT', 'Licensed roofing contractor'], ['Haag', 'Certified residential inspectors'], ['$5M', 'General liability coverage'], ['50 yr', 'Manufacturer system warranties'], ['10 yr', 'Roofcraft workmanship warranty'], ['A+', 'Better Business Bureau']].map(([b, t]) => `<li class="rv"><b>${b}</b><span>${t}</span></li>`).join('')}</ul>
  </div>
</section>

${ctaBand(pre, 'Meet us at your house.', 'Schedule a consultation with a Roofcraft designer and see full-size samples on your own roofline.')}`,
});

/* ============================ PROJECTS ============================ */
const styles = [...new Set(projects.map((p) => p.style))];
page({
  url: 'projects/', cur: 'projects/', og: 'p-memorial',
  title: 'Roofing Projects in Houston | Roofcraft Project Gallery',
  desc: 'Slate, clay tile, standing-seam metal and architectural shingle roofs by Roofcraft in River Oaks, West U, Memorial, the Heights, Bellaire and beyond.',
  lds: [crumbsLd([['Home', ''], ['Projects', 'projects/']]), { '@context': 'https://schema.org', '@type': 'ImageGallery', name: 'Roofcraft projects', image: projects.map((p) => `${SITE}/assets/img/${p.img}.webp`) }],
  body: (pre) => `
<section class="pj-hero" data-tone="dark">
  <div class="pj-mosaic" aria-hidden="true">${projects.map((p) => img(pre, p.img, '', { sizes: '25vw' })).join('')}</div>
  <div class="wrap pj-hero-in">${crumbs(pre, [['Projects']])}<h1 class="mega">The gallery</h1><p class="lede">${projects.length} recent roofs, filtered by the architecture underneath them.</p></div>
</section>
<section class="pj" aria-label="Projects">
  <div class="wrap">
    <div class="filters" role="group" aria-label="Filter by style" data-filters><button type="button" aria-pressed="true" data-f="all">All styles</button>${styles.map((s) => `<button type="button" aria-pressed="false" data-f="${s}">${s}</button>`).join('')}</div>
    <div class="pj-grid">${projects.map((p, i) => `<article class="pj-card rv" id="${p.slug}" data-style="${p.style}" style="--i:${i}">
      <div class="pj-img">${img(pre, p.img, `${p.name} in ${p.area}: ${p.mat}`, { sizes: '(max-width: 900px) 100vw, 50vw' })}</div>
      <div class="pj-meta"><span>${p.area} &middot; ${p.year}</span><h2>${p.name}</h2><p>${p.note}</p>
      <dl><div><dt>Roof</dt><dd>${p.mat}</dd></div><div><dt>Size</dt><dd>${p.sq}</dd></div><div><dt>On site</dt><dd>${p.days} days</dd></div></dl></div>
    </article>`).join('')}</div>
  </div>
</section>
${ctaBand(pre, 'Your house could be next.', 'Tell us about your home and we will show you projects with the same architecture.')}`,
});

/* ============================ MATERIALS ============================ */
page({
  url: 'materials/', cur: 'materials/', og: 'm-clay',
  title: 'Roofing Materials Catalog | Metal, Slate, Tile, Shingle | Roofcraft Houston',
  desc: 'Compare standing-seam metal, natural slate, clay and concrete tile, architectural shingles and copper: lifespan, wind rating, weight, heat and installed cost in Houston.',
  lds: [crumbsLd([['Home', ''], ['Materials', 'materials/']])],
  body: (pre) => `
<section class="mt-hero" data-tone="dark">
  <div class="mt-tiles" aria-hidden="true">${materials.map((m) => `<div style="background-image:url(${pre}assets/img/${m.img}-800.webp)"></div>`).join('')}</div>
  <div class="wrap mt-hero-in">${crumbs(pre, [['Materials']])}<h1 class="mega">Material catalog</h1><p class="lede">Six materials, compared on what matters in Houston.</p></div>
</section>
<section class="cmp" data-compare data-mats='${JSON.stringify(materials.map(({ key, name, life, wind, weight, heat, cost }) => ({ key, name, life, wind, weight, heat, cost }))).replace(/'/g, '&#39;')}' aria-labelledby="cmp-h">
  <div class="wrap">
    <h2 id="cmp-h" class="ws">Compare two side by side</h2>
    <div class="cmp-pick"><label><span class="sr">First material</span><select data-a>${materials.map((m, i) => `<option value="${m.key}"${i === 0 ? ' selected' : ''}>${m.name}</option>`).join('')}</select></label><span class="vs">vs</span><label><span class="sr">Second material</span><select data-b>${materials.map((m, i) => `<option value="${m.key}"${i === 1 ? ' selected' : ''}>${m.name}</option>`).join('')}</select></label></div>
    <div class="cmp-rows">${[['life', 'Lifespan', 'years', 100], ['wind', 'Wind rating', 'mph', 180], ['heat', 'Heat reflection', '/ 10', 10], ['weight', 'Weight', 'lb / sq ft', 12]].map(([k, n, u, max]) => `<div class="cmp-row" data-k="${k}" data-max="${max}"><span class="cmp-n">${n}</span><div class="cmp-bars"><i class="a"><b></b></i><i class="b"><b></b></i></div><span class="cmp-v"><b data-va></b><b data-vb></b><small>${u}</small></span></div>`).join('')}</div>
  </div>
</section>
<section class="cat" aria-label="Materials">
  <div class="wrap cat-grid">${materials.map((m) => `<article class="cat-card rv" id="${m.key}">
    <div class="cat-img">${img(pre, m.img, `${m.name} close-up`, { sizes: '(max-width: 900px) 100vw, 33vw', w: 1800, h: 1800 })}</div>
    <h2>${m.name}</h2><p>${m.note}</p>
    <dl><div><dt>Life</dt><dd>${m.life} yrs</dd></div><div><dt>Wind</dt><dd>${m.wind} mph</dd></div><div><dt>Installed</dt><dd>${m.cost}/sq ft</dd></div></dl>
    <p class="cat-best">Best on: ${m.best}</p>
    <ul class="sw" aria-label="Colors">${m.colors.map(([n, c]) => `<li style="--c:${c}" title="${n}"><span class="sr">${n}</span></li>`).join('')}</ul>
  </article>`).join('')}</div>
</section>
${configurator(pre, { id: 'try', title: 'See it on a house' })}
${ctaBand(pre, 'Hold the real thing.', 'We bring full-size samples to your home so you can see them against your brick, stone and trim.')}`,
});

/* ============================ PROCESS ============================ */
page({
  url: 'process/', cur: 'process/', og: 's-crew',
  title: 'Our Roofing Process | From Consultation to Warranty | Roofcraft Houston',
  desc: 'How a Roofcraft roof gets built: consultation, drone survey, design and samples, permits, a clean build and a final walkthrough with your registered warranty.',
  lds: [crumbsLd([['Home', ''], ['Process', 'process/']]), { '@context': 'https://schema.org', '@type': 'HowTo', name: 'How Roofcraft builds a new roof', step: process.map(([t, , d]) => ({ '@type': 'HowToStep', name: t, text: d })) }],
  body: (pre) => `
<section class="pr-hero" data-tone="dark">
  <div class="wrap">${crumbs(pre, [['Process']])}<h1 class="mega">Sixteen days, drawn out</h1><p class="lede">A typical replacement, from first visit to registered warranty.</p></div>
  ${blueprint(pre, true)}
</section>
<section class="pr-steps" aria-label="Process in detail">
  <div class="wrap">${process.map(([t, d, p], i) => `<article class="pr-step rv${i % 2 ? ' flip' : ''}">
    ${img(pre, ['consult', 's-inspection', 'samples', 'p-heights', 's-replace', 'p-riveroaks'][i], '', { sizes: '(max-width: 900px) 100vw, 50vw' })}
    <div><span class="bp-day">${d}</span><h2>${t}</h2><p>${p}</p></div>
  </article>`).join('')}</div>
</section>
${ctaBand(pre, 'Start with step one.', 'Schedule a consultation and we will walk the roof with you this week.')}`,
});

/* ============================ SERVICE AREAS ============================ */
page({
  url: 'service-areas/', cur: 'service-areas/', og: 'p-heights',
  title: 'Roofing Service Areas | Houston, River Oaks, West U, Bellaire, Katy | Roofcraft',
  desc: 'Roofcraft serves Houston, River Oaks, West University Place, Bellaire, Memorial, the Heights, Tanglewood, Meyerland, Sugar Land, Katy, The Woodlands, Pearland and Clear Lake.',
  lds: [crumbsLd([['Home', ''], ['Service Areas', 'service-areas/']])],
  body: (pre) => `
<section class="sa" aria-labelledby="sa-h">
  <div class="wrap">${crumbs(pre, [['Service Areas']])}<h1 id="sa-h" class="mega">Where we work</h1></div>
  <div class="wrap sa-in">
    <div class="sa-map" data-map>${mapSvg(pre, true)}</div>
    <ul class="sa-list">${areas.map(([n, , , m, c]) => `<li id="${slug(n)}" data-area-link="${slug(n)}" tabindex="0"><b>${n}</b><span>${m} min from the studio</span><span>${c} roofs</span></li>`).join('')}</ul>
  </div>
</section>
<section class="sa-notes">
  <div class="wrap sa-grid">${[['Historic districts', 'Houston Heights, Woodland Heights and Old Sixth Ward require approval for visible roof changes. We prepare the application and drawings.'], ['Deed restrictions', 'River Oaks, West U and Tanglewood restrict materials and colors. We bring the approved list to your consultation.'], ['Coastal wind zones', 'Clear Lake and areas toward Galveston Bay need higher wind ratings and aluminum or stainless fasteners.'], ['Flood-prone areas', 'In Meyerland and along Brays Bayou we raise mechanical penetrations and check attic ventilation after flooding.']].map(([t, d]) => `<article class="rv"><h2>${t}</h2><p>${d}</p></article>`).join('')}</div>
</section>
${ctaBand(pre)}`,
});

/* ============================ LEARN ============================ */
page({
  url: 'learn/', cur: 'learn/', og: 'm-metal',
  title: 'Roofing Guides for Houston Homeowners | Roofcraft Learn',
  desc: 'Practical guides on roofing materials, costs, hurricane preparation and design for Houston homes, written by the Roofcraft team.',
  lds: [crumbsLd([['Home', ''], ['Learn', 'learn/']])],
  body: (pre) => {
    const [lead, ...rest] = articles;
    return `
<section class="lr">
  <div class="wrap">${crumbs(pre, [['Learn']])}
    <header class="lr-mast"><h1 class="mega">Field notes</h1><p>Roofing guides for Houston homes, from the people on the roof.</p></header>
    <a class="lr-lead" href="${pre}learn/${lead.slug}/">${img(pre, lead.img, '', { sizes: '(max-width: 900px) 100vw, 60vw' })}<span><small>${lead.read} read</small><b>${lead.title}</b><span>${lead.dek}</span></span></a>
    <div class="lr-grid">${rest.map((a) => `<a class="lr-card rv" href="${pre}learn/${a.slug}/">${img(pre, a.img, '', { sizes: '(max-width: 900px) 100vw, 45vw' })}<small>${a.read} read</small><b>${a.title}</b><span>${a.dek}</span></a>`).join('')}</div>
  </div>
</section>
${ctaBand(pre)}`;
  },
});

const cost30 = () => {
  const yrs = [0, 5, 10, 15, 20, 25, 30];
  const sh = [22, 22.6, 23.4, 24.4, 25.6, 50, 52];
  const mt = [48, 48, 48.4, 48.4, 48.8, 48.8, 49.2];
  const X = (i) => 60 + i * 140, Y = (v) => 300 - v * 4.6;
  const line = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ');
  return `<figure class="c30"><svg viewBox="0 0 960 340" role="img" aria-label="Cumulative cost over 30 years: shingles start at $22,000 and reach $52,000 after a second roof at year 25; metal starts at $48,000 and reaches about $49,000">
    ${[0, 20, 40, 60].map((v) => `<line class="gl" x1="60" x2="900" y1="${Y(v)}" y2="${Y(v)}"/><text x="50" y="${Y(v) + 4}" text-anchor="end">$${v}k</text>`).join('')}
    ${yrs.map((y, i) => `<text x="${X(i)}" y="325" text-anchor="middle">Year ${y}</text>`).join('')}
    <path class="ln sh" pathLength="1" d="${line(sh)}"/><path class="ln mt" pathLength="1" d="${line(mt)}"/>
    <text class="lab sh" x="${X(6) - 6}" y="${Y(52) - 12}" text-anchor="end">Shingles, two roofs: $52k</text><text class="lab mt" x="${X(6) - 6}" y="${Y(49.2) + 26}" text-anchor="end">Metal, one roof: $49k</text>
  </svg><figcaption>Cumulative cost for a 2,800 sq ft home in today's dollars. Roofcraft estimates.</figcaption></figure>`;
};

for (const a of articles) {
  page({
    url: `learn/${a.slug}/`, cur: 'learn/', og: a.img,
    title: `${a.title} | Roofcraft`,
    desc: a.dek,
    lds: [crumbsLd([['Home', ''], ['Learn', 'learn/'], [a.title, `learn/${a.slug}/`]]), { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, datePublished: a.date, author: { '@type': 'Organization', name: biz.name }, publisher: { '@id': `${SITE}/#business` }, image: `${SITE}/assets/img/${a.img}.webp` }],
    body: (pre) => `
<div class="readbar" aria-hidden="true"><i></i></div>
<article class="art">
  <header class="art-head wrap">${crumbs(pre, [['Learn', 'learn/'], [a.title]])}<h1>${a.title}</h1><p class="lede">${a.dek}</p><p class="art-meta">Roofcraft studio &middot; <time datetime="${a.date}">${new Date(a.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time> &middot; ${a.read} read</p></header>
  <figure class="art-img wrap">${img(pre, a.img, '', { eager: true, sizes: '(max-width: 1100px) 100vw, 1100px' })}</figure>
  <div class="art-body">${a.body.map(([k, v]) => k === 'p' ? `<p>${v}</p>` : k === 'h2' ? `<h2>${v}</h2>` : k === 'ul' ? `<ul>${v.map((x) => `<li>${x}</li>`).join('')}</ul>` : k === 'chart' ? cost30() : '').join('\n')}</div>
</article>
${ctaBand(pre)}`,
  });
}

/* ============================ FAQ ============================ */
const allQ = faqs.flatMap((g) => g.items.map((q) => [...q, g.group]));
page({
  url: 'faq/', cur: 'faq/', og: 's-inspection',
  title: 'Roofing FAQ | Costs, Materials, Storms and Insurance | Roofcraft Houston',
  desc: 'Answers to common roofing questions in Houston: roof costs, the best materials for heat and hurricanes, insurance claims, warranties and how Roofcraft works.',
  lds: [crumbsLd([['Home', ''], ['FAQ', 'faq/']]), faqLd(allQ)],
  body: (pre) => `
<section class="fq" data-faq aria-labelledby="fq-h">
  <div class="wrap">${crumbs(pre, [['FAQ']])}<h1 id="fq-h" class="mega">Questions, answered</h1></div>
  <div class="wrap fq-in">
    <div class="fq-index">${faqs.map((g) => `<h2>${g.group}</h2><ul>${g.items.map(([q]) => { const i = allQ.findIndex((x) => x[0] === q); return `<li><button type="button" data-q="${i}" aria-controls="ans-${i}"${i === 0 ? ' aria-current="true"' : ''}>${q}</button></li>`; }).join('')}</ul>`).join('')}</div>
    <div class="fq-panel" aria-live="polite">${allQ.map(([q, a, g], i) => `<article id="ans-${i}" class="fq-a${i === 0 ? ' on' : ''}"><small>${g}</small><h3>${q}</h3><p>${a}</p><a class="lnk" href="${pre}contact/#estimate">Ask us about your roof ${ARR}</a></article>`).join('')}</div>
  </div>
</section>
${ctaBand(pre)}`,
});

/* ============================ CONTACT ============================ */
const days = Array.from({ length: 10 }, (_, i) => i);
page({
  url: 'contact/', cur: 'contact/', og: 'consult',
  title: 'Contact Roofcraft | Free Roof Estimate in Houston, TX',
  desc: `Request a free roof estimate or schedule a design consultation with Roofcraft. Call ${biz.phone} or visit our studio at ${biz.street}, Houston.`,
  lds: [crumbsLd([['Home', ''], ['Contact', 'contact/']])],
  body: (pre) => `
<section class="ct-hero" data-tone="dark">
  ${img(pre, 'consult', 'A Roofcraft consultant showing roof samples to homeowners at their kitchen island', { eager: true, cls: 'sh-bg' })}
  <div class="wrap">${crumbs(pre, [['Contact']])}<h1 class="mega">Let us see the roof</h1>
    <div class="ct-tiles">
      <a href="tel:${biz.phoneE164}"><small>Call the studio</small><b>${biz.phone}</b></a>
      <a href="mailto:${biz.email}"><small>Email</small><b class="em">${biz.email}</b></a>
      <a href="#consult"><small>Visit</small><b>${biz.street}</b></a>
    </div>
  </div>
</section>
<section class="ct" aria-labelledby="ct-h">
  <div class="wrap ct-in">
    <div><h2 id="ct-h" class="ws">Request a free estimate</h2><p class="lede">Answer four questions. A consultant calls within one business day.</p>${estimateForm(pre)}</div>
    <aside class="ct-side" id="consult">
      <h2>Schedule a consultation</h2>
      <p>Meet a designer at your home with full-size samples. Pick a day:</p>
      <div class="days" data-days role="radiogroup" aria-label="Consultation day">${days.map((i) => `<button type="button" role="radio" aria-checked="${i === 1}" data-day-off="${i + 1}"></button>`).join('')}</div>
      <div class="slots" role="radiogroup" aria-label="Time">${['8:00 am', '10:30 am', '1:00 pm', '3:30 pm'].map((t, i) => `<button type="button" role="radio" aria-checked="${i === 0}">${t}</button>`).join('')}</div>
      <a class="btn btn-ink" href="#estimate" data-book>Schedule a Consultation ${ARR}</a>
      <p class="fine" data-book-note hidden>Held for you. Fill in the form so we can confirm. (Sample site: nothing was sent.)</p>
      <h3>Studio hours</h3>${hoursTable()}
      <p class="fine">${biz.street}, ${biz.city}, TX ${biz.zip}. Parking behind the building off Morningside Drive.</p>
    </aside>
  </div>
</section>`,
});

/* ---------- sitemap, robots, favicon ---------- */
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>2026-12-09</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'assets/img/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#11181d"/><path d="M6 30 L20 14 L34 30" fill="none" stroke="#7fb5a8" stroke-width="3.5"/><path d="M13 30 L20 22 L27 30" fill="none" stroke="#f4f4f1" stroke-width="3"/></svg>');
console.log(`Built ${pages.length} pages`);
