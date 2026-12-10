// Visual pieces: line-art step illustrations, cost chart, fit meter, growth chart, pay splitter, cadence chart.
const T = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C0 0 10-2 20 4C30-2 40 0 40 10C40 22 36 28 34 40C33 48 27 48 26 40L23 28C22 25 18 25 17 28L14 40C13 48 7 48 6 40C4 28 0 22 0 10Z"/>`;
const spark = (x, y, r = 7) => `<path class="ac-s" d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}"/>`;
const screen = '<rect x="30" y="20" width="100" height="66" rx="8"/><path d="M68 86l-4 16h32l-4-16M56 104h48"/>';

const ART = {
  'Settle in': `<path d="M42 56h56v18a22 22 0 0 1-22 22h-12a22 22 0 0 1-22-22z"/><path d="M98 62h8a10 10 0 0 1 0 20h-10"/><path class="ac-s" d="M58 44c-6-8 6-12 0-22M74 44c-6-8 6-12 0-22"/><path d="M30 104h100"/>`,
  'Digital exam': `${screen}${T(62, 32, 0.9)}<circle class="ac" cx="112" cy="34" r="5"/>`,
  'Gentle cleaning': `${T(50, 34, 1.25)}${spark(116, 30)}${spark(36, 40, 5)}<path d="M118 70l-24 24M126 62l-6 6"/>`,
  'Your plan': `<rect x="44" y="18" width="72" height="90" rx="8"/><rect x="62" y="12" width="36" height="12" rx="4"/><path class="ac-s" d="M56 46l5 5 9-10M56 68l5 5 9-10"/><path d="M78 46h26M78 68h26M56 90h48"/>`,
  'Talk it through': `<path d="M24 26h70a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H50l-16 14V72H24a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z"/><path d="M110 50h26a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-6v12l-14-12h-16a8 8 0 0 1-8-8v-6"/><path class="ac" d="M60 62c-14-9-14-20-6-22 4-1 6 2 6 4 0-2 2-5 6-4 8 2 8 13-6 22z"/>`,
  'Scan and photos': `<rect x="26" y="34" width="108" height="66" rx="10"/><path d="M58 34l8-14h28l8 14"/><circle cx="80" cy="67" r="20"/><circle class="ac" cx="80" cy="67" r="7"/><circle cx="118" cy="48" r="3"/>`,
  'Digital preview': `${screen}<path class="ac-s" d="M46 50q34 22 68 0"/><path d="M46 72h68"/><circle class="ac" cx="88" cy="72" r="5"/>`,
  'Treatment': `<path d="M26 82q54-60 108 0"/><path class="ac-s" d="M38 84q42-44 84 0"/>${T(62, 66, 0.9)}`,
  'Shade check': `<g transform="rotate(-24 80 104)"><rect x="70" y="20" width="20" height="80" rx="8"/></g><g transform="rotate(-8 80 104)"><rect x="70" y="20" width="20" height="80" rx="8"/></g><g transform="rotate(8 80 104)"><rect class="ac" x="70" y="20" width="20" height="80" rx="8"/></g><g transform="rotate(24 80 104)"><rect x="70" y="20" width="20" height="80" rx="8"/></g><circle cx="80" cy="104" r="4"/>`,
  'Protect': `${T(56, 38, 1.2)}<path class="ac-s" d="M104 22l22 8v18c0 16-10 24-22 28-12-4-22-12-22-28V30z"/>`,
  'Whiten': `${T(36, 34, 1.3)}${spark(112, 30, 8)}${spark(128, 58, 5)}${spark(102, 76, 6)}`,
  'Keep it': `<rect x="22" y="30" width="62" height="64" rx="8"/><path d="M22 48h62M38 22v14M68 22v14"/><circle class="ac" cx="60" cy="72" r="6"/><path d="M106 96l26-50M128 42l8 4-4 8M100 106l6-10"/>`,
  'Design': `<path d="M24 30h112M24 54h112M24 78h112M50 18v84M80 18v84M110 18v84" opacity=".35"/><path class="ac-s" d="M32 48q48 40 96 0"/><path d="M118 92l14-34 6 3-14 34-8 5z"/>`,
  'Trial smile': `<ellipse cx="80" cy="56" rx="40" ry="44"/><path d="M80 100v10M62 110h36"/><path class="ac-s" d="M60 56q20 18 40 0"/>${spark(114, 20, 5)}`,
  'Prep and temps': `${T(56, 30, 1.2)}<path class="ac-s" stroke-dasharray="4 6" d="M50 46c0-16 14-20 30-12 16-8 30-4 30 12"/>`,
  'Bond': `${T(56, 44, 1.2)}<path class="ac-s" d="M54 30c0-12 12-14 26-8 14-6 26-4 26 8"/><path d="M80 10v8M66 14l4 6M94 14l-4 6"/>`,
  '3D scan': `<path d="M30 98l64-64"/><rect x="88" y="16" width="22" height="34" rx="6" transform="rotate(45 99 33)"/><path class="ac-s" d="M108 62q10 10 0 20M118 56q16 16 0 32"/>`,
  'Preview': `${T(20, 40, 0.75)}${T(52, 36, 0.75)}${T(84, 44, 0.75)}${T(116, 40, 0.75)}<path class="ac-s" d="M96 26l10-8M96 26l10 8" transform="translate(0 0)"/><path d="M40 100h80"/><circle class="ac" cx="92" cy="100" r="5"/>`,
  'Trays': `<path d="M30 90q50-40 100 0"/><path d="M36 74q44-36 88 0"/><path class="ac-s" d="M42 58q38-32 76 0"/><path d="M80 96v8"/>`,
  'Retain': `<path class="ac" d="M112 18a22 22 0 1 0 22 30 18 18 0 1 1-22-30z"/><path d="M26 96q46-46 92 0"/><path d="M34 96q38-34 76 0"/>`,
  '3D plan': `<path d="M24 40q56-24 112 0v24q-56 38-112 0z"/><path d="M80 16v88M44 58h72" opacity=".4"/><rect class="ac" x="74" y="46" width="12" height="26" rx="3"/>`,
  'Place the post': `<path d="M70 22h20v8h-20zM68 34h24l-2 10H70zM70 48h20l-2 10H72zM72 62h16l-2 10h-12zM74 76h12l-6 18z"/><path class="ac-s" d="M40 96h80"/>`,
  'Heal': `<rect x="30" y="26" width="72" height="72" rx="8"/><path d="M30 46h72M48 18v14M84 18v14"/><path d="M42 62h8M58 62h8M74 62h8M42 78h8M58 78h8"/><path class="ac" d="M112 96c-6-20 4-36 24-40 2 22-6 36-24 40z"/>`,
  'Crown': `${T(56, 20, 1.2)}<path d="M72 80h16l-2 10h-12zM74 92h12l-6 14z"/><path class="ac-s" d="M58 34c0-10 10-12 22-6 12-6 22-4 22 6"/>`,
  'Ride the chair': `<path d="M42 30l12 44h52l12 16"/><path d="M54 74l-8 26M118 90H40"/><circle cx="46" cy="22" r="10"/><path class="ac-s" d="M30 22h32"/><path d="M80 100v8M60 108h40"/>`,
  'Tickle brush': `<rect x="20" y="70" width="90" height="12" rx="6" transform="rotate(-20 65 76)"/><path d="M100 46v-14M108 44v-14M116 42v-14M124 40v-14" transform="rotate(-20 112 40)"/><path class="ac" d="M120 84c10 0 16 8 12 18-4 8-16 8-20 0-4-10 2-18 8-18z"/>`,
  'Show and tell': `<path d="M20 20h120"/><rect x="40" y="24" width="80" height="50" rx="6"/>${T(66, 32, 0.7)}<path class="ac-s" d="M60 100q20-14 40 0"/>`,
  'Prize wall': `<path class="ac" d="M50 18l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/><rect x="82" y="56" width="52" height="44" rx="4"/><path d="M82 70h52M108 56v44M108 56c-10-14-22-6-12 0M108 56c10-14 22-6 12 0"/>`,
};
export const stepArt = (title) => `<svg class="sart" viewBox="0 0 160 120" width="160" height="120" aria-hidden="true">${(ART[title] || '').replace(/<(path|rect|circle|ellipse)\b/g, '<$1 pathLength="1"')}</svg>`;

/* ---- cost chart per treatment: [label, full fee, ppo cover share, member discount] ---- */
export const COST = {
  'general-dentistry': { item: 'Checkup, cleaning and x-rays', fee: 289, ppo: 1, member: 1 },
  'cosmetic-dentistry': { item: 'Bonding on one front tooth', fee: 395, ppo: 0.5, member: 0.15 },
  'teeth-whitening': { item: 'In-office whitening', fee: 495, ppo: 0, member: 0.15 },
  'veneers': { item: 'One porcelain veneer', fee: 1450, ppo: 0, member: 0.15 },
  'clear-aligners': { item: 'Full clear aligner treatment', fee: 4900, ppo: 0.25, member: 0.15 },
  'dental-implants': { item: 'One implant with crown', fee: 4200, ppo: 0.3, member: 0.15 },
  'kids-dentistry': { item: 'Kids checkup and cleaning', fee: 189, ppo: 1, member: 1 },
};
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
export function costChart(slug) {
  const c = COST[slug];
  const rows = [
    ['No insurance', c.fee, 0, ''],
    ['PPO insurance', c.fee * (1 - c.ppo), c.fee * c.ppo, c.ppo ? `Plan pays about ${usd(c.fee * c.ppo)}` : 'Usually not covered'],
    ['SmileLab Membership', c.member === 1 ? 0 : c.fee * (1 - c.member), c.member === 1 ? c.fee : c.fee * c.member, c.member === 1 ? 'Included in your plan' : `You save ${usd(c.fee * c.member)}`],
  ];
  const mo = c.fee >= 1000 ? `<p class="cc-mo"><b>${usd(c.fee / 18)}</b><span>a month for 18 months with CareCredit, no interest if paid on time.</span></p>` : '';
  return `<figure class="cc rv" style="--d:.1s" aria-labelledby="cc-cap">
    <figcaption id="cc-cap"><b>${c.item}</b><span>What you pay, three ways</span></figcaption>
    <div class="cc-rows">${rows.map(([l, you, off, note]) => `<div class="cc-row"><div class="cc-l"><span>${l}</span><b>${usd(you)}</b></div>
      <div class="cc-bar" role="img" aria-label="${l}: you pay ${usd(you)} of ${usd(c.fee)}"><i class="y" style="--w:${(you / c.fee).toFixed(3)}"></i><i class="o" style="--w:${(off / c.fee).toFixed(3)}"></i></div>${note ? `<small>${note}</small>` : ''}</div>`).join('')}</div>
    <div class="cc-key" aria-hidden="true"><span><i class="y"></i>You pay</span><span><i class="o"></i>Covered or saved</span></div>
    ${mo}
  </figure>`;
}

/* ---- fit meter (half gauge) ---- */
export const fitMeter = () => `<div class="fm" aria-live="polite">
  <svg viewBox="0 0 200 112" aria-hidden="true"><path class="fm-bg" d="M16 100a84 84 0 0 1 168 0"/><path class="fm-v" pathLength="1" d="M16 100a84 84 0 0 1 168 0"/></svg>
  <div class="fm-t"><b data-fm-n>0</b><span data-fm-l>Tap anything that sounds like you</span></div>
</div>`;

/* ---- about: patients per year ---- */
const GROW = [[2016, 410], [2017, 980], [2018, 1620], [2019, 2240], [2020, 1890], [2021, 2870], [2022, 3410], [2023, 3860], [2024, 4210], [2025, 4560], [2026, 4790]];
const NOTES = { 2018: 'Dr. Okafor joins, implants in house', 2020: 'Closed seven weeks in spring', 2021: 'Second floor and four more chairs', 2023: 'Saturday hours start' };
export function growthChart() {
  const W = 1000, H = 380, x0 = 40, x1 = 960, y0 = 330, y1 = 40, max = 5000;
  const X = (i) => x0 + (i / (GROW.length - 1)) * (x1 - x0), Y = (v) => y0 - (v / max) * (y0 - y1);
  const pts = GROW.map(([, v], i) => [X(i), Y(v)]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const area = `${line}L${x1} ${y0}L${x0} ${y0}Z`;
  return `<figure class="gc" aria-labelledby="gc-cap">
  <svg viewBox="0 0 ${W} ${H + 4}" role="img" aria-label="Patients seen each year, from 410 in 2016 to 4,790 in 2026">
    ${[0, 1000, 2000, 3000, 4000, 5000].map((v) => `<path class="g" d="M${x0} ${Y(v)}H${x1}"/><text class="gl" x="${x0 - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? (v / 1000) + 'k' : '0'}</text>`).join('')}
    <path class="gc-a" d="${area}"/>
    <path class="gc-l" pathLength="1" d="${line}"/>
    ${GROW.map(([yr, v], i) => `<g class="gc-p" style="--i:${i}"><circle cx="${X(i)}" cy="${Y(v)}" r="${i === GROW.length - 1 ? 9 : 6}"/>${NOTES[yr] ? (yr > 2020 ? `<path class="gc-n" d="M${X(i)} ${Y(v) - 14}V${Y(v) - 46}"/><text class="gc-t" x="${X(i)}" y="${Y(v) - 56}" text-anchor="middle">${NOTES[yr]}</text>` : `<path class="gc-n" d="M${X(i)} ${Y(v) + 14}V${Y(v) + (yr === 2018 ? 62 : 50)}"/><text class="gc-t" x="${X(i)}" y="${Y(v) + (yr === 2018 ? 82 : 70)}" text-anchor="middle">${NOTES[yr]}</text>`) : ''}<text class="gl" x="${X(i)}" y="${y0 + 32}" text-anchor="middle">${yr}</text></g>`).join('')}
  </svg>
  <figcaption id="gc-cap" class="sr">Patients seen each year since opening.</figcaption>
</figure>`;
}

/* ---- insurance: how a crown gets paid ---- */
export const PAY = [
  { k: 'ins', l: 'Insurance', h: 'Your PPO pays half', segs: [['Plan pays', 725, 'o'], ['You pay', 725, 'y']], note: 'Pay your $725 with an HSA or FSA card and it comes out pre-tax.', months: 0 },
  { k: 'fin', l: 'Monthly', h: '$121 a month for a year', segs: [['Financed with CareCredit, 0% for 12 months', 1450, 'y']], note: 'Approval in about a minute at the front desk. No interest if paid within the promo period.', months: 12 },
  { k: 'mem', l: 'Membership', h: '15% off as a member', segs: [['Member discount', 218, 'o'], ['You pay', 1232, 'y']], note: 'Members also get two cleanings, x-rays and an emergency exam for $29 a month.', months: 0 },
];
export const paySplit = () => `<div class="ps rv" data-pay='${JSON.stringify(PAY)}'>
  <div class="ps-top"><div><h3>How a $1,450 crown gets paid</h3><p class="muted">Pick a way to pay.</p></div>
    <div class="seg" role="tablist" aria-label="Way to pay">${PAY.map((p, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-k="${p.k}">${p.l}</button>`).join('')}</div></div>
  <p class="ps-h" data-ps-h>${PAY[0].h}</p>
  <div class="ps-bar" data-ps-bar></div>
  <div class="ps-mo" data-ps-mo aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"><span>${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</span></i>`).join('')}</div>
  <p class="muted" data-ps-note>${PAY[0].note}</p>
</div>`;

/* ---- article: visit cadence across a year ---- */
const CAD = [['Gum disease or braces', 3], ['Cavities often, smokers, diabetes', 4], ['Most healthy adults', 6], ['Very low risk, healthy gums', 12]];
export const cadence = () => `<figure class="cad" aria-labelledby="cad-cap">
  <figcaption id="cad-cap"><b>Who comes in how often</b><span>Visits across one year</span></figcaption>
  <div class="cad-r cad-m" aria-hidden="true"><span></span><div class="cad-t">${['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m) => `<b>${m}</b>`).join('')}</div></div>
  ${CAD.map(([l, n]) => `<div class="cad-r"><span>${l}<small>Every ${n === 12 ? 'year' : n + ' months'}</small></span><div class="cad-t" role="img" aria-label="${l}: ${12 / n} visits a year">${Array.from({ length: 12 }, (_, i) => `<i${i % n === 0 ? ' class="v"' : ''} style="--i:${i}"></i>`).join('')}</div></div>`).join('')}
</figure>`;

/* ---- learn tips: tiny visuals ---- */
export const tipArt = [
  '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="30" class="tb"/><circle cx="40" cy="40" r="30" class="tv" pathLength="1" transform="rotate(-90 40 40)"/><path d="M40 22v18l10 8"/></svg>',
  '<svg viewBox="0 0 80 80" aria-hidden="true"><path class="tf" d="M48 14a26 26 0 1 0 22 36 22 22 0 1 1-22-36z"/><path d="M14 66h52"/></svg>',
  '<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="12" y="18" width="56" height="50" rx="6"/><path d="M12 32h56M26 12v10M54 12v10"/><rect class="tf" x="20" y="40" width="10" height="8" rx="2"/><rect x="35" y="40" width="10" height="8" rx="2"/><rect x="50" y="40" width="10" height="8" rx="2"/><rect class="tf" x="50" y="53" width="10" height="8" rx="2"/></svg>',
  '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M26 18h24l-3 46a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z"/><path class="tf" d="M28 36h20l-1.6 26a4 4 0 0 1-4 4h-8.8a4 4 0 0 1-4-4z"/><circle cx="62" cy="22" r="10"/><path d="M62 16v6h5"/></svg>',
];
