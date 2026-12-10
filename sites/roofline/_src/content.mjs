// Roofline content. Sample business details for a demo site.
export const biz = {
  name: 'Roofline Roofing & Exteriors',
  phone: '(512) 555-0148',
  phoneE164: '+15125550148',
  email: 'hello@rooflineatx.com',
  street: '1800 S Lamar Blvd, Suite 210',
  zip: '78704',
  founded: 2009,
  roofs: '3,100+',
  rating: '4.9',
  reviewCount: 412,
  hoursShort: 'Mon to Fri 7 to 6, Sat 8 to 2',
};

export const services = [
  {
    slug: 'roof-replacement', tag: 'Done in 1 to 3 days', price: 'From $12k', figs: [["$12k+", "Starting price"], ["1 to 3", "Days on site"], ["10 yr", "Workmanship warranty"]], name: 'Roof Replacement', img: 'svc-replacement', cta: 'Get a replacement estimate',
    alt: 'Roofers tearing off old shingles and installing new underlayment on an Austin home',
    short: 'Full tear-off and new roof system, usually finished in one to three days.',
    answer: 'A full roof replacement in Austin typically costs $12,000 to $28,000 for shingles and $28,000 to $50,000 for standing-seam metal, and most homes are finished in one to three days.',
    body: 'We tear off to the deck, replace any soft plywood, and install a complete system: synthetic underlayment, ice and water shield in valleys, new flashing, ridge ventilation, and the roofing you choose. Permits and haul-off are included in every proposal.',
    points: ['Itemized proposal with two or three material options', 'Decking replaced at a fixed, pre-agreed price per sheet', '10-year workmanship warranty, plus manufacturer coverage up to 50 years', 'Magnetic nail sweep of your yard, driveway, and street'],
  },
  {
    slug: 'roof-repair', tag: 'Leaks found and fixed', price: 'From $350', figs: [["$350+", "Typical repair"], ["Same day", "For active leaks"], ["2 yr", "Repair warranty"]], name: 'Roof Repair', img: 'svc-repair', cta: 'Request a repair',
    alt: 'Roofer replacing a damaged asphalt shingle by hand',
    short: 'Leaks, missing shingles, flashing, and vents fixed fast, with photos before and after.',
    answer: 'Most Austin roof repairs cost $350 to $1,500 and are completed within a week of your call, or the same day for active leaks.',
    body: 'Many roofs that look like they need replacing only need a targeted repair. We find the real source of the leak, which is often flashing around a chimney, skylight, or plumbing vent, and fix it with matching materials.',
    points: ['Same-day emergency tarping for active leaks', 'Before and after photos of every repair', 'Shingle matching for older roofs', '2-year warranty on repair work'],
  },
  {
    slug: 'storm-damage', tag: 'Free claim help', price: 'Free inspection', figs: [["$0", "Storm inspection"], ["48 h", "Out after a storm"], ["Free", "Adjuster meeting"]], name: 'Storm & Hail Damage', img: 'svc-storm', cta: 'Get a storm inspection',
    alt: 'Hail impacts circled in chalk on an asphalt shingle roof',
    short: 'Free storm inspections and help documenting your insurance claim.',
    answer: 'After hail or high wind, we inspect for free, document every impact with photos, and can meet your insurance adjuster on the roof so nothing is missed.',
    body: 'Hail damage is easy to miss from the ground and easy to deny on paper. Our project managers mark and photograph impacts on each slope, check soft metals like vents and gutters, and give you a report you can send straight to your insurer.',
    points: ['Free inspection within 48 hours of a storm', 'Adjuster meeting at no cost to you', 'We never ask you to sign a contract before your claim is decided', 'Emergency tarping and board-up'],
  },
  {
    slug: 'metal-roofing', tag: 'Built for Texas heat', price: '40 to 60 years', figs: [["40 to 60", "Years of life"], ["22 ga", "Heaviest panel"], ["40 yr", "Paint warranty"]], name: 'Metal Roofing', img: 'svc-metal', cta: 'Price a metal roof',
    alt: 'Standing-seam metal roof with copper drip edge',
    short: 'Standing-seam metal roofs that last 40 to 60 years and shrug off Texas heat.',
    answer: 'Standing-seam metal roofs last 40 to 60 years, reflect much of the summer sun, and are a popular choice for Austin and Hill Country homes.',
    body: 'We roll-form panels on site to the exact length of each roof slope, so there are no horizontal seams to leak. Concealed fasteners, factory-painted finishes in a range of colors, and copper or galvalume trim are all available.',
    points: ['24 and 22 gauge standing-seam systems', 'Cool-rated paint finishes that reflect solar heat', 'Snap-lock and mechanically seamed options', 'Up to 40-year paint finish warranties'],
  },
  {
    slug: 'roof-inspections', tag: 'Photo report in 24 h', price: 'Free', figs: [["$0", "Inspection cost"], ["45 min", "On your roof"], ["24 h", "Photo report"]], name: 'Roof Inspections', img: 'svc-inspection', cta: 'Schedule an Inspection',
    alt: 'Inspection drone hovering over a shingle roof',
    short: 'Free inspections with a photo report in your inbox within 24 hours.',
    answer: 'A Roofline inspection is free, takes about 45 minutes, and includes a photo report within 24 hours covering shingles, flashing, vents, decking, gutters, and attic ventilation.',
    body: 'We inspect from the roof and the attic, not just from a drone. You get an honest condition rating, an estimate of remaining life, and a short list of what to fix now versus later. Real estate and insurance inspections are available too.',
    points: ['Roof and attic inspected, not just photographed from above', 'Remaining-life estimate in plain English', 'Reports accepted by most Texas insurers', 'Real estate inspections for buyers and sellers'],
  },
  {
    slug: 'maintenance-plans', tag: 'Yearly checkups', price: '$249 a year', figs: [["$249", "Per year"], ["1 visit", "Every spring"], ["First", "In line after storms"]], name: 'Maintenance Plans', img: 'svc-maintenance', cta: 'Start a maintenance plan',
    alt: 'Roofer clearing leaves from a gutter on a craftsman home',
    short: 'Yearly checkups that catch small problems before they become leaks.',
    answer: 'Our maintenance plan costs $249 a year and includes a spring inspection, gutter cleaning, sealant touch-ups, and priority scheduling after storms.',
    body: 'Austin roofs age fastest at the flashings and sealants, which dry out in the summer sun. A yearly visit keeps your warranty valid, extends the life of your roof, and gives you a dated record if you ever need to file a claim.',
    points: ['Annual inspection with photo report', 'Gutter and valley cleaning', 'Sealant and flashing touch-ups included', 'Priority scheduling after hail and wind events'],
  },
];

export const areas = [
  { slug: 'austin', name: 'Austin', zips: '78701 to 78759', text: 'From Tarrytown bungalows to new builds in Mueller and Circle C, Austin is home base. Our office on South Lamar puts most neighborhoods within 25 minutes.' },
  { slug: 'round-rock', name: 'Round Rock', zips: '78664, 78665, 78681', text: 'Round Rock sees some of the heaviest spring hail in the metro. We handle a high volume of storm inspections and insurance replacements here.' },
  { slug: 'cedar-park', name: 'Cedar Park', zips: '78613, 78630', text: 'Many Cedar Park homes from the late 1990s and 2000s are now on their original roofs. We help owners decide between repair and replacement.' },
  { slug: 'georgetown', name: 'Georgetown', zips: '78626, 78628, 78633', text: 'From historic homes near the square to Sun City, we install shingle and metal roofs built for Georgetown wind and hail.' },
  { slug: 'pflugerville', name: 'Pflugerville', zips: '78660, 78691', text: 'Fast-growing neighborhoods with HOA color rules. We handle HOA approvals and match community-approved shingle colors.' },
  { slug: 'leander', name: 'Leander', zips: '78641, 78645', text: 'Newer homes in Leander often have builder-grade roofs. We offer upgrades to impact-resistant shingles that can lower insurance premiums.' },
  { slug: 'lakeway', name: 'Lakeway', zips: '78734, 78738', text: 'Hillside lots and complex roof lines above Lake Travis. We specialize in metal and tile on high-end lakeside homes.' },
  { slug: 'bee-cave', name: 'Bee Cave', zips: '78738', text: 'Hill Country contemporary homes with low-slope metal roofs and large overhangs, often in full sun and wind.' },
  { slug: 'west-lake-hills', name: 'West Lake Hills', zips: '78746', text: 'Steep slopes, mature oaks, and premium materials. Careful tree protection and tidy job sites are standard.' },
  { slug: 'dripping-springs', name: 'Dripping Springs', zips: '78620', text: 'Ranch homes, barns, and modern farmhouses. Standing-seam metal and clay tile are the most requested roofs here.' },
  { slug: 'kyle', name: 'Kyle', zips: '78640', text: 'Quick replacements and repairs for growing family neighborhoods, with financing options for unexpected storm costs.' },
  { slug: 'buda', name: 'Buda', zips: '78610', text: 'From older homes near downtown Buda to new subdivisions, we handle shingle replacements and storm claims.' },
  { slug: 'hutto', name: 'Hutto', zips: '78634', text: 'Open terrain means more wind exposure. We install high-wind rated shingles and proper starter strips at every edge.' },
  { slug: 'manor', name: 'Manor', zips: '78653', text: 'Affordable, warranty-backed roofing for new and established Manor neighborhoods east of Austin.' },
  { slug: 'wimberley', name: 'Wimberley', zips: '78676', text: 'Hill Country homes and cabins surrounded by trees. We protect landscaping and handle tricky access on sloped lots.' },
];

export const projects = [
  { type: 'shingle', img: 'proj-tarrytown', title: 'Craftsman reroof', where: 'Tarrytown, Austin', alt: 'Craftsman bungalow with a new wood-tone shingle roof', text: 'Weathered-wood architectural shingles with new copper-colored drip edge on a 1930s bungalow. Two days, including rotted decking repair.' },
  { type: 'metal', img: 'proj-east-austin', title: 'Modern shed roofs', where: 'East Austin', alt: 'Contemporary home with matte black metal roofs', text: 'Matte black standing-seam on low-slope shed roofs, with custom flashing where the roof meets the wood cladding.' },
  { type: 'tile', img: 'proj-dripping-springs', title: 'Ranch house tile', where: 'Dripping Springs', alt: 'Spanish-style ranch house with terracotta tile roof', text: 'Clay barrel tile replaced after hail, with new underlayment and the original tiles salvaged for the garage.' },
  { type: 'shingle', img: 'proj-round-rock', title: 'Storm claim replacement', where: 'Round Rock', alt: 'Two-story suburban home with new gray shingle roof', text: 'Class 4 impact-resistant shingles after a spring hailstorm. Insurance-approved and installed in one day.' },
  { type: 'metal', img: 'proj-lakeway', title: 'Lake house metal', where: 'Lakeway', alt: 'Lake house with charcoal metal roofs above Lake Travis', text: 'Charcoal standing-seam across seven roof planes, with hidden gutters and reinforced edges for lake winds.' },
  { type: 'metal', img: 'proj-wimberley', title: 'Hill Country barn home', where: 'Wimberley', alt: 'Barn-style home with tall galvalume metal roof', text: 'Galvalume standing-seam on a 12/12 pitch, with panels roll-formed on site to run ridge to eave in one piece.' },
];

export const reviews = [
  { name: 'Danielle K.', city: 'Round Rock', text: 'They found hail damage two other companies missed, met our adjuster, and the whole replacement took one day. The yard was cleaner than before they came.' },
  { name: 'Ray and Linda M.', city: 'Lakeway', text: 'Our project manager answered every text, usually within the hour. The metal roof looks incredible and the upstairs is noticeably cooler this summer.' },
  { name: 'Priya S.', city: 'Austin', text: 'I expected a sales pitch for a new roof. Instead they fixed the flashing around my chimney for under $600 and told me I had about eight good years left.' },
];

export const articles = [
  {
    slug: 'hail-damage-signs', short: 'Hail damage signs', img: 'learn-hail', alt: 'Large hailstone held beside a dented gutter',
    title: 'How to tell if your Austin roof has hail damage', read: 6, updated: 'November 2026', iso: '2026-11-18', author: 'Marcus Reyes, Founder',
    summary: 'The signs you can check from the ground, the ones only a roof inspection will find, and how long you have to file a claim in Texas.',
    tldr: 'If hail was 1 inch or larger, check your gutters, vents, and car first. Dents there usually mean shingle damage too. Get a free inspection within a few weeks, and file any claim well inside your policy deadline, which is often one year in Texas.',
    html: `<h2>Start with what you can see from the ground</h2>
<p>You do not need to climb a ladder to get a good first read. Soft metals dent before shingles show visible damage, so they make a reliable early clue.</p>
<ul><li><strong>Gutters and downspouts:</strong> round dents or chipped paint along the top edge.</li><li><strong>Roof vents and caps:</strong> dimples on the metal vents near the ridge, visible with binoculars.</li><li><strong>Window screens and AC fins:</strong> tears in screens or flattened fins on the outdoor unit.</li><li><strong>Granules in downspouts:</strong> a pile of dark, sand-like grit at the bottom of a downspout after a storm.</li><li><strong>Your car and patio furniture:</strong> if they dented, your roof almost certainly took hits too.</li></ul>
<h2>What hail damage looks like up close</h2>
<p>On asphalt shingles, hail leaves round "bruises" where the protective granules have been knocked loose, exposing the black mat underneath. They feel soft when pressed, like the skin of a bruised apple. Over the next year, those spots dry out and crack in the Texas sun, which is when leaks start.</p>
<p>On metal roofs, hail usually causes cosmetic dents that do not leak. On clay tile, look for cracked or chipped tiles, especially near ridges and edges.</p>
<h2>Why you should not wait for a leak</h2>
<p>Most hail damage does not leak right away. Insurers in Texas often require claims within one year of the storm, and some policies are shorter. If you wait until water shows up on the ceiling, the storm date may be outside your window.</p>
<h2>What a proper hail inspection includes</h2>
<ol><li>Checking each roof slope and marking impacts in a test square.</li><li>Photographing soft-metal damage on vents, flashing, and gutters.</li><li>Recording hail size and storm date using local weather data.</li><li>A written report you can send to your insurance company.</li></ol>
<h2>When to call</h2>
<p>If hail in your area was larger than a quarter, schedule an inspection within a few weeks. At Roofline, storm inspections are free, and we never ask you to sign anything until your insurance company has made its decision.</p>`,
  },
  {
    slug: 'metal-vs-shingle', short: 'Metal vs. shingle', img: 'learn-metal-vs-shingle', alt: 'Neighboring homes with metal and shingle roofs in summer sun',
    title: 'Metal vs. shingle roofs in Central Texas: cost, lifespan, and heat', read: 7, updated: 'October 2026', iso: '2026-10-07', author: 'Elena Garza, Senior Project Manager',
    summary: 'An honest comparison of the two most popular roofs in Austin, with real cost ranges and what each one means for your summer electric bill.',
    tldr: 'Shingles cost about half as much up front and work well on most Austin homes. Standing-seam metal costs more, lasts two to three times longer, and can lower attic temperatures in summer. If you plan to stay more than 15 years, metal often costs less over time.',
    html: `<h2>Upfront cost</h2>
<p>For a typical 2,500 square foot Austin home, architectural shingles usually run $12,000 to $18,000 installed. A standing-seam metal roof on the same home runs roughly $28,000 to $42,000. Impact-resistant Class 4 shingles fall in between.</p>
<h2>Lifespan in Texas conditions</h2>
<p>Manufacturers rate many shingles for 30 years or more, but Austin's heat shortens that. Most shingle roofs here need replacing after 18 to 25 years. Standing-seam metal routinely lasts 40 to 60 years, and its paint finish is often warranted for 30 to 40.</p>
<h2>Heat and energy use</h2>
<p>Dark shingles absorb sunlight and can push attic temperatures well past 140&deg;F in July. Metal with a reflective, cool-rated finish sends much of that heat back to the sky. Homeowners often notice cooler upstairs rooms, and the savings are largest in homes with ductwork in the attic.</p>
<h2>Hail performance</h2>
<p>Metal resists punctures from hail very well, though large hail can leave cosmetic dents. Standard shingles lose granules and crack. Class 4 shingles are a strong middle ground and may qualify you for an insurance discount.</p>
<h2>Noise, looks, and HOAs</h2>
<ul><li>With proper decking and underlayment, metal is no louder than shingles in the rain.</li><li>Standing-seam suits modern, farmhouse, and Hill Country designs. Shingles suit traditional homes.</li><li>Some HOAs restrict metal colors or styles, so check your deed restrictions first. We can help with the approval request.</li></ul>
<h2>Which one should you choose?</h2>
<p>If you plan to sell within ten years, a quality shingle roof is usually the better value. If this is your long-term home, or you want the lowest maintenance and best heat performance, metal is worth pricing. We are happy to quote both side by side.</p>`,
  },
  {
    slug: 'roof-insurance-claims-texas', short: 'Insurance claims in Texas', img: 'learn-insurance', alt: 'Project manager and homeowner reviewing roof photos on a tablet',
    title: 'Roof replacement and insurance claims in Texas: what to expect', read: 6, updated: 'September 2026', iso: '2026-09-12', author: 'Elena Garza, Senior Project Manager',
    summary: 'A step-by-step look at how roof claims work in Texas, from the first inspection to your final check, and the mistakes that cost homeowners money.',
    tldr: 'Get an independent inspection first, file the claim promptly, and have your roofer meet the adjuster. You pay your deductible, and Texas law prohibits contractors from waiving or covering it. Expect two payments: actual cash value first, then recoverable depreciation after the work is done.',
    html: `<h2>Step 1: Get an inspection before you call your insurer</h2>
<p>An inspection tells you whether you have a claim worth filing. Filing for minor damage can still appear on your insurance history, so it is worth knowing first.</p>
<h2>Step 2: File the claim and schedule the adjuster</h2>
<p>Call your insurance company or file online with the storm date. They will assign an adjuster, usually within one to three weeks after a large storm.</p>
<h2>Step 3: Have your roofer meet the adjuster</h2>
<p>Adjusters inspect many roofs a day. When your roofer is there, damage is less likely to be missed, and items like vents, flashing, and code upgrades get included in the estimate.</p>
<h2>Step 4: Understand the two payments</h2>
<p>Most Texas homeowner policies pay in two parts:</p>
<ol><li><strong>Actual cash value (ACV):</strong> the first check, minus your deductible and depreciation.</li><li><strong>Recoverable depreciation:</strong> the second check, released after the work is complete and the final invoice is sent.</li></ol>
<h2>About your deductible</h2>
<p>Texas law requires homeowners to pay their deductible, and it is illegal for a roofer to waive it, rebate it, or hide it in the price. Be cautious of any company that offers to.</p>
<h2>Common mistakes to avoid</h2>
<ul><li>Signing a contract with a door-knocker before your claim is approved.</li><li>Waiting until a leak appears, which can put you past your filing deadline.</li><li>Cashing the first check and hiring the cheapest bid, which may not meet code.</li></ul>
<p>Roofline does not ask for a signed contract until your insurer has made a decision, and we provide all the photos and documents you need.</p>`,
  },
];

export const faqs = [
  { group: 'Cost and timing', q: 'How much does a roof replacement cost in Austin?', a: 'Most Austin homes cost $12,000 to $28,000 for architectural shingles and $28,000 to $50,000 for standing-seam metal. Price depends on roof size, pitch, number of layers to remove, and the material you choose. Your free inspection includes an itemized quote.' },
  { group: 'Cost and timing', q: 'How long does a roof replacement take?', a: 'One to three days for most single-family homes. Large or steep roofs, tile, and metal roofs with many planes can take three to six days. We give you the schedule in writing before work starts.' },
  { group: 'Cost and timing', q: 'Do you offer financing?', a: 'Yes. We offer financing with approved credit, including 12-month same-as-cash options and longer fixed-rate terms. You can apply in a few minutes during your estimate.' },
  { group: 'Cost and timing', q: 'What happens if you find rotted decking?', a: 'We replace it at the fixed price per sheet listed in your proposal, and we photograph every sheet before replacing it. There are no surprise change orders.' },
  { group: 'Storms and insurance', q: 'Will my insurance pay for a new roof?', a: 'If your roof was damaged by hail or wind, your homeowner policy will usually cover replacement minus your deductible. Wear and tear from age is not covered. A free inspection tells you whether you likely have a claim.' },
  { group: 'Storms and insurance', q: 'Can you pay my deductible or waive it?', a: 'No. Texas law makes it illegal for roofers to waive, rebate, or absorb a homeowner\'s insurance deductible. Any company offering to do so is putting you at legal risk.' },
  { group: 'Storms and insurance', q: 'How soon after a storm should I get an inspection?', a: 'Within a few weeks is ideal. Many Texas policies require claims within one year of the storm, and hail-bruised shingles get worse each summer.' },
  { group: 'Storms and insurance', q: 'My roof is leaking right now. What should I do?', a: `Call ${biz.phone}. We offer same-day emergency tarping across Austin to stop water damage while we plan the permanent repair.` },
  { group: 'Materials', q: 'What is the best roof for Texas heat?', a: 'Standing-seam metal with a cool-rated reflective finish performs best in Austin summers. Light-colored or cool-rated shingles and clay tile are also good choices. Proper attic ventilation matters as much as the material.' },
  { group: 'Materials', q: 'Are impact-resistant shingles worth it?', a: 'In hail-prone areas like Round Rock and Georgetown, often yes. Class 4 shingles resist hail better and many Texas insurers offer a premium discount for them.' },
  { group: 'Materials', q: 'Is a metal roof loud when it rains?', a: 'Not when it is installed over solid decking and underlayment, which is how we install every metal roof. Most homeowners cannot tell the difference from shingles.' },
  { group: 'Working with Roofline', q: 'Are you licensed and insured?', a: 'Texas does not issue a state roofing license, so we hold the credentials that matter: full general liability and workers compensation insurance, local permits for every job, and manufacturer certifications for the systems we install.' },
  { group: 'Working with Roofline', q: 'What warranty do you offer?', a: 'Every replacement includes our 10-year workmanship warranty in writing, plus the manufacturer material warranty, which can reach 50 years on qualifying systems. Repairs carry a 2-year workmanship warranty.' },
  { group: 'Working with Roofline', q: 'Do I need to be home during the installation?', a: 'No, but we ask that you are available by phone. Please move cars out of the driveway and keep pets inside. We text you an update at the end of every work day.' },
];

export const materials = [
  { id: 'metal', name: 'Standing-seam metal', img: 'mat-metal', years: '40 to 60', max: 60, cost: '$11 to $17 / sq ft', tag: 'Best for heat and hail', alt: 'Charcoal standing-seam metal roofing panel sample' },
  { id: 'shingle', name: 'Architectural shingle', img: 'mat-shingle', years: '20 to 30', max: 30, cost: '$4.50 to $7 / sq ft', tag: 'Best value up front', alt: 'Three overlapping brown architectural shingles' },
  { id: 'tile', name: 'Clay tile', img: 'mat-tile', years: '50+', max: 55, cost: '$12 to $22 / sq ft', tag: 'Cool and classic', alt: 'Two terracotta clay barrel roof tiles' },
];

export const team = [
  { id: 'marcus', name: 'Marcus Reyes', role: 'Founder', note: 'Twelve years on other crews before starting Roofline in 2009.' },
  { id: 'elena', name: 'Elena Garza', role: 'Senior project manager', note: 'Runs storm claims and meets adjusters on the roof.' },
  { id: 'andre', name: 'Andre Wallace', role: 'Crew lead', note: 'Leads metal installs and the daily cleanup sweep.' },
  { id: 'mei', name: 'Mei Lin', role: 'Roof inspector', note: 'Flies the drone, walks the roof, writes your report.' },
];

export const processSteps = [
  { icon: 'icon-drone', h: 'Inspection', p: 'Roof and attic walked, every issue photographed.' },
  { icon: 'icon-proposal', h: 'Proposal', p: 'Two or three options, itemized, no expiring deals.' },
  { icon: 'icon-hail', h: 'Insurance help', p: 'We meet your adjuster for storm claims.' },
  { icon: 'icon-nailgun', h: 'Installation', p: 'One to three days, yard and driveway protected.' },
  { icon: 'icon-seal', h: 'Walk-through', p: 'Final check, cleanup photos, warranty in hand.' },
];

// Approximate map positions (lat, lon) for the service area map
export const geo = {
  austin: [30.27, -97.74], 'round-rock': [30.51, -97.68], 'cedar-park': [30.505, -97.82], georgetown: [30.63, -97.68],
  pflugerville: [30.44, -97.62], leander: [30.58, -97.85], lakeway: [30.36, -97.98], 'bee-cave': [30.31, -97.94],
  'west-lake-hills': [30.29, -97.8], 'dripping-springs': [30.19, -98.09], kyle: [29.99, -97.88], buda: [30.08, -97.84],
  hutto: [30.54, -97.55], manor: [30.34, -97.56], wimberley: [30.0, -98.1],
};

export const moreReviews = [
  { name: 'Tom H.', city: 'Georgetown', text: 'Inspection report hit my inbox the next morning with forty photos. No pressure, just facts.' },
  { name: 'Alicia R.', city: 'Cedar Park', text: 'New roof in two days and not a single nail left in the yard. The crew even swept the street.' },
  { name: 'Ben and Joy T.', city: 'Dripping Springs', text: 'Elena walked us through metal and shingle side by side. We picked metal and love it.' },
];
