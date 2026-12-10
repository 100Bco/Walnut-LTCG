// Builds the SmileLab static site. Run from sites/smilelab: node _src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stepArt, costChart, fitMeter, growthChart, paySplit, cadence, tipArt } from './viz.mjs';
import { biz, treatments, team, reviews, worries, needs, journey, insurers, membership, estimator, articles, faqs } from './content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.smilelabatx.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const T = Object.fromEntries(treatments.map((t) => [t.slug, t]));
const ARR = '<span class="arr" aria-hidden="true">&rarr;</span>';
const SMILE = 'M2 2 Q50 13 98 2';
const wm = (pre, cls = 'wm') => `<a class="${cls}" href="${pre}" aria-label="SmileLab home">SmileLab<svg viewBox="0 0 100 9" preserveAspectRatio="none" aria-hidden="true"><path d="${SMILE}"/></svg></a>`;

const img = (pre, name, alt, { sizes = '100vw', eager = false, cls = '', w = 1600, h = 1000 } = {}) =>
  `<img${cls ? ` class="${cls}"` : ''} src="${pre}assets/img/${name}-800.webp" srcset="${pre}assets/img/${name}-800.webp 800w, ${pre}assets/img/${name}.webp 1600w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;

/* ---------- JSON-LD ---------- */
const dentistLd = () => ({
  '@context': 'https://schema.org', '@type': 'Dentist', '@id': `${SITE}/#practice`,
  name: biz.name, alternateName: biz.short, url: `${SITE}/`, image: `${SITE}/assets/img/exterior.webp`,
  telephone: biz.phoneE164, email: biz.email, priceRange: '$$', foundingDate: String(biz.founded),
  address: { '@type': 'PostalAddress', streetAddress: biz.street, addressLocality: biz.city, addressRegion: 'TX', postalCode: biz.zip, addressCountry: 'US' },
  geo: { '@type': 'GeoCoordinates', latitude: biz.lat, longitude: biz.lon },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '07:30', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Friday', opens: '07:30', closes: '15:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '13:00' },
  ],
  areaServed: biz.neighborhoods.map((n) => ({ '@type': 'Place', name: `${n}, Austin, TX` })),
  aggregateRating: { '@type': 'AggregateRating', ratingValue: biz.rating, reviewCount: biz.reviewCount },
  paymentAccepted: 'Cash, Credit Card, Dental Insurance, CareCredit, Sunbit',
  medicalSpecialty: ['Dentistry', 'Orthodontic', 'CosmeticDentistry', 'PediatricDentistry'],
  employee: team.map((m) => ({ '@type': 'Person', name: m.name, jobTitle: m.role })),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Dental treatments', itemListElement: treatments.map((t) => ({ '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: t.name, url: `${SITE}/${t.slug}/` } })) },
});
const crumbsLd = (trail) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITE}/${u}` })) });
const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

/* ---------- Shell ---------- */
function head({ title, desc, url, pre, lds = [], og = 'hero' }) {
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${url}">
<meta name="theme-color" content="#f3f5f7">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(biz.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${url}">
<meta property="og:image" content="${SITE}/assets/img/${og}.webp">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="US-TX">
<meta name="geo.placename" content="Austin">
<meta name="geo.position" content="${biz.lat};${biz.lon}">
<link rel="icon" href="${pre}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${pre}assets/css/site.css">
${[dentistLd(), ...lds].map(ld).join('\n')}
</head>`;
}

const NAV = [['about/', 'About'], ['team/', 'Team'], ['insurance-payment/', 'Insurance'], ['learn/', 'Learn'], ['faq/', 'FAQ'], ['contact/', 'Contact']];

function header(pre, cur) {
  const dd = treatments.map((t) => `<a href="${pre}${t.slug}/">${img(pre, t.img, '', { sizes: '52px', w: 52, h: 52 })}<span><b>${t.name}</b><small>${t.tag}</small></span></a>`).join('');
  const isT = T[cur];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr">
  <div class="wrap hdr-in">
    ${wm(pre)}
    <nav class="nav" aria-label="Main">
      <div class="dd"><button type="button" aria-expanded="false" aria-haspopup="true"${isT ? ' aria-current="page"' : ''}>Treatments</button><div class="dd-panel">${dd}</div></div>
      ${NAV.map(([u, n]) => `<a href="${pre}${u}"${cur === u ? ' aria-current="page"' : ''}>${n}</a>`).join('\n      ')}
    </nav>
    <div class="hdr-cta">
      <a class="tel" href="tel:${biz.phoneE164}">${biz.phone}</a>
      <a class="btn btn-coral" href="${pre}book/">Book Your Visit</a>
    </div>
    <button class="menu-btn" type="button" data-menu-open aria-controls="menu" aria-expanded="false">Menu</button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu">
  <div class="menu-top">${wm(pre)}<button class="menu-btn" style="display:inline-flex" type="button" data-menu-close>Close</button></div>
  <ul>
    <li><a href="${pre}">Home</a></li>
    <li><a href="${pre}general-dentistry/">Treatments</a></li>
    ${treatments.map((t) => `<li class="sub"><a href="${pre}${t.slug}/">${t.name}</a></li>`).join('\n    ')}
    ${NAV.map(([u, n]) => `<li><a href="${pre}${u}">${n}</a></li>`).join('\n    ')}
  </ul>
  <div class="menu-foot">
    <a href="tel:${biz.phoneE164}">${biz.phone}</a>
    <span>${biz.hoursShort}</span>
    <a class="btn btn-coral" href="${pre}book/">Book Your Visit ${ARR}</a>
  </div>
</div>`;
}

function footer(pre) {
  return `<footer class="ft">
  <div class="wrap">
    <div class="ft-grid">
      <div>
        ${wm(pre)}
        <p class="cta-line">Modern, gentle dentistry on South Congress for adults, teens and kids.</p>
        <a class="btn btn-coral" href="${pre}book/">Book Your Visit ${ARR}</a>
      </div>
      <div><h3>Treatments</h3><ul>${treatments.map((t) => `<li><a href="${pre}${t.slug}/">${t.name}</a></li>`).join('')}</ul></div>
      <div><h3>Practice</h3><ul>
        <li><a href="${pre}about/">About SmileLab</a></li><li><a href="${pre}team/">Our dentists</a></li><li><a href="${pre}insurance-payment/">Insurance and payment</a></li><li><a href="${pre}learn/">Learn</a></li><li><a href="${pre}faq/">FAQ</a></li><li><a href="${pre}contact/">Contact</a></li>
      </ul></div>
      <div><h3>Visit</h3><ul>
        <li>${biz.street}<br>${biz.city}, TX ${biz.zip}</li>
        <li><a href="tel:${biz.phoneE164}">${biz.phone}</a></li>
        <li><a href="mailto:${biz.email}">${biz.email}</a></li>
        <li>${biz.hoursShort}</li>
      </ul></div>
    </div>
    <div class="ft-big" aria-hidden="true">Smile<span>Lab</span></div>
    <div class="ft-low">
      <span>&copy; 2026 ${biz.name}. Sample website for demonstration. Not a real dental practice.</span>
      <span>Content is general information, not medical advice. Results vary by person.</span>
    </div>
  </div>
</footer>`;
}

function page({ url, title, desc, cur, lds, body, three = false, og }) {
  const depth = url ? url.split('/').filter(Boolean).length : 0;
  const pre = '../'.repeat(depth);
  const html = `${head({ title, desc, url, pre, lds, og })}
<body>
${header(pre, cur)}
<main id="main">
${body(pre)}
</main>
${footer(pre)}
<script type="importmap">{"imports":{"three":"${pre || './'}assets/vendor/three.module.min.js"}}</script>
<script src="${pre}assets/js/main.js" defer></script>
${three ? `<script type="module" src="${pre}assets/js/tooth3d.js"></script>` : ''}
</body>
</html>
`;
  const out = path.join(ROOT, url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  pages.push(url);
}
const pages = [];

const crumbs = (pre, trail) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${pre}">Home</a>${trail.map(([n, u]) => `<span aria-hidden="true">/</span>${u ? `<a href="${pre}${u}">${n}</a>` : `<span aria-current="page">${n}</span>`}`).join('')}</nav>`;
const qaList = (items, open = false) => `<div class="qa">${items.map(([q, a], i) => `<details${open && i === 0 ? ' open' : ''}><summary><span class="qt">${esc(q)}</span><span class="pm" aria-hidden="true"></span></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>`;
const hoursTable = () => `<table class="hours"><caption class="sr">Office hours</caption><tbody>${biz.hours.map(([d, h]) => `<tr data-day="${d}"><td>${d}</td><td>${h}</td></tr>`).join('')}</tbody></table>`;
const ba = (pre, label = 'Compare before and after') => `<div class="ba">
  ${img(pre, 'smile-after', 'After: brighter, evenly shaped front teeth', { sizes: '(max-width: 860px) 100vw, 50vw', w: 1600, h: 1600 })}
  ${img(pre, 'smile-before', 'Before: yellowed teeth with a gap between the front teeth', { sizes: '(max-width: 860px) 100vw, 50vw', cls: 'bef', w: 1600, h: 1600 })}
  <span class="bar"></span><span class="knob" aria-hidden="true">&harr;</span>
  <span class="tag l">Before</span><span class="tag r">After</span>
  <input type="range" min="0" max="100" value="50" aria-label="${label}">
</div>`;
const ctaEnd = (pre, h, p, image = 'walkout', href = 'book/', btn = 'Book Your Visit') => `<section class="cta-end"><div class="wrap"><div class="cta-box rv">
  <div class="t"><h2>${h}</h2><p class="lede">${p}</p><div class="btns"><a class="btn btn-ink" href="${pre}${href}">${btn} ${ARR}</a><a class="btn btn-ghost" href="tel:${biz.phoneE164}">Call ${biz.phone}</a></div></div>
  ${img(pre, image, '', { sizes: '(max-width: 860px) 100vw, 50vw' })}
</div></div></section>`;
const planBox = (pre) => `<div class="plan rv" data-plan='${JSON.stringify(membership).replace(/'/g, '&#39;')}'>
  <h3>No insurance? Join the SmileLab Membership</h3>
  <fieldset class="seg" style="margin-top:18px"><legend class="sr">Plan for</legend>
    <label><input type="radio" name="who" value="adult" checked><span>Adult</span></label>
    <label><input type="radio" name="who" value="child"><span>Child</span></label>
  </fieldset>
  <div class="plan-price" data-plan-price>$${membership.adult.price}<small>/ month</small></div>
  <ul data-plan-list>${membership.adult.items.map((x) => `<li>${x}</li>`).join('')}</ul>
  <a class="btn btn-coral" href="${pre}book/?service=membership">Join at your first visit ${ARR}</a>
</div>`;
const tick = '<span class="tick" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M4 9.5l3 3L14 5.5"/></svg></span>';

/* Parallax hero (home): 5 scenes, 3 depth planes each, driven by scroll progress */
function parallaxHero(pre) {
  // b = base placement per cutout: [tx, ty, scale, originX, originY] as frame fractions
  const B = { '1-mid': [-0.05, 0.1, 1, 0, 1], '1-near': [0.17, -0.18, 1, 1, 0], '2-mid': [0, 0, 0.68, 0, 1], '2-near': [0, 0, 1, 0.5, 0.5], '3-mid': [-0.04, 0.12, 1, 0, 1], '3-near': [0.1, 0.22, 1, 1, 1], '4-near': [-0.08, -0.28, 1, 0, 0], '5-mid': [-0.05, 0.22, 1, 0, 1], '5-near': [0.06, 0.42, 1, 1, 1] };
  const L = (n, k, alt = '') => `<img class="layer z-${k}" src="${pre}assets/layers/s${n}-${k}-3840.webp" alt="${esc(alt)}" width="3840" height="2160"${B[n + '-' + k] ? ` data-b="${B[n + '-' + k].join(',')}"` : ''}${n > 2 ? ' loading="lazy"' : ''}>`;
  const scenes = [
    { n: 1, fx: 0.5, alt: 'The SmileLab studio on South Congress: white brick, a black steel storefront and a coral front door in late afternoon sun' },
    { n: 2, fx: 0.6, alt: 'A receptionist smiling behind a light oak counter in the sunny SmileLab lobby' },
    { n: 3, fx: 0.7, alt: 'A hygienist adjusting the exam light beside a dental chair in a sunlit treatment room' },
    { n: 4, fx: 0.64, alt: 'A dentist pointing at a 3D model of a molar on a wall screen while a patient watches' },
    { n: 5, fx: 0.7, alt: 'A woman laughing at a cafe table on a sunny patio after her dental visit' },
  ];
  const book = `<a class="btn btn-coral" href="${pre}book/">Book Your Visit ${ARR}</a>`;
  return `<section class="ph" data-ph aria-label="Welcome to SmileLab">
  <div class="ph-stick">
    <div class="ph-stage">
      ${scenes.map((s) => `<div class="ph-scene" data-fx="${s.fx}">
        <div class="ph-frame">
          ${L(s.n, 'scene', s.alt)}
          ${s.n === 1 ? '<p class="ph-title" aria-hidden="true">SmileLab</p>' : ''}
          ${L(s.n, 'mid')}
          ${L(s.n, 'near')}
        </div>
      </div>`).join('\n      ')}
    </div>
    <div class="ph-copies">
      <div class="ph-copy c1">
        <h1><span class="sr">SmileLab Dental Studio: </span>Gentle, modern dentistry on South Congress.</h1>
        <p>Checkups, cosmetic care, aligners and implants for the whole family. New patients seen the same week.</p>
        <div class="btns">${book}<a class="btn btn-ghost" href="#finder">Explore Our Treatments</a></div>
      </div>
      <div class="ph-copy c2">
        <h2>Seen on time, usually the same week</h2>
        <p>Visits start as early as 7:30, so you can come before work. We keep the schedule loose enough that you are in the chair within ten minutes of checking in.</p>
      </div>
      <div class="ph-copy c3">
        <h2>A 3D scan instead of the goopy tray</h2>
        <p>Our intraoral scanner maps your teeth in about two minutes. Crowns, aligners and night guards start from an exact digital model, with no impression putty.</p>
      </div>
      <div class="ph-copy c4">
        <h2>See your plan and the price first</h2>
        <p>Your dentist walks you through every photo and scan on the big screen, then hands you a written plan with your insurance estimate before anything starts.</p>
      </div>
      <div class="ph-copy c5">
        <h2>Healthy teeth and a smile you like.</h2>
        <p>&#9733; ${biz.rating} from ${biz.reviewCount} Google reviews. ${biz.street}, Austin.</p>
        <div class="btns">${book}<a class="btn btn-ghost" href="tel:${biz.phoneE164}">Call ${biz.phone}</a></div>
      </div>
    </div>
  </div>
</section>`;
}

/* ============================ HOME ============================ */
page({
  url: '', cur: '', three: true,
  title: 'SmileLab Dental Studio | Dentist in South Austin, TX',
  desc: 'Modern, gentle dentist on South Congress in Austin. Checkups, cosmetic dentistry, whitening, veneers, clear aligners, implants and kids care. Book your visit today.',
  lds: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: biz.name, url: `${SITE}/` }],
  body: (pre) => `
${parallaxHero(pre)}

<section class="wor" data-worries aria-labelledby="wor-h">
  <div class="wor-stick"><div class="wrap wor-grid">
    <div class="wor-copy">
      <h2 id="wor-h" class="ws">Nervous about the dentist? Ask us anything.</h2>
      <p class="lede muted">These are the questions new patients ask most. The answers are how we actually run our visits.</p>
      <div class="wor-photos">
        <figure>${img(pre, 'calm', 'Nervous patient in the waiting room', { sizes: '420px', w: 1817, h: 2272 })}<figcaption>Before the first visit</figcaption></figure>
        <figure>${img(pre, 'calm', 'The same patient relaxed with headphones and tea', { sizes: '420px', w: 1817, h: 2272 })}<figcaption>Twenty minutes later</figcaption></figure>
      </div>
    </div>
    <div class="chat" role="log" aria-label="Common questions and answers">
      <div class="chat-top"><span class="av" aria-hidden="true">S</span><div><b>SmileLab front desk</b><small>Usually replies in a few minutes by text</small></div></div>
      <div class="chat-body"></div>
      <div class="chat-foot"><span class="chat-count">0 of ${worries.length} answered</span><span>Text us at ${biz.text}</span></div>
      <div hidden>${worries.map(([q, a]) => `<div data-pair><p class="bub q">${esc(q)}</p><p class="bub typing" aria-hidden="true"><i></i><i></i><i></i></p><p class="bub a">${esc(a)}</p></div>`).join('')}</div>
    </div>
  </div></div>
</section>

<section class="fnd sec dark" id="finder" data-tone="dark" data-finder aria-labelledby="fnd-h">
  <div class="wrap">
    <div class="fnd-top">
      <h2 id="fnd-h" class="ws">What brings you in?</h2>
      <fieldset class="chips"><legend class="sr">Choose what you need</legend>
        ${needs.map((n, i) => `<label><input type="radio" name="need" value="${n.key}"${i ? '' : ' checked'}><span>${n.label}</span></label>`).join('\n        ')}
      </fieldset>
    </div>
    <div class="fnd-card rv">
      <div class="fnd-imgs">${needs.map((n, i) => img(pre, n.img, '', { sizes: '(max-width: 860px) 100vw, 56vw', cls: i ? '' : 'on' })).join('')}</div>
      <div class="fnd-txt"><div class="fnd-swap">
        <h3 data-f-title>${needs[0].title}</h3>
        <p data-f-line>${needs[0].line}</p>
        <ul data-f-meta>${needs[0].meta.map((m) => `<li>${m}</li>`).join('')}</ul>
        <p style="margin-top:22px"><a class="btn btn-coral" data-f-link data-pre="${pre}" href="${pre}${needs[0].link}">${needs[0].cta} ${ARR}</a></p>
      </div></div>
    </div>
    <script type="application/json">${JSON.stringify(needs)}</script>
  </div>
</section>

<section class="lab sec" data-tooth3d aria-labelledby="lab-h">
  <div class="wrap lab-grid">
    <div class="lab-stage"><canvas aria-label="3D model of three teeth in the gum. Drag to turn it."></canvas><span class="hint">Drag to turn</span></div>
    <div>
      <h2 id="lab-h" class="ws">See how each treatment works</h2>
      <p class="muted">Pick a treatment to watch it on a 3D model. It is the same kind of preview we use in the chair.</p>
      <fieldset class="modes"><legend class="sr">Treatment to show</legend>
        <label><input type="radio" name="mode" value="healthy" checked>Healthy tooth <small>Checkups</small></label>
        <label><input type="radio" name="mode" value="whitening">Whitening <small>1 to 2 weeks</small></label>
        <label><input type="radio" name="mode" value="veneer">Veneer <small>2 to 3 visits</small></label>
        <label><input type="radio" name="mode" value="aligner">Clear aligner <small>6 to 18 months</small></label>
        <label><input type="radio" name="mode" value="implant">Implant <small>3 to 6 months</small></label>
      </fieldset>
      <p class="lab-cap" data-cap aria-live="polite"></p>
      <div hidden>
        <span data-capfor="healthy">Enamel on the outside, a living root below the gum. Regular cleanings keep both healthy. <a class="link" href="${pre}general-dentistry/">General dentistry</a></span>
        <span data-capfor="whitening">A peroxide gel lifts stains from inside the enamel. The tooth stays the same shape, only lighter. <a class="link" href="${pre}teeth-whitening/">Teeth whitening</a></span>
        <span data-capfor="veneer">A thin porcelain shell bonds to the front of the tooth to change its shape and color. <a class="link" href="${pre}veneers/">Porcelain veneers</a></span>
        <span data-capfor="aligner">A clear tray applies gentle, steady pressure. Each new tray moves teeth a fraction of a millimeter. <a class="link" href="${pre}clear-aligners/">Clear aligners</a></span>
        <span data-capfor="implant">A titanium post replaces the root, a connector sits on top, and a custom crown finishes it. <a class="link" href="${pre}dental-implants/">Dental implants</a></span>
      </div>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="ba-h">
  <div class="wrap ba-grid">
    ${ba(pre)}
    <div>
      <h2 id="ba-h" class="ws">One smile, four weeks apart</h2>
      <p class="lede muted" style="margin-top:18px">Take-home whitening plus bonding to close a small gap. No drilling, no anesthesia.</p>
      <ul class="ba-list">
        <li><span>Treatment</span><b>Whitening and bonding</b></li>
        <li><span>Visits</span><b>2</b></li>
        <li><span>Time</span><b>4 weeks</b></li>
        <li><span>Shade change</span><b>A3.5 to B1</b></li>
      </ul>
      <p class="fine">Sample case shown with patient consent. Your results depend on your teeth, habits and the treatment you choose.</p>
      <p style="margin-top:22px"><a class="btn btn-ink" href="${pre}cosmetic-dentistry/">Schedule a Smile Consultation ${ARR}</a></p>
    </div>
  </div>
</section>

<section class="jr sec" data-journey aria-labelledby="jr-h">
  <div class="wrap">
    <div class="jr-head"><h2 id="jr-h" class="ws">Your first visit, step by step</h2><p class="lede muted" style="margin-inline:auto">About 75 minutes from coffee to checkout, with no surprises on the bill.</p></div>
    <div class="jr-list" role="list">
      ${journey.map((j, i) => `<div class="stop" role="listitem"><figure class="stop-img">${img(pre, j.img, j.t, { sizes: '(max-width: 860px) 100vw, 45vw' })}</figure><div class="stop-txt"><span class="stop-n">${i + 1}</span><h3>${j.t}</h3><p class="muted">${j.d}</p></div></div>`).join('\n      ')}
      <svg class="jr-svg" aria-hidden="true"><path class="base"/><path class="draw"/></svg>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="team-h">
  <div class="wrap">
    <div class="team-head"><h2 id="team-h" class="ws">The people behind your smile</h2><a class="link" href="${pre}team/">Meet the whole team</a></div>
    <div class="strips">
      ${team.map((m, i) => `<a class="strip${i ? '' : ' on'}" href="${pre}team/#${m.slug}">${img(pre, m.img, `${m.name}, ${m.role}`, { sizes: '(max-width: 860px) 100vw, 50vw' })}<span class="strip-txt"><b>${m.name}</b><span>${m.role}</span><p>${m.note}</p></span></a>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="ins-h">
  <div class="wrap ins-grid">
    <div data-ins-check>
      <h2 id="ins-h" class="ws">Insurance, sorted before you sit down</h2>
      <p class="lede muted" style="margin:18px 0 26px">We are in network with most PPO plans and show your share in writing first.</p>
      <div class="field"><label for="ins-sel">Your dental plan</label>
        <select id="ins-sel"><option value="">Choose your plan</option>${insurers.map((n) => `<option>${n}</option>`).join('')}<option value="other">Another PPO plan</option><option value="none">I do not have insurance</option></select></div>
      <p class="ins-result" aria-live="polite"><span class="ic" aria-hidden="true">&#10003;</span><span>Pick your plan to see how we work with it.</span></p>
      <p style="margin-top:22px"><a class="link" href="${pre}insurance-payment/">Estimate your cost</a></p>
    </div>
    ${planBox(pre)}
  </div>
</section>

<section class="sec" style="background:var(--paper)" data-deck aria-labelledby="rev-h">
  <div class="wrap dk-grid">
    <div>
      <p class="dk-score" aria-hidden="true">${biz.rating}<span>&#9733;</span></p>
      <h2 id="rev-h" style="font-size:clamp(1.8rem,3vw,2.8rem);margin:16px 0 12px">${biz.reviewCount} neighbors rate us ${biz.rating} on Google</h2>
      <p class="muted">Drag a card or use the arrows to read more.</p>
      <div class="dk-ctrl"><button class="rbtn" type="button" data-prev aria-label="Previous review">&larr;</button><button class="rbtn" type="button" data-next aria-label="Next review">&rarr;</button></div>
    </div>
    <div class="deck">
      ${reviews.map((r) => `<article class="card">${img(pre, r.img, '', { sizes: '(max-width: 860px) 100vw, 30vw' })}<div class="ct"><div><div class="stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div><blockquote>&ldquo;${esc(r.text)}&rdquo;</blockquote></div><div class="who"><b>${r.name}</b><span>${r.area} &middot; ${r.treat}</span></div></div></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="visit" aria-labelledby="visit-h">
  ${img(pre, 'exterior', 'SmileLab Dental Studio storefront on South Congress Avenue')}
  <div class="wrap"><div class="visit-card rv">
    <h2 id="visit-h">Come see us on South Congress</h2>
    <p>${biz.street}<br>${biz.city}, TX ${biz.zip}</p>
    ${hoursTable()}
    <div class="btns"><a class="btn btn-coral" href="${pre}book/">Book Your Visit ${ARR}</a><a class="btn btn-ghost" href="${pre}contact/">Directions</a></div>
    <p class="nbhd">${biz.parking} A short drive from ${biz.neighborhoods.slice(0, 5).join(', ')}.</p>
  </div></div>
</section>`,
});

/* ============================ TREATMENT HEROES ============================ */
const heroCopy = (pre, t, extra = '') => `${crumbs(pre, [['Treatments', 'general-dentistry/'], [t.name]])}
<h1 class="ws">${t.h1}</h1>
<p class="lede" style="margin:22px 0 28px">${t.lede}</p>
${extra}<div class="btns"><a class="btn btn-coral" href="${pre}book/?service=${t.slug}">${t.slug === 'cosmetic-dentistry' || t.slug === 'veneers' ? 'Schedule a Smile Consultation' : 'Book Your Visit'} ${ARR}</a><a class="btn btn-ghost" href="#how">How it works</a></div>`;

const shades = [['C4', '#c8a66b'], ['A4', '#d2ae72'], ['A3.5', '#dbbb83'], ['A3', '#e3c895'], ['A2', '#ebd6aa'], ['B2', '#f0e0bd'], ['A1', '#f5ead2'], ['B1', '#faf4e6']];

const heroes = {
  'general-dentistry': (pre, t) => `<section class="h-tl"><div class="wrap h-tl-grid">
  <div>${heroCopy(pre, t)}</div>
  <div class="clock rv" data-clock aria-label="What happens during a 60 minute checkup">
    <div class="clock-top"><span>Your checkup, minute by minute</span><span class="tm">00 min</span></div>
    <div class="clock-img">${img(pre, 'clean', 'Hygienist cleaning a relaxed patient\'s teeth', { sizes: '(max-width: 860px) 100vw, 45vw', eager: true })}</div>
    <ol>
      <li data-min="0"><b>0 min</b><span>Check-in, coffee and a quick health review</span></li>
      <li data-min="10"><b>10 min</b><span>Low-dose digital x-rays and a 3D scan</span></li>
      <li data-min="20"><b>20 min</b><span>Gentle cleaning at your pace</span></li>
      <li data-min="45"><b>45 min</b><span>Exam with your dentist</span></li>
      <li data-min="55"><b>55 min</b><span>Your plan and costs, in writing</span></li>
    </ol>
    <div class="clock-bar"><i></i></div>
  </div>
</div></section>`,
  'cosmetic-dentistry': (pre, t) => `<section class="h-ba"><div class="wrap h-ba-grid">
  <div>${heroCopy(pre, t)}<p class="fine" style="margin-top:22px">Drag the photo to compare. Sample case: whitening and bonding over four weeks.</p></div>
  <div class="rv">${ba(pre, 'Compare this patient before and after cosmetic treatment')}</div>
</div></section>`,
  'teeth-whitening': (pre, t) => `<section class="h-sh"><div class="wrap h-sh-grid">
  <div>${heroCopy(pre, t)}</div>
  <div data-shade class="rv">
    <div class="shade-img">${img(pre, 'smile-after', 'Close-up of a smile used to preview whitening shades', { sizes: '(max-width: 860px) 100vw, 45vw', eager: true, w: 1600, h: 1600 })}<span class="tint"></span></div>
    <div class="shade-ui">
      <div class="shade-scale" aria-hidden="true">${shades.map(([n, c]) => `<i style="background:${c}">${n}</i>`).join('')}</div>
      <label class="sr" for="shade-r">Preview a whitening shade</label>
      <input id="shade-r" class="range" type="range" min="0" max="100" value="20">
      <div class="shade-read"><span class="muted">Drag to preview your shade</span><span>Shade <b data-shade-out>A3</b></span></div>
    </div>
  </div>
</div></section>`,
  veneers: (pre, t) => `<section class="h-ed">
  <div class="wrap">${crumbs(pre, [['Treatments', 'general-dentistry/'], [t.name]])}
    <h1 class="h-ed-type"><span>Thin porcelain,</span><span>made by hand</span></h1>
    <div class="h-ed-img clip">${img(pre, t.img, 'A ceramist hand-finishing a porcelain veneer in the lab', { sizes: '(max-width: 860px) 100vw, 58vw', eager: true })}</div>
  </div>
  <div class="h-ed-copy"><p class="lede">${t.lede}</p><div class="btns"><a class="btn btn-coral" href="${pre}book/?service=${t.slug}">Schedule a Smile Consultation ${ARR}</a></div></div>
</section>`,
  'clear-aligners': (pre, t) => `<section class="h-wk" data-weeks="40"><div class="h-wk-stick"><div class="wrap h-wk-grid">
  <div>${crumbs(pre, [['Treatments', 'general-dentistry/'], [t.name]])}
    <h1 class="ws">${t.h1}</h1>
    <p class="lede" style="margin:22px 0 4px">${t.lede}</p>
    <ul class="wk-stages">
      <li data-from="1"><span>3D scan and your preview</span><b>Week 1</b></li>
      <li data-from="2"><span>First trays, worn about 22 hours a day</span><b>Weeks 2 to 12</b></li>
      <li data-from="12"><span>Check-in and refinements</span><b>Every 6 to 10 weeks</b></li>
      <li data-from="38"><span>Retainers keep your result</span><b>Week 40</b></li>
    </ul>
    <div class="btns" style="margin-top:24px"><a class="btn btn-coral" href="${pre}book/?service=${t.slug}">Book Your Visit ${ARR}</a></div>
  </div>
  <div class="wk-ring" data-3d-group>
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="45"/><circle class="fg" cx="50" cy="50" r="45"/></svg>
    <div class="wk-ph" data-3d="aligner-hero">${img(pre, 'aligner', 'A clear aligner tray held between two fingers', { sizes: '560px', eager: true })}</div>
    <div class="wk-num" aria-hidden="true"><small>Week</small><b data-wk-num>1</b><small>of about 40</small></div>
  </div>
</div></div></section>`,
  'dental-implants': (pre, t) => `<section class="h-3d" data-tooth3d data-scroll><div class="h-3d-stick"><div class="wrap h-3d-grid">
  <div>${crumbs(pre, [['Treatments', 'general-dentistry/'], [t.name]])}
    <h1 class="ws">${t.h1}</h1>
    <p class="lede" style="margin:22px 0 4px">${t.lede}</p>
    <ol class="parts">
      <li data-at="0.18"><span class="sw" style="background:#f1ece2"></span><span><b>The damaged tooth comes out</b>Gently, with the area fully numbed</span></li>
      <li data-at="0.42"><span class="sw" style="background:#9aa3ad"></span><span><b>Titanium post</b>Replaces the root and bonds with bone</span></li>
      <li data-at="0.62"><span class="sw" style="background:#c9ced4"></span><span><b>Abutment</b>The small connector above the gum</span></li>
      <li data-at="0.88"><span class="sw" style="background:#f6f2ea"></span><span><b>Custom crown</b>Shaded to match your other teeth</span></li>
    </ol>
    <div class="btns" style="margin-top:24px"><a class="btn btn-coral" href="${pre}book/?service=${t.slug}">Book an Implant Consult ${ARR}</a></div>
  </div>
  <div class="lab-stage"><canvas aria-label="3D model of a dental implant being assembled as you scroll"></canvas></div>
</div></div></section>`,
  'kids-dentistry': (pre, t) => `<section class="h-kid">
  <svg class="star" viewBox="0 0 100 100" style="left:6%;top:24%" aria-hidden="true"><path d="M50 0l12 38h38L69 61l12 39-31-24-31 24 12-39L0 38h38z"/></svg>
  <svg class="star" viewBox="0 0 100 100" style="right:4%;bottom:10%;width:110px;height:110px" aria-hidden="true"><path d="M50 0l12 38h38L69 61l12 39-31-24-31 24 12-39L0 38h38z"/></svg>
  <div class="wrap h-kid-grid">
    <div>${crumbs(pre, [['Treatments', 'general-dentistry/'], [t.name]])}<h1 class="ws">${t.h1}</h1><p class="lede" style="margin:22px 0 28px">${t.lede}</p>
      <div class="btns"><a class="btn btn-ink" href="${pre}book/?service=${t.slug}">Book a Kids Visit ${ARR}</a><a class="btn btn-ghost" href="#how">What happens</a></div></div>
    <div style="position:relative">
      <div class="blob">${img(pre, 'kids', 'A smiling child in the dental chair wearing fun sunglasses', { sizes: '(max-width: 860px) 100vw, 50vw', eager: true })}</div>
      <span class="stk a" style="left:-4%;top:12%">Ceiling TVs</span>
      <span class="stk b" style="right:-2%;top:44%">Pick your flavor</span>
      <span class="stk c" style="left:8%;bottom:4%">Prize wall</span>
    </div>
  </div>
</section>`,
};

const relatedFor = (slug) => treatments.filter((t) => t.slug !== slug).slice(0, 4);

treatments.forEach((t) => {
  page({
    url: `${t.slug}/`, cur: t.slug, three: t.slug === 'dental-implants', title: t.title, desc: t.desc, og: t.img,
    lds: [
      { '@context': 'https://schema.org', '@type': 'MedicalProcedure', name: t.name, description: t.desc, url: `${SITE}/${t.slug}/`, howPerformed: t.steps.map((s) => s[1]).join(' '), provider: { '@id': `${SITE}/#practice` } },
      faqLd(t.faqs),
      crumbsLd([['Home', ''], ['Treatments', 'general-dentistry/'], [t.name, `${t.slug}/`]]),
    ],
    body: (pre) => `${heroes[t.slug](pre, t)}

<section class="sec" aria-labelledby="fit-h">
  <div class="wrap fit-grid">
    <figure class="fit-img clip" style="margin:0">${img(pre, t.slug === 'teeth-whitening' ? 'mirror' : t.slug === 'clear-aligners' ? 'aligner-desk' : t.slug === 'dental-implants' ? 'consult' : t.slug === 'kids-dentistry' ? 'kid-chair' : t.slug === 'veneers' ? 'cosmetic' : t.slug === 'cosmetic-dentistry' ? 'screen' : 'consult-chair', '', { sizes: '(max-width: 860px) 100vw, 50vw' })}${fitMeter()}</figure>
    <div>
      <h2 id="fit-h" class="ws">Is ${t.name.toLowerCase()} right for you?</h2>
      <p class="lede muted" style="margin-top:18px">Tap the ones that sound like you.</p>
      <ul class="fit-list" data-fit>${t.fit.map((f) => `<li><button type="button" aria-pressed="false">${tick}<span>${f}</span></button></li>`).join('')}</ul>
      <p class="muted" style="margin-top:24px">Not sure? A visit with ${t.slug === 'clear-aligners' ? 'Dr. Alvarez' : t.slug === 'dental-implants' ? 'Dr. Okafor' : t.slug === 'kids-dentistry' ? 'Dr. Hollis' : 'one of our dentists'} answers it in one appointment.</p>
    </div>
  </div>
</section>

<section class="sec dark" id="how" data-tone="dark" aria-labelledby="how-h">
  <div class="wrap">
    <div class="how-head"><h2 id="how-h" class="ws">How it works</h2><p class="lede muted">${t.time}. Every step explained before it happens.</p></div>
    <ol class="track" data-3d-group data-3d-tone="dark">${t.steps.map(([h, d], i) => `<li><span class="n">${i + 1}</span><div class="s3d" data-3d="${h}">${stepArt(h)}</div><h3>${h}</h3><p class="muted">${d}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec" aria-labelledby="cost-h">
  <div class="wrap cost">
    <div class="cost-big rv">
      <h2 id="cost-h" class="ws">What it costs</h2>
      <p class="v">${t.price}</p>
      <p>You get a written estimate with your insurance applied before anything starts. <a class="link" href="${pre}insurance-payment/">Estimate your share</a></p>
    </div>
    ${costChart(t.slug)}
  </div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="qa-h">
  <div class="wrap two">
    <div><h2 id="qa-h" class="ws">Questions we hear about ${t.name.toLowerCase()}</h2><p class="muted" style="margin-top:18px">More answers on our <a class="link" href="${pre}faq/">FAQ page</a>.</p></div>
    ${qaList(t.faqs, true)}
  </div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="rel-h">
  <div class="wrap">
    <h2 id="rel-h" class="ws" style="margin-bottom:34px">Often paired with</h2>
    <div class="rows">${relatedFor(t.slug).map((r) => `<a class="row" href="${pre}${r.slug}/" data-img="${pre}assets/img/${r.img}-800.webp"><b>${r.name}</b><span>${r.tag}</span><span class="go" aria-hidden="true">&rarr;</span></a>`).join('')}</div>
  </div>
</section>

${ctaEnd(pre, t.slug === 'cosmetic-dentistry' || t.slug === 'veneers' ? 'See your new smile before you decide' : 'Ready when you are', `Book online in two minutes or call ${biz.phone}. Early, evening and Saturday times.`, 'walkout', `book/?service=${t.slug}`, t.slug === 'cosmetic-dentistry' || t.slug === 'veneers' ? 'Schedule a Smile Consultation' : 'Book Your Visit')}`,
  });
});

/* ============================ ABOUT ============================ */
page({
  url: 'about/', cur: 'about/', title: 'About SmileLab | Modern Dentist on South Congress, Austin', og: 'lobby',
  desc: 'SmileLab Dental Studio opened on South Congress in 2016 to make dental visits calmer and clearer. Meet our approach, our technology and our values.',
  lds: [crumbsLd([['Home', ''], ['About', 'about/']])],
  body: (pre) => `
<section class="h-mo"><div class="wrap">
  <div class="h-mo-top"><div>${crumbs(pre, [['About']])}<h1 class="ws">A dental studio built around how you feel</h1></div><p class="lede muted">Opened on South Congress in ${biz.founded} by Dr. Priya Raman, after ten years in practices that felt rushed.</p></div>
  <div class="mosaic">
    <figure class="m1">${img(pre, 'lobby', 'The SmileLab lounge with plants and a coffee bar', { sizes: '45vw', eager: true })}</figure>
    <figure class="m2">${img(pre, 'room', 'A bright treatment room with a window', { sizes: '35vw' })}</figure>
    <figure class="m3">${img(pre, 'team-group', 'The SmileLab team together', { sizes: '25vw' })}</figure>
    <figure class="m4">${img(pre, 'desk', 'The front desk', { sizes: '18vw' })}</figure>
    <figure class="m5">${img(pre, 'family', 'A family after their visit', { sizes: '18vw' })}</figure>
    <figure class="m6"><span>Since ${biz.founded}</span></figure>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <p class="scrub" data-scrub>We believe a dental visit should feel like a good appointment with a doctor who has time for you. Clear answers, gentle hands, and a bill you saw coming.</p>
</div></section>

<section class="sec" style="padding-top:0" aria-labelledby="val-h"><div class="wrap">
  <h2 id="val-h" class="ws" style="margin-bottom:34px">What we promise every patient</h2>
  <div class="vals">
    <div class="val rv"><span class="k">0</span><p><b>Lectures.</b> Whether it has been six months or six years, we start from today.</p></div>
    <div class="val rv" style="--d:.1s"><span class="k">100%</span><p><b>Costs in writing</b> with your insurance applied, before any treatment starts.</p></div>
    <div class="val rv" style="--d:.2s"><span class="k">1 hand</span><p><b>Raised pauses everything.</b> You are in charge of the pace in the chair.</p></div>
  </div>
</div></section>

<section class="sec" style="padding-top:0" aria-labelledby="gr-h"><div class="wrap">
  <div class="how-head"><h2 id="gr-h" class="ws">Ten years of neighbors</h2><p class="lede muted" style="max-width:36ch">Patients seen each year since we opened with two chairs in ${biz.founded}.</p></div>
  ${growthChart()}
</div></section>

<section class="sec dark" data-tone="dark" aria-labelledby="tech-h"><div class="wrap">
  <div class="how-head"><h2 id="tech-h" class="ws">Technology that makes visits shorter</h2><p class="lede muted">Less guessing, fewer retakes, more time talking with you.</p></div>
  <div class="tech">
    <figure class="rv"><div class="ti">${img(pre, 'scanner', 'An intraoral 3D scanner', { sizes: '(max-width: 860px) 100vw, 33vw' })}</div><h3>3D intraoral scans</h3><p class="muted">No goopy molds. A five minute scan for aligners, crowns and night guards.</p></figure>
    <figure class="rv" style="--d:.1s"><div class="ti">${img(pre, 'screen', 'A dentist showing a patient a 3D scan on screen', { sizes: '(max-width: 860px) 100vw, 33vw' })}</div><h3>Your teeth on screen</h3><p class="muted">See what we see, then decide together.</p></figure>
    <figure class="rv" style="--d:.2s"><div class="ti">${img(pre, 'sterile', 'Sealed, sterilized dental instruments', { sizes: '(max-width: 860px) 100vw, 33vw' })}</div><h3>Hospital-grade sterilization</h3><p class="muted">Every instrument is sealed and tracked from autoclave to tray.</p></figure>
  </div>
</div></section>

${ctaEnd(pre, 'Come say hi', 'Tour the studio, meet the team, and leave with a plan you understand.', 'family')}`,
});

/* ============================ TEAM ============================ */
page({
  url: 'team/', cur: 'team/', title: 'Our Dentists | SmileLab Dental Studio, Austin TX', og: 'team-group',
  desc: 'Meet the SmileLab dentists: Dr. Priya Raman, Dr. Daniel Okafor, orthodontist Dr. Sofia Alvarez, kids dentist Dr. Ben Hollis and lead hygienist Grace Kim.',
  lds: [crumbsLd([['Home', ''], ['Team', 'team/']]), ...team.map((m) => ({ '@context': 'https://schema.org', '@type': 'Person', name: m.name, jobTitle: m.role, honorificSuffix: m.cred, alumniOf: m.school, worksFor: { '@id': `${SITE}/#practice` } }))],
  body: (pre) => `
<section class="h-nm"><div class="wrap">
  ${crumbs(pre, [['Team']])}
  <h1 class="ws" style="max-width:16ch">Five people who will know your name</h1>
  <ul class="nm-list">${team.map((m) => `<li><a href="#${m.slug}">${img(pre, m.img, '', { sizes: '64px', cls: 'mob', w: 64, h: 64 })}<b>${m.name}</b><span>${m.role}</span></a></li>`).join('')}</ul>
  <div class="cursor-ph" aria-hidden="true">${team.map((m) => img(pre, m.img, '', { sizes: '280px' })).join('')}</div>
</div></section>

<section class="sec" style="padding-top:20px"><div class="wrap">
  ${team.map((m) => `<article class="bio" id="${m.slug}">
    <div class="bio-img clip">${img(pre, m.img, `${m.name}, ${m.role} at SmileLab`, { sizes: '(max-width: 860px) 100vw, 40vw' })}</div>
    <div><h2>${m.name}, ${m.cred}</h2><p class="role">${m.role}</p><p class="lede">${m.note}</p>
      <dl><dt>Education</dt><dd>${m.school}</dd><dt>At SmileLab since</dt><dd>${m.since}</dd><dt>Off the clock</dt><dd>${m.fun}</dd></dl></div>
  </article>`).join('\n  ')}
</div></section>

${ctaEnd(pre, 'Pick your dentist', 'Tell us who you would like to see when you book. We will do our best to match.', 'team-group')}`,
});

/* ============================ INSURANCE ============================ */
const insFaq = faqs.find((g) => g.group === 'Insurance and cost').items;
page({
  url: 'insurance-payment/', cur: 'insurance-payment/', title: 'Dental Insurance and Payment Options | SmileLab Austin', og: 'desk',
  desc: 'SmileLab is in network with most PPO dental plans in Austin. Estimate your cost, see our $29 membership for patients without insurance, and financing options.',
  lds: [faqLd(insFaq), crumbsLd([['Home', ''], ['Insurance and payment', 'insurance-payment/']])],
  body: (pre) => `
<section class="h-est"><div class="wrap h-est-grid">
  <div>${crumbs(pre, [['Insurance and payment']])}<h1 class="ws">Know your cost before you sit down</h1><p class="lede" style="margin-top:22px">Pick a treatment and how you plan to pay. We confirm your exact share for free before every visit.</p></div>
  <div class="est rv" data-est='${JSON.stringify(estimator)}'>
    <div class="field"><label for="e-t">Treatment</label><select id="e-t" name="treat">${estimator.map((e) => `<option value="${e.key}">${e.name}</option>`).join('')}</select></div>
    <div class="field"><label for="e-c">How you will pay</label><select id="e-c" name="cover"><option value="ppo">PPO dental insurance</option><option value="member">SmileLab Membership</option><option value="none">No insurance</option></select></div>
    <div class="est-out" aria-live="polite"><div><small>Full fee</small><b data-full>$0</b></div><div class="you"><small>Your estimated share</small><b data-you>$0</b></div></div>
    <div class="est-bar" aria-hidden="true"><i class="ins"></i><i class="pt"></i></div>
    <small data-est-note style="color:#b7c1d3"></small>
  </div>
</div></section>

<section class="sec" style="padding-top:40px" aria-labelledby="ins-h"><div class="wrap">
  <div class="how-head"><h2 id="ins-h" class="ws">In network with most PPO plans</h2><p class="muted" style="max-width:40ch">Do not see yours? Most PPO plans let you see any dentist. We check your benefits for free.</p></div>
  <div class="logo-wall">${insurers.map((n) => `<span>${n}</span>`).join('')}</div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap ins-grid">
  <div><h2 class="ws">No insurance, no problem</h2><p class="lede muted" style="margin-top:18px">A flat monthly fee for the care most people need, with 15% off everything else. Cancel anytime after 12 months.</p></div>
  ${planBox(pre)}
</div></section>

<section class="sec" style="padding-top:0" aria-labelledby="pay-h"><div class="wrap">
  <h2 id="pay-h" class="ws" style="margin-bottom:34px">Ways to pay</h2>
  ${paySplit()}
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap two">
  <div><h2 class="ws">Cost questions</h2></div>
  ${qaList(insFaq)}
</div></section>

${ctaEnd(pre, 'We will check your benefits for free', 'Share your plan when you book and we will confirm coverage before your visit.', 'desk')}`,
});

/* ============================ LEARN ============================ */
const tips = [['2 min', 'Brush twice a day for two full minutes with a soft brush.'], ['1x', 'Floss or use a water flosser once a day, ideally at night.'], ['3 mo', 'Replace your toothbrush or brush head every three months.'], ['30 min', 'Wait about 30 minutes after acidic drinks before brushing.']];
page({
  url: 'learn/', cur: 'learn/', title: 'Learn: Dental Care Articles from Austin Dentists | SmileLab', og: articles[0].img,
  desc: 'Plain-English dental care articles from the SmileLab dentists in Austin: checkups, whitening, clear aligners vs braces and everyday tips.',
  lds: [crumbsLd([['Home', ''], ['Learn', 'learn/']])],
  body: (pre) => {
    const [a0, ...rest] = articles;
    const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    return `
<section class="h-mag"><div class="wrap">
  ${crumbs(pre, [['Learn']])}
  <div class="mast"><h1>Learn</h1><p>Straight answers about your teeth from the SmileLab dentists. Updated monthly.</p></div>
  <div class="mag">
    <article class="mag-lead rv"><a href="${pre}learn/${a0.slug}/"><div class="im">${img(pre, a0.img, '', { sizes: '(max-width: 860px) 100vw, 60vw', eager: true })}</div><p class="meta">${fmt(a0.date)} &middot; ${a0.read} min read</p><h2>${a0.title}</h2><p class="muted">${a0.desc}</p></a></article>
    <div class="mag-side">${rest.map((a) => `<article class="rv"><a href="${pre}learn/${a.slug}/"><div class="im">${img(pre, a.img, '', { sizes: '140px' })}</div><div><p class="meta">${fmt(a.date)} &middot; ${a.read} min read</p><h3>${a.title}</h3></div></a></article>`).join('')}</div>
  </div>
</div></section>
<section class="sec" style="padding-top:0" aria-labelledby="tips-h"><div class="wrap">
  <h2 id="tips-h" class="ws" style="margin-bottom:34px">Four numbers worth remembering</h2>
  <div class="mag-tips" data-3d-group>${tips.map(([k, p], i) => `<div class="tip rv" style="--d:${i * 0.08}s"><div class="s3d tip3d" data-3d="${['tip-timer', 'tip-floss', 'tip-cal', 'tip-juice'][i]}">${tipArt[i]}</div><span class="k">${k}</span><p>${p}</p></div>`).join('')}</div>
</div></section>
${ctaEnd(pre, 'Have a question we did not cover?', `Text us at ${biz.text}. A real person on our team will answer.`, 'consult')}`;
  },
});

articles.forEach((a, idx) => {
  const fmt = new Date(a.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const author = idx === 2 ? team[2] : idx === 1 ? team[0] : team[4];
  page({
    url: `learn/${a.slug}/`, cur: 'learn/', title: `${a.title} | SmileLab Austin`, desc: a.desc, og: a.img,
    lds: [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.desc, datePublished: a.date, image: `${SITE}/assets/img/${a.img}.webp`, author: { '@type': 'Person', name: author.name }, publisher: { '@id': `${SITE}/#practice` }, mainEntityOfPage: `${SITE}/learn/${a.slug}/` }, crumbsLd([['Home', ''], ['Learn', 'learn/'], [a.title, `learn/${a.slug}/`]])],
    body: (pre) => `<div class="read-bar" aria-hidden="true"></div>
<section class="art-head"><div class="wrap">
  ${crumbs(pre, [['Learn', 'learn/'], [a.title]])}
  <h1 class="ws">${a.title}</h1>
  <p class="lede muted">${a.desc}</p>
</div></section>
<div class="wrap">
  <div class="art-img clip">${img(pre, a.img, '', { eager: true })}</div>
  <div class="art">
    <aside><span><b style="color:var(--ink)">${author.name}</b><br>${author.role}</span><span>${fmt}</span><span>${a.read} min read</span><a class="link" href="${pre}book/">Book Your Visit</a></aside>
    <div class="art-body">
      ${a.body.map(([k, v]) => k === 'viz' ? cadence() : k === 'ul' ? `<ul>${v.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<${k}>${v}</${k}>`).join('\n      ')}
      <p class="note">This article is general information, not a diagnosis. Your dentist can tell you what fits your mouth and health history.</p>
    </div>
  </div>
</div>
${ctaEnd(pre, 'Talk it through in person', 'Bring your questions to a checkup. We will answer them with your own x-rays on screen.', 'consult-chair')}`,
  });
});

/* ============================ FAQ ============================ */
page({
  url: 'faq/', cur: 'faq/', title: 'Dental FAQ | SmileLab Dental Studio, Austin TX', og: 'consult',
  desc: 'Answers about first visits, dental insurance, costs, whitening, veneers, clear aligners, kids visits and parking at SmileLab on South Congress in Austin.',
  lds: [faqLd(faqs.flatMap((g) => g.items)), crumbsLd([['Home', ''], ['FAQ', 'faq/']])],
  body: (pre) => `
<section class="h-q"><div class="wrap">
  <div style="display:flex;justify-content:center">${crumbs(pre, [['FAQ']])}</div>
  <h1 class="ws">What would you like to know?</h1>
  <div class="qsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><label class="sr" for="qs">Search questions</label><input id="qs" type="search" placeholder="Try insurance, kids or whitening" data-qsearch autocomplete="off"></div>
  <div class="qtags">${['insurance', 'nervous', 'kids', 'whitening', 'aligners', 'parking'].map((t) => `<button type="button">${t}</button>`).join('')}</div>
  <p class="qcount" aria-live="polite"></p>
</div></section>
<div class="wrap"><div class="qgroups">
  ${faqs.map((g) => `<section class="qgrp"><h2>${g.group}</h2>${qaList(g.items)}</section>`).join('\n  ')}
</div></div>
${ctaEnd(pre, 'Still wondering?', `Call ${biz.phone} or text ${biz.text}. We usually answer within a few minutes during office hours.`, 'desk', 'contact/', 'Contact us')}`,
});

/* ============================ BOOK ============================ */
const reasons = [...treatments.map((t) => [t.slug, t.name, t.time]), ['emergency', 'Tooth pain', 'Same-day when possible'], ['membership', 'Join the membership', 'Starts with a checkup']];
const days = [['Monday', 'Mon'], ['Tuesday', 'Tue'], ['Wednesday', 'Wed'], ['Thursday', 'Thu'], ['Friday', 'Fri'], ['Saturday', 'Sat']];
const times = ['7:30 am', '8:30 am', '10:00 am', '11:30 am', '1:00 pm', '2:30 pm', '4:00 pm', '5:00 pm'];
page({
  url: 'book/', cur: 'book/', title: 'Book a Dental Appointment in Austin | SmileLab', og: 'lobby',
  desc: 'Book your dental visit at SmileLab on South Congress in Austin. Pick a reason, a day and a time in under two minutes. New patients welcome.',
  lds: [crumbsLd([['Home', ''], ['Book', 'book/']])],
  body: (pre) => `
<section class="h-bk"><div class="wrap h-bk-grid">
  <div class="bk-side">${crumbs(pre, [['Book']])}<h1 class="ws">Book your visit</h1><p class="lede muted">Three quick steps. We confirm by text within one business hour.</p>
    <div class="bk-photo">${img(pre, 'lobby', 'The calm SmileLab lounge', { sizes: '(max-width: 860px) 100vw, 40vw', eager: true })}</div>
    <p class="muted" style="margin-top:18px">Prefer to talk? Call <a class="link" href="tel:${biz.phoneE164}">${biz.phone}</a></p></div>
  <form class="bk" data-book novalidate>
    <div class="bk-steps" aria-hidden="true"><i></i><i></i><i></i></div>
    <fieldset><legend>What brings you in?</legend>
      <div class="opts">${reasons.map(([v, n, s]) => `<label><input type="radio" name="reason" value="${v}" data-label="${esc(n)}">${n}<small>${s}</small></label>`).join('')}</div>
    </fieldset>
    <fieldset><legend>Pick a day and time</legend>
      <div class="days">${days.map(([d, s]) => `<label><input type="radio" name="day" value="${d}" data-label="${d}"><b>${s}</b>${d === 'Saturday' ? '8 to 1' : d === 'Friday' ? '7:30 to 3' : '7:30 to 6'}</label>`).join('')}</div>
      <div class="times">${times.map((t) => `<label><input type="radio" name="time" value="${t}" data-label="${t}">${t}</label>`).join('')}</div>
      <p class="fine">We will confirm the closest open time to your choice.</p>
    </fieldset>
    <fieldset><legend>Your details</legend>
      <div class="grid2"><div class="field"><label for="b-first">First name</label><input id="b-first" name="first" autocomplete="given-name" required></div><div class="field"><label for="b-last">Last name</label><input id="b-last" name="last" autocomplete="family-name" required></div></div>
      <div class="grid2"><div class="field"><label for="b-phone">Mobile phone</label><input id="b-phone" name="phone" type="tel" autocomplete="tel" required></div><div class="field"><label for="b-email">Email</label><input id="b-email" name="email" type="email" autocomplete="email" required></div></div>
      <div class="field"><label for="b-ins">Dental insurance</label><select id="b-ins" name="ins"><option>I will share it later</option>${insurers.map((n) => `<option>${n}</option>`).join('')}<option>No insurance</option></select></div>
      <div class="field"><label for="b-note">Anything we should know?</label><textarea id="b-note" name="note" rows="3" placeholder="Nervous about needles, a tooth that hurts when I chew..."></textarea></div>
    </fieldset>
    <div class="bk-nav"><button class="btn btn-ghost" type="button" data-back>Back</button><button class="btn btn-coral" type="button" data-nextstep>Continue</button></div>
    <div class="bk-done" hidden><p class="big">You are on the list.</p><p class="muted" style="margin-bottom:18px">We will text you within one business hour to confirm. This is a demo form, so nothing was sent.</p><p class="bk-sum"></p></div>
  </form>
</div></section>`,
});

/* ============================ CONTACT ============================ */
page({
  url: 'contact/', cur: 'contact/', title: 'Contact SmileLab | Dentist at 2408 S Congress Ave, Austin', og: 'exterior',
  desc: `Call ${biz.phone}, text ${biz.text} or visit SmileLab Dental Studio at ${biz.street}, Austin, TX ${biz.zip}. Free parking behind the building.`,
  lds: [crumbsLd([['Home', ''], ['Contact', 'contact/']])],
  body: (pre) => `
<section class="h-map">
  <svg class="map-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path class="park" d="M60 120 C180 80 300 110 340 200 C360 260 300 330 210 340 C120 350 40 280 40 210 Z"/>
    <path class="river" d="M-20 250 C200 230 360 300 560 280 C760 260 900 190 1100 210 C1260 225 1360 200 1480 190 L1480 250 C1360 262 1260 285 1100 272 C900 255 760 322 560 342 C360 362 200 292 -20 312 Z"/>
    <path class="park" d="M1120 520 C1200 480 1300 500 1330 570 C1350 630 1280 690 1200 680 C1120 670 1080 580 1120 520 Z"/>
    <g class="road"><path d="M760 -20 C752 200 748 420 740 920" stroke-width="20"/><path d="M-20 520 C300 500 600 540 1460 510" stroke-width="12"/><path d="M-20 700 C400 690 900 720 1460 690" stroke-width="10"/><path d="M420 -20 C440 300 400 600 380 920" stroke-width="10"/><path d="M1080 -20 C1060 300 1100 600 1120 920" stroke-width="10"/><path d="M560 360 C620 460 700 500 740 520" stroke-width="7"/><path d="M820 380 L900 920" stroke-width="7"/></g>
    <text x="770" y="140">S CONGRESS AVE</text><text x="120" y="510">BARTON SPRINGS RD</text><text x="980" y="680">E OLTORF ST</text><text x="560" y="275">LADY BIRD LAKE</text><text x="100" y="215">ZILKER PARK</text><text x="300" y="600">S 1ST ST</text>
  </svg>
  <div class="pin" style="left:52%;top:${'57%'}"><span class="pb">SmileLab</span><span class="pt"></span></div>
  <div class="wrap"><div class="map-card rv">
    ${crumbs(pre, [['Contact']])}
    <h1>Find us on South Congress</h1>
    <p class="lede">${biz.street}<br>${biz.city}, TX ${biz.zip}</p>
    <p class="muted" style="margin:12px 0 22px">${biz.parking}</p>
    <div class="btns"><a class="btn btn-coral" href="https://maps.google.com/?q=${encodeURIComponent(`${biz.street}, Austin, TX ${biz.zip}`)}" rel="noopener" target="_blank">Get directions ${ARR}</a><a class="btn btn-ghost" href="${pre}book/">Book Your Visit</a></div>
  </div></div>
</section>
<section class="sec" aria-labelledby="reach-h"><div class="wrap">
  <h2 id="reach-h" class="ws" style="margin-bottom:34px">Reach a real person</h2>
  <div class="reach">
    <a class="rv" href="tel:${biz.phoneE164}"><small>Call</small><b>${biz.phone}</b><span class="muted">Same-day help for tooth pain</span></a>
    <a class="rv" style="--d:.1s" href="sms:+15125550173"><small>Text</small><b>${biz.text}</b><span class="muted">Fastest for quick questions</span></a>
    <a class="rv" style="--d:.2s" href="mailto:${biz.email}"><small>Email</small><b>${biz.email}</b><span class="muted">Records and insurance forms</span></a>
  </div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap two">
  <div><h2 class="ws">Office hours</h2>${hoursTable()}<p class="muted">Serving ${biz.neighborhoods.join(', ')}.</p></div>
  <form class="form" data-demo novalidate>
    <h2 style="font-size:var(--t-m)">Send us a message</h2>
    <div class="grid2"><div class="field"><label for="c-name">Name</label><input id="c-name" name="name" autocomplete="name" required></div><div class="field"><label for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div></div>
    <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
    <div class="field"><label for="c-msg">How can we help?</label><textarea id="c-msg" name="msg" rows="4" required></textarea></div>
    <div><button class="btn btn-ink" type="submit">Send message ${ARR}</button></div>
    <p class="ok" tabindex="-1" role="status">Thanks. We will reply within one business day. This is a demo form, so nothing was sent.</p>
  </form>
</div></section>`,
});

/* ---------- sitemap, robots, favicon ---------- */
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>2026-12-09</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'assets/img/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#15233b"/><path d="M14 26 Q32 52 50 26" fill="none" stroke="#ff6b4a" stroke-width="7" stroke-linecap="round"/></svg>`);
console.log(`Built ${pages.length} pages`);
