// Roofcraft content. All business data is fictional sample data.
export const biz = {
  name: 'Roofcraft',
  legal: 'Roofcraft Roofing Studio LLC',
  street: '2401 Bissonnet St, Suite 300',
  city: 'Houston',
  zip: '77005',
  lat: 29.7231,
  lon: -95.4148,
  phone: '(713) 482-7730',
  phoneE164: '+17134827730',
  email: 'studio@roofcrafthtx.com',
  hours: [['Monday', '7:00 am to 6:00 pm'], ['Tuesday', '7:00 am to 6:00 pm'], ['Wednesday', '7:00 am to 6:00 pm'], ['Thursday', '7:00 am to 6:00 pm'], ['Friday', '7:00 am to 6:00 pm'], ['Saturday', '8:00 am to 1:00 pm'], ['Sunday', 'Storm line only']],
  hoursShort: 'Mon to Fri 7 to 6, Sat 8 to 1',
  founded: 2009,
  rating: '4.9',
  reviewCount: 612,
  roofs: 1940,
  warranty: '50-year',
};

// Seven services. intro answers the main question in the first sentence (GEO).
export const services = [
  {
    slug: 'roof-replacement', name: 'Roof Replacement', short: 'Full tear-off and new system', img: 's-replace', hero: 'estimator',
    price: '$18,500 to $96,000', time: '2 to 6 days on site', tag: 'Whole-system rebuild',
    intro: 'A Roofcraft roof replacement removes every layer down to the decking, repairs any rot, and installs a complete matched system: ice and water shield, synthetic underlayment, ventilation, flashing and your chosen roof covering. Most Houston homes take two to six days on site.',
    points: [['Down to the deck', 'We strip every layer so we can see and replace soft or rotten decking before anything goes back on.'], ['One matched system', 'Underlayment, starter, ridge, vents and flashing come from one manufacturer, which keeps the full system warranty valid.'], ['Protected property', 'Tarps on landscaping, plywood over the AC units, magnetic nail sweeps twice a day.'], ['Permit and inspection', 'We pull the City of Houston permit and meet the inspector, so you never have to.']],
    faqs: [['How much does a roof replacement cost in Houston?', 'For a typical 2,800 square foot two-story home, architectural shingles run about $18,500 to $26,000, standing-seam metal $42,000 to $58,000, clay tile $55,000 to $78,000 and natural slate $70,000 and up. Your written estimate itemizes decking, flashing and ventilation so you can compare line by line.'], ['How long does a roof replacement take?', 'Shingle roofs usually take two to three days on site. Metal, tile and slate take four to ten days depending on size and detail. We do not leave a roof open overnight.'], ['Do I need to be home?', 'No. We need driveway access and power from one exterior outlet. Most clients work from home or leave for the day.']],
  },
  {
    slug: 'roof-repair', name: 'Roof Repair', short: 'Leaks, flashing and storm patches', img: 's-repair', hero: 'symptoms',
    price: '$450 to $6,800', time: 'Usually within 72 hours', tag: 'Targeted fixes',
    intro: 'Roofcraft roof repair finds the actual source of a leak, which is often flashing at a chimney, wall or valley rather than the spot where water shows on your ceiling, and fixes it with materials that match your existing roof. Most repairs are done within 72 hours of the visit.',
    points: [['Source, not symptom', 'We trace water from the stain back to the entry point, often several feet uphill.'], ['Matched materials', 'We keep salvaged tile and slate plus 40 shingle colors in stock so a patch does not stand out.'], ['Photo report', 'Before and after photos of every repair, sent the same day.'], ['Repair warranty', 'Five years on flashing repairs, two years on everything else.']],
    faqs: [['Should I repair or replace my roof?', 'If the roof is under 15 years old and the damage is limited to one area, repair almost always makes sense. If you see widespread granule loss, curling or repeat leaks in different places, a replacement usually costs less over ten years.'], ['Can you come today for a leak?', 'For active leaks we send a crew to tarp the same day or the next morning, including weekends during storm season.'], ['What does a leak repair cost?', 'Most flashing and shingle repairs fall between $450 and $1,800. Tile and slate repairs run higher because each piece is set by hand.']],
  },
  {
    slug: 'metal-roofing', name: 'Metal Roofing', short: 'Standing seam, locked on the roof', img: 'p-woodlands', hero: 'metal',
    price: '$14 to $22 per sq ft', time: '4 to 8 days on site', tag: 'Standing seam',
    intro: 'Roofcraft builds standing-seam metal roofs from 24-gauge Galvalume steel and 0.032 aluminum ordered cut to the length of each roof plane, so every panel runs ridge to eave without a seam. A properly installed metal roof lasts 50 years or more and reflects up to 70 percent of summer sun.',
    points: [['Cut to length', 'Panels are ordered to the exact length of each roof plane, with no horizontal joints.'], ['Hidden fasteners', 'Clips sit under the seam, so there are no exposed screws to loosen or leak.'], ['Cool roof finishes', 'Kynar 500 colors rated by the Cool Roof Rating Council lower attic temperatures by up to 30 degrees.'], ['Coastal grade', 'Aluminum panels for homes within 10 miles of Galveston Bay.']],
    faqs: [['Is a metal roof loud in the rain?', 'No. Over solid decking and synthetic underlayment a standing-seam roof is about as quiet as shingles. The tin roof sound comes from panels over open purlins.'], ['Does metal attract lightning?', 'No. Metal does not make a strike more likely, and if lightning does hit, a metal roof is noncombustible.'], ['Which colors stay cool?', 'Light colors such as Galvalume Plus, Bone White and Ash Gray reflect the most heat. Even Charcoal in a cool-pigment finish reflects about 30 percent.']],
  },
  {
    slug: 'architectural-shingles', name: 'Architectural Shingles', short: 'Dimensional shingles, 130 mph rated', img: 'p-heights', hero: 'shingle',
    price: '$6.50 to $9.50 per sq ft', time: '2 to 3 days on site', tag: 'Best value',
    intro: 'Architectural shingles are thick, laminated asphalt shingles that give a roof depth and shadow lines at a lower cost than slate or tile. Roofcraft installs them with six nails per shingle and sealed starter courses for a 130 mph wind rating, which matters in Houston hurricane season.',
    points: [['Six-nail pattern', 'High-wind nailing on every shingle, not just the code minimum of four.'], ['Impact rated options', 'Class 4 shingles can lower your homeowners premium by up to 28 percent with many Texas insurers.'], ['Algae resistant', 'Copper-granule blends keep black streaks off in our humid climate.'], ['Designer profiles', 'Slate and shake looks for historic districts like the Heights and Woodland Heights.']],
    faqs: [['How long do architectural shingles last in Houston?', 'About 22 to 30 years. Heat is the main factor, so good attic ventilation adds years.'], ['Are Class 4 shingles worth it?', 'In hail-prone parts of Harris and Fort Bend counties, usually yes. The upgrade costs about $1,500 to $3,000 on an average home and many insurers offer a discount.'], ['Can you match my HOA colors?', 'Yes. We bring full-size boards to your home and can submit HOA paperwork for you.']],
  },
  {
    slug: 'tile-roofing', name: 'Tile Roofing', short: 'Clay and concrete, set by hand', img: 'p-memorial', hero: 'tile',
    price: '$16 to $28 per sq ft', time: '6 to 12 days on site', tag: 'Century material',
    intro: 'Clay and concrete tile roofs can last 50 to 100 years and suit Mediterranean, Spanish and Tuscan homes across Houston. Roofcraft sets each tile by hand over a double layer of underlayment, with foam or mechanical fastening rated for 150 mph winds.',
    points: [['Double underlayment', 'The tile sheds sun and wind; two layers underneath keep water out.'], ['Wind-rated setting', 'Foam adhesive or clips on every tile, tested for 150 mph uplift.'], ['Reuse where we can', 'On tile re-roofs we carefully lift and stack sound tiles and reinstall them over new underlayment.'], ['Structural check', 'Tile weighs 9 to 12 pounds per square foot, so we confirm your framing first.']],
    faqs: [['Clay or concrete tile?', 'Clay keeps its color for life and lasts longer but costs about 30 percent more. Concrete tile is heavier and can fade slightly over decades.'], ['Can my house support tile?', 'Most homes built for tile can. If you are switching from shingles, we have a structural engineer check the framing before you decide.'], ['Do you repair broken tiles?', 'Yes. We stock salvaged tile in common Houston profiles to match older roofs.']],
  },
  {
    slug: 'storm-damage-restoration', name: 'Storm Damage Restoration', short: 'Tarp, document, restore', img: 'hail', hero: 'storm',
    price: 'Often covered by insurance', time: 'Tarp within 24 hours', tag: 'Hurricane and hail',
    intro: 'After hail, hurricanes or high wind, Roofcraft tarps exposed areas within 24 hours, documents every hit with drone photos and a Haag-certified inspection report, meets your insurance adjuster on the roof, and restores the roof to its original specification.',
    points: [['24-hour tarping', 'Emergency crews on call through hurricane season, June 1 to November 30.'], ['Adjuster-ready reports', 'Drone maps, close-ups of each impact and measurements your insurer can verify.'], ['We meet the adjuster', 'Our inspector walks the roof with your adjuster so nothing is missed.'], ['No surprise costs', 'You pay your deductible. We never offer to waive it, which is illegal in Texas.']],
    faqs: [['Will insurance pay for my roof?', 'If a covered storm caused the damage, most Texas policies pay to repair or replace it, minus your deductible. Wear and tear is not covered, which is why a clear inspection report matters.'], ['How long do I have to file a claim?', 'Many Texas policies require a claim within one year of the storm, and some within six months. Check your policy and call us soon after the event.'], ['Can you waive my deductible?', 'No. Texas law (HB 2102) makes it illegal for a contractor to waive or rebate a deductible.']],
  },
  {
    slug: 'roof-inspection', name: 'Roof Inspection', short: '42-point drone and attic report', img: 's-inspection', hero: 'inspect',
    price: '$295, free with storm claims', time: 'Report in 24 hours', tag: 'Drone + attic',
    intro: 'A Roofcraft roof inspection is a 42-point review of your roof surface, flashing, ventilation and attic, done by a Haag-certified inspector with a drone and moisture meter. You get a photo report within 24 hours that rates each area and estimates remaining life.',
    points: [['Drone mapping', 'High-resolution images of every slope, including the ones no ladder can reach safely.'], ['Attic and decking', 'We check the underside for daylight, moisture, mold and ventilation balance.'], ['Remaining life', 'Each area gets a condition score and an honest estimate of years left.'], ['Buyer and seller ready', 'Accepted by Houston lenders and insurers for real estate transactions.']],
    faqs: [['How often should I inspect my roof?', 'Once a year and after any major storm. In Houston, a spring check before hurricane season is a good habit.'], ['What does an inspection cost?', 'A full inspection is $295. It is free when we are documenting storm damage for an insurance claim.'], ['Do I need one when buying a house?', 'It is worth it. General home inspectors often skip the roof surface on two-story homes, and a roof can be the largest repair after closing.']],
  },
];

// Materials catalog. Scores out of 10 drive the compare bars.
export const materials = [
  { key: 'metal', name: 'Standing-seam metal', img: 'm-metal', life: 60, wind: 160, cost: '$14 to $22', weight: 1.2, heat: 9, best: 'Modern, farmhouse, coastal', note: 'Reflects heat, sheds rain fast, lasts generations.', colors: [['Charcoal', '#33383d'], ['Matte Black', '#1d1f21'], ['Galvalume', '#b7bcbf'], ['Dark Bronze', '#4a3a2c'], ['Ash Gray', '#8a9094']] },
  { key: 'shingle', name: 'Architectural shingle', img: 'm-shingle', life: 28, wind: 130, cost: '$6.50 to $9.50', weight: 2.8, heat: 4, best: 'Traditional, craftsman, colonial', note: 'Dimensional look at the best price.', colors: [['Weathered Wood', '#6d5f52'], ['Charcoal', '#3d3f41'], ['Pewter', '#77797b'], ['Driftwood', '#8a7a68'], ['Onyx', '#262728']] },
  { key: 'clay', name: 'Clay barrel tile', img: 'm-clay', life: 100, wind: 150, cost: '$18 to $28', weight: 11, heat: 7, best: 'Mediterranean, Spanish, Tuscan', note: 'Fired color that never fades.', colors: [['Terracotta', '#b0583a'], ['Rustic Blend', '#9c5a3e'], ['Sienna', '#c06a43'], ['Antique Red', '#8e3f2f']] },
  { key: 'slate', name: 'Natural slate', img: 'm-slate', life: 100, wind: 140, cost: '$26 to $40', weight: 9, heat: 6, best: 'Tudor, Georgian, French', note: 'Split stone, hand-nailed with copper.', colors: [['Vermont Gray', '#55595b'], ['Sea Green', '#6c7a6f'], ['Black', '#2e3133'], ['Mottled Purple', '#5d5058']] },
  { key: 'concrete', name: 'Concrete tile', img: 'm-concrete', life: 50, wind: 150, cost: '$12 to $18', weight: 10, heat: 6, best: 'Spanish revival, contemporary', note: 'Tile look at a lower cost.', colors: [['Slate Gray', '#6b6e70'], ['Sandstone', '#a08f7a'], ['Red Blend', '#8f4c36']] },
  { key: 'copper', name: 'Copper accents', img: 'm-copper', life: 100, wind: 160, cost: '$38 to $55', weight: 1.1, heat: 8, best: 'Bay windows, turrets, porches', note: 'Turns from penny to patina over 20 years.', colors: [['New Copper', '#b8703f'], ['Brown Patina', '#6b4a33'], ['Verdigris', '#5f9c8c']] },
];

// Projects: fictional homes in real Houston neighborhoods.
export const projects = [
  { slug: 'river-oaks-modern', name: 'Kirby Drive Residence', area: 'River Oaks', style: 'Modern', mat: 'Standing-seam metal, Charcoal', img: 'p-riveroaks', year: 2025, sq: '6,200 sq ft roof', days: 9, note: 'Long low gables in 24-gauge steel, with hidden gutters built into the fascia.' },
  { slug: 'west-u-tudor', name: 'Rice Boulevard Tudor', area: 'West University Place', style: 'Tudor', mat: 'Vermont slate, copper valleys', img: 'p-westu', year: 2024, sq: '4,100 sq ft roof', days: 16, note: 'A 1936 slate roof rebuilt with salvaged and new Vermont slate and soldered copper valleys.' },
  { slug: 'memorial-villa', name: 'Piney Point Villa', area: 'Memorial', style: 'Mediterranean', mat: 'Clay barrel tile', img: 'p-memorial', year: 2025, sq: '7,400 sq ft roof', days: 14, note: 'Original tile lifted, sorted and reset over new double underlayment, 30 percent new tile blended in.' },
  { slug: 'heights-bungalow', name: 'Heights Boulevard Bungalow', area: 'Houston Heights', style: 'Craftsman', mat: 'Architectural shingle, Weathered Wood', img: 'p-heights', year: 2026, sq: '2,300 sq ft roof', days: 2, note: 'Historic district approval, rafter tails restored, Class 4 shingles.' },
  { slug: 'bellaire-colonial', name: 'Bellaire Colonial', area: 'Bellaire', style: 'Colonial', mat: 'Designer shingle, copper bay', img: 'p-bellaire', year: 2025, sq: '3,900 sq ft roof', days: 4, note: 'A curved copper standing-seam roof over the bay, formed and fitted on site.' },
  { slug: 'woodlands-farmhouse', name: 'Grogans Mill Farmhouse', area: 'The Woodlands', style: 'Farmhouse', mat: 'Standing-seam metal, Matte Black', img: 'p-woodlands', year: 2026, sq: '4,800 sq ft roof', days: 7, note: 'Steep 12/12 gables in matte black with snow-guard style pine needle stops.' },
  { slug: 'sugar-land-revival', name: 'Sugar Land Revival', area: 'Sugar Land', style: 'Spanish', mat: 'Concrete S-tile, red blend', img: 'p-sugarland', year: 2024, sq: '5,300 sq ft roof', days: 11, note: 'Tower cone laid in custom-cut tile, new copper half-round gutters.' },
  { slug: 'tanglewood-contemporary', name: 'Tanglewood Pavilion', area: 'Tanglewood', style: 'Modern', mat: 'Galvalume standing seam', img: 'p-tanglewood', year: 2025, sq: '5,600 sq ft roof', days: 8, note: 'A 2/12 low-slope roof in mechanically seamed Galvalume with 30 inch cantilevered eaves.' },
];

export const areas = [
  // name, x, y on the 1000x700 map, drive minutes, roofs done
  ['River Oaks', 455, 352, 9, 214], ['West University Place', 430, 405, 4, 238], ['Bellaire', 385, 420, 10, 176], ['Memorial', 330, 300, 18, 263], ['Houston Heights', 495, 285, 16, 191], ['Tanglewood', 395, 345, 12, 97], ['Montrose', 500, 365, 6, 122], ['Meyerland', 395, 470, 14, 144], ['Sugar Land', 210, 560, 28, 133], ['Katy', 85, 300, 38, 109], ['The Woodlands', 470, 60, 42, 118], ['Pearland', 600, 570, 27, 81], ['Spring Branch', 350, 250, 17, 74], ['Clear Lake', 820, 560, 34, 63],
];

export const process = [
  ['Walk and listen', 'Day 1', 'A consultant visits, walks the roof and the attic, and asks how you use the house.'],
  ['Drone survey', 'Day 2', 'We map every slope and measure to the inch from aerial photos.'],
  ['Design and samples', 'Day 3', 'Full-size material boards at your home, a 3D preview and an itemized estimate.'],
  ['Permits and ordering', 'Days 4 to 10', 'City permit, HOA approval and material delivery scheduled to the hour.'],
  ['Build', 'Days 11 to 15', 'Tear-off, decking, underlayment, flashing, roof covering and trim, cleaned up every evening.'],
  ['Walkthrough and warranty', 'Day 16', 'Final inspection with you, drone photos of the finished roof and your registered warranty.'],
];

export const reviews = [
  ['They treated the roof like part of the architecture, not a commodity. The copper work on the bay is better than my drawings.', 'Elena Park, AIA', 'Residential architect, Montrose'],
  ['After Beryl we had a tarp on in five hours and a report our adjuster accepted without a second visit.', 'Marcus and Dana Whitfield', 'Meyerland homeowners'],
  ['Our 1936 slate roof needed someone who knew slate. Roofcraft saved every good piece and matched the rest.', 'Robert Hale', 'West University Place'],
  ['Clean site every night, honest timeline, and the metal roof dropped our upstairs temperature noticeably.', 'Priya Natarajan', 'The Woodlands'],
];

export const faqs = [
  { group: 'Cost and estimates', items: [
    ['Is the estimate really free?', 'Yes. The visit, drone survey and written estimate are free and you are under no obligation. Full inspections for real estate are $295.'],
    ['What affects the price of a new roof?', 'Roof size, pitch, number of valleys and penetrations, the material you choose, and how many layers we remove. Steep or complex roofs need more labor and safety setup.'],
    ['Do you offer financing?', 'Yes, through a third-party lender with terms from 12 to 144 months for qualified homeowners, including 12 months same as cash.'],
  ] },
  { group: 'Materials and design', items: [
    ['Which roof lasts longest in Houston?', 'Slate and clay tile can last 100 years, standing-seam metal 50 to 60, concrete tile about 50 and architectural shingles 22 to 30.'],
    ['Can I see my house with a different roof?', 'Yes. Use the configurator on our home page, and at your consultation we render your actual house from the drone survey.'],
    ['What is the best roof for Houston heat?', 'A light-colored standing-seam metal roof with a vented ridge keeps attics coolest. Tile is a close second because of the air space under each piece.'],
  ] },
  { group: 'Storms and insurance', items: [
    ['What should I do right after a storm?', 'Stay off the roof, photograph any visible damage from the ground, move valuables away from leaks and call us for an inspection and tarp.'],
    ['Do you work with my insurance company?', 'Yes. We work with every major carrier in Texas and meet your adjuster on the roof. You always deal with your insurer directly.'],
    ['Is hail damage always visible?', 'No. Bruised shingles can look fine from the ground and fail two years later. A close inspection is the only way to know.'],
  ] },
  { group: 'Working with us', items: [
    ['Are you licensed and insured?', 'Texas has no state roofing license, so we hold RCAT licensing, $5 million in liability coverage and full workers compensation for every crew member.'],
    ['Who will be on my roof?', 'Our own employed crews, led by a foreman with at least ten years with Roofcraft. We do not subcontract roof installation.'],
    ['What warranty do I get?', 'Up to a 50-year manufacturer system warranty plus our own 10-year workmanship warranty, transferable once if you sell.'],
  ] },
];

export const articles = [
  { slug: 'metal-vs-shingle-houston', title: 'Metal or shingles in Houston: a 30-year cost comparison', img: 'm-metal', date: '2026-10-14', read: '7 min', dek: 'Shingles cost less on day one. Over 30 years in Houston heat, the numbers get closer than most people think.',
    body: [
      ['p', 'For a typical 2,800 square foot two-story home in Houston, architectural shingles cost about $22,000 installed and standing-seam metal about $48,000. That gap is real. But a shingle roof in Houston heat lasts 22 to 30 years, and a metal roof 50 or more.'],
      ['h2', 'What 30 years actually costs'],
      ['p', 'Over 30 years you will likely replace a shingle roof once, around year 25. Add two repair visits and the second roof, and the shingle path costs about $52,000 in today\'s dollars. The metal path costs $48,000 plus one maintenance visit.'],
      ['chart', 'cost30'],
      ['h2', 'Energy savings'],
      ['p', 'A cool-pigment metal roof can lower attic temperatures by 20 to 30 degrees in August. In our client surveys, upstairs cooling costs dropped 8 to 15 percent. That is roughly $180 to $340 a year for a Houston home.'],
      ['h2', 'When shingles are the better choice'],
      ['ul', ['You plan to sell within 8 years', 'Your HOA does not allow metal', 'The house is a traditional style where metal would look out of place', 'You want the lowest monthly payment now']],
    ] },
  { slug: 'hurricane-season-roof-checklist', title: 'The Houston hurricane season roof checklist', img: 'storm-after', date: '2026-05-02', read: '5 min', dek: 'Ten things to check before June 1, from the ground and from the attic.',
    body: [
      ['p', 'Hurricane season runs June 1 to November 30. Most wind damage starts where the roof is already weak: loose flashing, lifted shingles or clogged gutters that let water back up under the edge.'],
      ['h2', 'From the ground'],
      ['ul', ['Look for missing, curled or lifted shingles', 'Check that ridge caps sit flat', 'Make sure gutters are clean and firmly attached', 'Trim branches that hang within 10 feet of the roof', 'Note any rust or gaps in flashing around chimneys']],
      ['h2', 'From the attic'],
      ['ul', ['Look for daylight through the decking', 'Check for water stains on rafters', 'Make sure soffit vents are not blocked by insulation', 'Photograph everything for your insurance file']],
      ['p', 'If anything looks wrong, book an inspection in April or May. After a named storm, wait times for every roofer in Houston stretch to weeks.'],
    ] },
  { slug: 'choosing-a-roof-for-your-architecture', title: 'Choosing a roof that fits your architecture', img: 'p-westu', date: '2026-08-21', read: '6 min', dek: 'A Tudor wants slate, a farmhouse wants steel. How to read your house before you pick a material.',
    body: [
      ['p', 'The roof can cover 40 to 60 percent of what you see from the street. The right material makes a house look like itself; the wrong one makes it look remodeled.'],
      ['h2', 'Match the era'],
      ['p', 'Tudor and Georgian homes from the 1920s and 1930s in West University and River Oaks were built for slate or slate-look shingles. Mediterranean and Spanish revival homes want clay. Mid-century and modern homes look best with low-profile metal.'],
      ['h2', 'Match the pitch'],
      ['p', 'Tile and slate need a pitch of at least 4/12. Standing-seam metal works down to 2/12, and shingles down to 4/12 with extra underlayment.'],
      ['h2', 'Mind the details'],
      ['ul', ['Copper on bays and porches reads as craftsmanship', 'Ridge and hip profiles change the silhouette', 'Gutter shape should match the era: half-round for older homes, box for modern']],
    ] },
];
