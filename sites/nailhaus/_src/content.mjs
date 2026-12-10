// Nailhaus content. Sample business: every name, number and price here is invented for a demo site.

export const biz = {
  name: 'Nailhaus',
  legal: 'Nailhaus Nail Studio',
  tagline: 'Nail studio and nail art on South Congress, Austin',
  phone: '(512) 555-0193',
  phoneE164: '+15125550193',
  sms: '(512) 555-0194',
  email: 'hello@nailhausatx.com',
  street: '1611 S Congress Ave, Suite 104',
  city: 'Austin',
  zip: '78704',
  founded: 2019,
  founder: 'Vivian Ho',
  rating: '4.9',
  reviewCount: 638,
  hours: [
    ['Monday', 'Closed'],
    ['Tuesday', '10 am to 8 pm'],
    ['Wednesday', '10 am to 8 pm'],
    ['Thursday', '10 am to 8 pm'],
    ['Friday', '10 am to 8 pm'],
    ['Saturday', '9 am to 7 pm'],
    ['Sunday', '11 am to 5 pm'],
  ],
  hoursShort: 'Tue to Fri 10 to 8, Sat 9 to 7, Sun 11 to 5',
  parking: 'Free parking in the lot behind the building, entrance on Monroe St. Two bike racks out front.',
};

// Service categories with full menu. Prices in USD, time in minutes.
export const services = [
  {
    slug: 'manicure',
    name: 'Manicure',
    title: 'Manicures in Austin',
    img: 'svc-manicure',
    alt: 'Nail technician shaping cuticles on short natural nails with a sheer milky polish',
    short: 'Shape, cuticle care and polish, done slowly and properly.',
    answer: 'A Nailhaus manicure in Austin starts at $38 for 45 minutes and includes nail shaping, gentle cuticle work, a hand scrub, a short massage and regular polish. Gel and nail art are booked separately or added on.',
    intro: 'Our manicures are built around healthy nails first. We file instead of clipping, push cuticles back rather than cutting live skin, and use a three-step polish system so regular lacquer lasts closer to a week.',
    items: [
      { id: 'express-polish', name: 'Express Polish', price: 25, mins: 25, desc: 'File, shape and a fresh coat of regular polish. No soak.' },
      { id: 'haus-manicure', name: 'Haus Manicure', price: 38, mins: 45, desc: 'Shape, cuticle care, hand scrub, a five-minute massage and polish.', popular: true },
      { id: 'ritual-manicure', name: 'Ritual Manicure', price: 58, mins: 60, desc: 'Everything in the Haus Manicure plus a warm paraffin dip and an extended hand and forearm massage.' },
    ],
    steps: ['Consult on shape and color', 'File, shape and buff', 'Cuticle care with sterilized steel tools', 'Scrub, massage and polish'],
    care: ['Wait an hour before hot showers or dishes.', 'Use cuticle oil daily.', 'Wear gloves for cleaning products.'],
    faqs: [
      ['How long does a regular manicure last?', 'Regular polish usually lasts 5 to 7 days with our base, color and top coat system. If you want two to three weeks, book a gel manicure instead.'],
      ['Do you cut cuticles?', 'Only dead, lifted skin. We push the cuticle back and trim hangnails, but never cut living tissue, which is how infections and ragged regrowth start.'],
      ['Can I bring my own polish?', 'Yes. Bring it along and we will use it at no extra charge.'],
    ],
  },
  {
    slug: 'pedicure',
    name: 'Pedicure',
    title: 'Pedicures in Austin',
    img: 'svc-pedicure',
    alt: 'Feet resting on a travertine soaking bowl with olive leaves, toenails painted oxblood red',
    short: 'Pipeless soaking bowls, real callus care, unhurried massage.',
    answer: 'Pedicures at Nailhaus start at $42 for 35 minutes. Every pedicure uses a single-use liner in a pipeless stone bowl, sterilized tools, and includes nail shaping, cuticle care and polish. The Haus Pedicure adds callus smoothing, a scrub and massage.',
    intro: 'Austin summers mean sandals from March to November, so our pedicures focus on comfort that lasts: gentle callus smoothing instead of aggressive shaving, a sugar scrub, and a massage that actually reaches your calves.',
    items: [
      { id: 'express-pedicure', name: 'Express Pedicure', price: 42, mins: 35, desc: 'Soak, shape, cuticle tidy and polish.' },
      { id: 'haus-pedicure', name: 'Haus Pedicure', price: 58, mins: 55, desc: 'Soak, callus smoothing, sugar scrub, ten-minute massage and polish.', popular: true },
      { id: 'ritual-pedicure', name: 'Travertine Ritual Pedicure', price: 78, mins: 75, desc: 'The Haus Pedicure plus a clay mask, hot stones and a hot towel wrap.' },
    ],
    steps: ['Warm soak in a lined, pipeless bowl', 'Shape and cuticle care', 'Callus smoothing and scrub', 'Massage, then polish'],
    care: ['Wear open-toe shoes home if you chose regular polish.', 'Moisturize heels every night.', 'Book every 4 to 6 weeks in summer.'],
    faqs: [
      ['Are your pedicure tubs sanitary?', 'Yes. We use pipeless travertine bowls with a fresh single-use liner for every guest, and our metal tools go through an autoclave, the same sterilizer dental offices use.'],
      ['Do you use razors on calluses?', 'No. Texas regulations prohibit credo blades, and we prefer gentle files and softening treatments that do not leave skin raw.'],
      ['Can I get gel on my toes?', 'Yes. Book a Gel Pedicure from the gel menu. It lasts four to six weeks on toenails.'],
    ],
  },
  {
    slug: 'gel-nails',
    name: 'Gel Nails',
    title: 'Gel Manicures and Structured Gel in Austin',
    img: 'svc-gel',
    alt: 'Hand with glossy cherry red gel nails under a white LED curing lamp',
    short: 'Two to three weeks of high shine, removed gently.',
    answer: 'A gel manicure at Nailhaus costs $52 and takes about 60 minutes. Gel polish is cured under an LED lamp and lasts two to three weeks without chipping. For weak or peeling nails, structured gel (also called BIAB) adds strength for $68.',
    intro: 'Gel is the most requested service on South Congress for a reason: it survives a full work week, a weekend at the lake and a few loads of dishes. We remove it with a soak and gentle push, never by scraping or peeling.',
    items: [
      { id: 'gel-manicure', name: 'Gel Manicure', price: 52, mins: 60, desc: 'Shape, cuticle care and LED-cured gel color with a high-shine top coat.', popular: true },
      { id: 'gel-pedicure', name: 'Gel Pedicure', price: 68, mins: 70, desc: 'The Haus Pedicure finished in gel color that lasts four to six weeks.' },
      { id: 'structured-gel', name: 'Structured Gel (BIAB)', price: 68, mins: 75, desc: 'A strengthening gel overlay that builds a gentle apex on your natural nail.' },
      { id: 'gel-removal', name: 'Gel Removal', price: 15, mins: 20, desc: 'Gentle soak-off removal with a nourishing oil finish. Free with a new gel service.' },
    ],
    steps: ['Gentle removal of old product', 'Shape and dry cuticle prep', 'Thin coats of gel, each cured under LED', 'Top coat, cleanse and cuticle oil'],
    care: ['Use your nails as jewels, not tools.', 'Apply cuticle oil daily to keep gel flexible.', 'Never peel gel off; book a removal.'],
    faqs: [
      ['How long does a gel manicure last?', 'Two to three weeks for most clients. Structured gel often lasts three to four weeks because the overlay protects the free edge.'],
      ['Does gel damage your nails?', 'Gel itself does not. Damage comes from peeling it off or aggressive filing during removal. We soak off gently and never drill into the natural nail.'],
      ['Are LED lamps safe?', 'Our lamps cure in 30 to 60 seconds per coat. If you would like extra protection, ask for UV-blocking fingerless gloves, which we keep at every station.'],
    ],
  },
  {
    slug: 'nail-extensions',
    name: 'Nail Extensions',
    title: 'Nail Extensions in Austin: Gel-X and Sculpted Gel',
    img: 'svc-extensions',
    alt: 'Long sculpted coffin nail extensions in smoky quartz gel with a silver chrome edge',
    short: 'Gel-X and hand-sculpted length that looks like your own.',
    answer: 'Nailhaus offers Gel-X soft gel extensions from $85 (about 90 minutes) and hand-sculpted hard gel extensions from $110 (about 2 hours) in Austin. Both last three to four weeks and are filled or soaked off, never pried off.',
    intro: 'Extensions should feel light and look like they grew there. We size every tip to your nail bed, keep the apex thin, and shape to the length you can live with, whether that is a short almond for the keyboard or a dramatic coffin for the weekend.',
    items: [
      { id: 'gelx-full-set', name: 'Gel-X Full Set', price: 85, mins: 90, desc: 'Soft gel tips bonded with gel, any shape and length, finished in one gel color.', popular: true },
      { id: 'sculpted-gel', name: 'Sculpted Hard Gel Set', price: 110, mins: 120, desc: 'Hand-built extensions on forms for a custom, thin and very strong set.' },
      { id: 'extension-fill', name: 'Extension Fill', price: 65, mins: 75, desc: 'Rebalance growth and refresh color, recommended every 3 to 4 weeks.' },
      { id: 'extension-removal', name: 'Extension Removal', price: 25, mins: 30, desc: 'Careful soak-off and a strengthening treatment.' },
    ],
    steps: ['Choose shape and length', 'Prep and size each tip', 'Bond or sculpt, then refine the apex', 'Color, top coat and oil'],
    care: ['Open cans with a spoon, not your nails.', 'Book fills every 3 to 4 weeks.', 'Come in for a fix if a nail lifts; do not glue it at home.'],
    faqs: [
      ['What is the difference between Gel-X and acrylic?', 'Gel-X uses pre-shaped soft gel tips bonded with gel. It is lighter, has no strong odor and soaks off without heavy drilling. We do not offer acrylic.'],
      ['How long do nail extensions last?', 'Three to four weeks before a fill or a fresh set. Growth, not breakage, is usually the reason to come back.'],
      ['Which shape is best for typing?', 'Short almond or squoval. Both keep the free edge strong and out of the way of your keys.'],
    ],
  },
  {
    slug: 'nail-art',
    name: 'Nail Art',
    title: 'Nail Art in Austin: Chrome, French and Custom Designs',
    img: 'svc-nail-art',
    alt: 'Almond nails with hand-painted minimalist line art, dots, a sage wave and a chrome swirl',
    short: 'Line work, chrome, French and fully custom editorial sets.',
    answer: 'Nail art at Nailhaus is added to any gel or extension service, from $10 for two accent nails to $35 and up for a full custom set. Popular requests in Austin include micro French tips, glazed and mirror chrome, tortoiseshell and hand-painted line art.',
    intro: 'Every design in our gallery is hand-painted in the studio. Bring a screenshot, choose from the Lookbook, or let your artist sketch something with you. We price the art before we start, so there are no surprises at the front desk.',
    items: [
      { id: 'accent-art', name: 'Accent Art', price: 10, mins: 10, desc: 'Simple line work, dots or a French tip on two nails.', addon: true },
      { id: 'french-tip', name: 'French Tip', price: 15, mins: 15, desc: 'Classic, micro, double-line or colored French on all ten nails.', addon: true },
      { id: 'chrome-finish', name: 'Chrome or Glazed Finish', price: 15, mins: 10, desc: 'Mirror chrome, pearl glaze or cat eye over any gel color.', addon: true, popular: true },
      { id: 'editorial-art', name: 'Editorial Art Set', price: 35, mins: 30, desc: 'A full custom design on all ten nails. Complex 3D work quoted at the consult.', addon: true },
    ],
    steps: ['Pick a look or bring a reference', 'Artist quotes time and price', 'Base service, then art by hand', 'Seal with a no-wipe top coat'],
    care: ['Avoid sunscreen and bug spray on fresh chrome for 24 hours.', 'Oil daily to keep the art glossy.', 'Book a refresh at three weeks.'],
    faqs: [
      ['How much does nail art cost?', 'From $10 for accent nails to $35 or more for a full custom set, added to your gel or extension service. Your artist confirms the price before starting.'],
      ['Can you copy a design from Instagram or Pinterest?', 'Yes. Upload or show the photo at check-in. We adapt it to your nail shape and credit the original artist whenever we share it.'],
      ['Which nail art lasts longest?', 'Designs sealed under gel, like French tips, chrome and line art, last as long as the gel itself, two to three weeks.'],
    ],
  },
];

export const addons = [
  { id: 'paraffin', name: 'Warm Paraffin Dip', price: 12, mins: 10 },
  { id: 'massage', name: 'Extended Massage', price: 15, mins: 10 },
  { id: 'french', name: 'French Tip', price: 15, mins: 15 },
  { id: 'chrome', name: 'Chrome or Glazed Finish', price: 15, mins: 10 },
  { id: 'art', name: 'Accent Art', price: 10, mins: 10 },
];

export const artists = [
  { id: 'any', name: 'First available', role: 'Fastest way to get in', bio: '' },
  { id: 'vivian', name: 'Vivian Ho', role: 'Founder, structured gel and extensions', bio: 'Fifteen years behind the table, from Houston to London and back to Texas. Known for thin, strong extensions.' },
  { id: 'dani', name: 'Dani Ortega', role: 'Lead artist, editorial nail art', bio: 'Former illustrator who swapped paper for nails. Line art, tortoiseshell and anything abstract.' },
  { id: 'jun', name: 'Jun Park', role: 'Gel and French specialist', bio: 'The steadiest French tip in Austin. Also your best bet for a perfect glazed chrome.' },
  { id: 'maya', name: 'Maya Brooks', role: 'Pedicure and ritual care', bio: 'Licensed esthetician who treats every pedicure like a facial for your feet.' },
];

// Color Studio palette
export const palette = [
  { id: 'milk-bath', name: 'Milk Bath', hex: '#ECE6DC', family: 'Sheer' },
  { id: 'bare-linen', name: 'Bare Linen', hex: '#D8BCA4', family: 'Nude' },
  { id: 'sandstone', name: 'Sandstone', hex: '#BE9479', family: 'Nude' },
  { id: 'smoke-quartz', name: 'Smoke Quartz', hex: '#6E6461', family: 'Nude' },
  { id: 'butter', name: 'Butter', hex: '#E8D69C', family: 'Color' },
  { id: 'sage', name: 'Sage', hex: '#A6B398', family: 'Color' },
  { id: 'olive-grove', name: 'Olive Grove', hex: '#5C693D', family: 'Color' },
  { id: 'bluebonnet', name: 'Bluebonnet', hex: '#4D67B3', family: 'Color' },
  { id: 'cobalt', name: 'Cobalt', hex: '#2244A6', family: 'Color' },
  { id: 'midnight-ink', name: 'Midnight Ink', hex: '#1B2340', family: 'Dark' },
  { id: 'cherry-lacquer', name: 'Cherry Lacquer', hex: '#7E1526', family: 'Red' },
  { id: 'oxblood', name: 'Oxblood', hex: '#4C1018', family: 'Red' },
  { id: 'tortoise', name: 'Tortoise', hex: '#6B3B1E', family: 'Dark' },
  { id: 'black-patent', name: 'Black Patent', hex: '#121214', family: 'Dark' },
];

export const finishes = [
  { id: 'gloss', name: 'Gloss', note: 'Included with every gel service' },
  { id: 'matte', name: 'Matte', note: 'Velvet top coat, no extra charge' },
  { id: 'chrome', name: 'Chrome', note: 'Glazed or mirror chrome, +$15' },
];

export const shapes = [
  { id: 'squoval', name: 'Squoval' },
  { id: 'almond', name: 'Almond' },
  { id: 'coffin', name: 'Coffin' },
  { id: 'stiletto', name: 'Stiletto' },
];

// Lookbook
export const looks = [
  { slug: 'soap-nails', name: 'Soap Nails', style: 'Minimal', season: 'All year', trend: 'Clean girl', service: 'Gel Manicure', price: 52, alt: 'Short squoval nails in a sheer milky white finish on grey linen', note: 'Sheer milky gel that looks like freshly washed nails, only better.' },
  { slug: 'micro-french', name: 'Micro French', style: 'French', season: 'All year', trend: 'Quiet luxury', service: 'Gel Manicure + French Tip', price: 67, alt: 'Almond nails with an ultra-thin black French tip holding a black espresso cup', note: 'A hairline black tip on a sheer nude base. Office-proof.' },
  { slug: 'mirror-chrome', name: 'Mirror Chrome', style: 'Chrome', season: 'Winter', trend: 'Chrome', service: 'Gel Manicure + Chrome', price: 67, alt: 'Almond nails in full mirror silver chrome touching a brushed steel sculpture', note: 'Liquid silver that catches every light in the room.' },
  { slug: 'glazed-butter', name: 'Glazed Butter', style: 'Chrome', season: 'Summer', trend: 'Glazed', service: 'Gel Manicure + Chrome', price: 67, alt: 'Oval nails with a pearl glaze over sheer butter yellow in dappled sunlight', note: 'A pearl glaze over sheer butter yellow for long Austin evenings.' },
  { slug: 'cherry-french', name: 'Cherry French', style: 'French', season: 'Fall', trend: 'Cherry red', service: 'Gel Manicure + French Tip', price: 67, alt: 'Short almond nails with a deep cherry red French tip and a fine gold line', note: 'Our house color as a tip, edged in a fine gold line.' },
  { slug: 'sage-double-french', name: 'Sage Double French', style: 'French', season: 'Spring', trend: 'Double line', service: 'Gel Manicure + French Tip', price: 67, alt: 'Square nails with a sage and white double line French holding olive leaves', note: 'Two fine lines in sage and white. Spring, done softly.' },
  { slug: 'gallery-abstract', name: 'Gallery Abstract', style: 'Editorial Art', season: 'All year', trend: 'Abstract', service: 'Gel-X Full Set + Editorial Art', price: 120, alt: 'Long almond nails with black and cobalt brushstrokes and silver chrome droplets', note: 'Brushstrokes and chrome droplets inspired by the Blanton.' },
  { slug: 'tortoiseshell', name: 'Tortoiseshell', style: 'Editorial Art', season: 'Fall', trend: 'Tortoise', service: 'Gel Manicure + Editorial Art', price: 87, alt: 'Coffin nails with glossy amber and brown tortoiseshell pattern on a leather notebook', note: 'Hand-layered amber and espresso, like your favorite sunglasses.' },
  { slug: 'olive-oxblood', name: 'Olive and Oxblood', style: 'Minimal', season: 'Fall', trend: 'Skittle mani', service: 'Gel Manicure + Matte', price: 52, alt: 'Squoval nails alternating matte olive green and oxblood with a glossy dot', note: 'Alternating matte olive and oxblood with a single glossy dot.' },
  { slug: 'icy-cat-eye', name: 'Icy Cat Eye', style: 'Chrome', season: 'Winter', trend: 'Cat eye', service: 'Gel Manicure + Chrome', price: 67, alt: 'Almond nails in frosted silver blue magnetic cat eye with a cream knit sleeve', note: 'Magnetic velvet in frosted silver blue. The light band moves as you do.' },
  { slug: 'bluebonnet', name: 'Bluebonnet', style: 'Editorial Art', season: 'Spring', trend: 'Micro florals', service: 'Gel Manicure + Editorial Art', price: 87, alt: 'Short oval nails with tiny hand-painted bluebonnets and yellow wildflowers', note: 'Tiny hand-painted Texas wildflowers on a milky base.' },
  { slug: 'black-chrome-line', name: 'Black Chrome Line', style: 'Editorial Art', season: 'Winter', trend: 'Chrome', service: 'Gel-X Full Set + Accent Art', price: 95, alt: 'Long glossy black stiletto nails with a single thin silver chrome line', note: 'Jet black stilettos with one fine silver line. Nothing else needed.' },
];

export const reviews = [
  { name: 'Alexis R.', area: 'Travis Heights', text: 'My gel lasted three full weeks through a lake weekend and a move. Jun did a micro French that looks like it was printed on.', svc: 'Gel Manicure' },
  { name: 'Priya S.', area: 'Downtown', text: 'Booked on my lunch break, in and out in an hour, and nobody tried to upsell me. The room is calm in a way most salons are not.', svc: 'Haus Manicure' },
  { name: 'Morgan T.', area: 'Zilker', text: 'Dani turned a blurry screenshot into the best tortoiseshell set I have ever had. People stop me at the grocery store.', svc: 'Editorial Art' },
];

export const faqGroups = [
  {
    name: 'Booking and visits',
    items: [
      ['Do you take walk-ins?', 'Yes, when a chair is open. Weekday mornings are your best bet. To guarantee a time, book online or call (512) 555-0193.'],
      ['How far ahead should I book?', 'Three to five days for weekday evenings and one to two weeks for Saturdays. Same-day openings are posted on the booking page every morning.'],
      ['Can I book for a group or bridal party?', 'Yes. We seat up to six guests at once and can close the studio for private events on Sunday evenings. Email us with your date.'],
      ['Where do I park?', 'Free parking in the lot behind the building, entrance on Monroe St. Street parking on South Congress is metered.'],
    ],
  },
  {
    name: 'Services',
    items: [
      ['What is the difference between gel and dip powder?', 'Gel is brushed on and cured under an LED lamp; it is thinner and more flexible. Dip is a powder sealed with resin; it is harder and thicker. We specialize in gel and structured gel because they soak off more gently.'],
      ['Which service is best for weak, peeling nails?', 'Structured gel (BIAB). It adds a thin protective layer so your natural nails can grow out without splitting.'],
      ['How long does a full set of extensions take?', 'About 90 minutes for Gel-X and two hours for sculpted hard gel. Add 15 to 30 minutes for detailed nail art.'],
      ['Do you offer acrylic nails?', 'No. We work in gel only. It is lighter, has no strong fumes and is easier on your natural nails when it is time to remove it.'],
    ],
  },
  {
    name: 'Hygiene and safety',
    items: [
      ['How do you clean your tools?', 'Every metal tool is scrubbed, disinfected and sterilized in a medical-grade autoclave, then opened from a sealed pouch in front of you. Files and buffers are single use.'],
      ['Are you licensed?', 'Every Nailhaus artist holds a Texas Department of Licensing and Regulation manicurist or cosmetology license, displayed at their station.'],
      ['Is the studio ventilated?', 'Yes. Each table has a source-capture vent, and the room has a dedicated fresh-air system, so it smells like a studio, not a salon.'],
    ],
  },
  {
    name: 'Pricing and payment',
    items: [
      ['How much is a gel manicure in Austin at Nailhaus?', '$52 for about 60 minutes, including gentle removal of your previous gel if you book it with us.'],
      ['Do you require a deposit?', 'A $20 card hold for appointments of 90 minutes or longer and for Saturdays. It is released after your visit or applied to your service.'],
      ['Do you sell gift cards?', 'Yes, digital and printed, in any amount from $25. They never expire.'],
    ],
  },
];

export const policies = [
  ['Booking', 'Appointments can be booked online, by phone or by text. You will receive a confirmation text and a reminder 24 hours before your visit.'],
  ['Card hold', 'Appointments of 90 minutes or longer, and all Saturday appointments, require a card on file. We place a $20 hold, which is released after your visit.'],
  ['Cancellations and changes', 'Please give us at least 24 hours notice to cancel or reschedule. Changes made with less than 24 hours notice are charged 50% of the booked service. No-shows are charged the full $20 hold.'],
  ['Late arrivals', 'We hold your chair for 15 minutes. After that we may shorten the service so the next guest is not delayed, or ask you to reschedule.'],
  ['Our 7-day promise', 'If anything chips, lifts or breaks within 7 days of a gel or extension service, we fix it for free. Just text us a photo.'],
  ['Children and guests', 'Guests 10 and older are welcome for services with a parent present. To keep the room calm, we ask that only guests with appointments wait inside.'],
  ['Health', 'Please reschedule if you are unwell. We cannot work over open cuts, fungal infections or skin conditions, and will gladly book you once they heal.'],
  ['Payment', 'We accept all major cards, Apple Pay and Google Pay. Gratuity can be added to your card or left in cash for your artist.'],
];

export const articles = [
  {
    slug: 'gel-vs-dip-powder',
    title: 'Gel vs. dip powder: which manicure is right for you?',
    desc: 'Gel and dip powder both last for weeks. Here is how they differ in feel, durability, removal and nail health, from Austin nail artists who work with both.',
    img: 'j-gel-vs-dip',
    alt: 'Two hands side by side, one with glossy gel and one with dip powder in the same nude shade',
    date: 'November 18, 2026',
    iso: '2026-11-18',
    author: 'Vivian Ho',
    mins: 5,
    tldr: 'Gel is thinner, more flexible and soaks off more gently. Dip powder is harder and thicker, which some people with very weak nails like, but removal takes longer. For most people who want two to three weeks of shine, gel or structured gel is the better choice.',
    body: `<h2>What gel is</h2>
<p>Gel polish is brushed on like regular polish, then cured under an LED lamp for 30 to 60 seconds per coat. The result is thin, glossy and flexible enough to move with your natural nail.</p>
<h2>What dip powder is</h2>
<p>Dip powder is built by layering a bonding resin and colored acrylic powder, then sealing it with an activator. It sets hard without a lamp and feels thicker on the nail.</p>
<h2>How they compare</h2>
<table><thead><tr><th>Question</th><th>Gel</th><th>Dip powder</th></tr></thead><tbody>
<tr><td>How long it lasts</td><td>2 to 3 weeks</td><td>3 to 4 weeks</td></tr>
<tr><td>How it feels</td><td>Thin and flexible</td><td>Thicker and rigid</td></tr>
<tr><td>Removal</td><td>Soak off in about 10 minutes</td><td>Soak off in 15 to 20 minutes</td></tr>
<tr><td>Nail art</td><td>Ideal for fine line work and chrome</td><td>Limited to solid colors and simple French</td></tr>
<tr><td>Price at Nailhaus</td><td>$52</td><td>Not offered</td></tr>
</tbody></table>
<h2>What about nail health?</h2>
<p>Neither product damages nails on its own. Damage comes from peeling product off, or from heavy drilling during removal. Gel is easier to remove gently, which is why we chose to specialize in it.</p>
<h2>Our recommendation</h2>
<p>If your nails bend or peel, try <a href="../../services/gel-nails/">structured gel</a>. It gives you the strength people look for in dip with the thinness of gel. If you just want color that lasts, a classic gel manicure is the simplest choice.</p>`,
  },
  {
    slug: 'summer-nail-colors-austin',
    title: 'The nail colors Austin is wearing this summer',
    desc: 'From butter yellow and glazed chrome to Bluebonnet blue, these are the summer nail colors our Austin clients are booking most, and how to wear them.',
    img: 'j-summer-colors',
    alt: 'Hand with butter yellow nails holding an iced coffee on a sunny Austin patio',
    date: 'October 2, 2026',
    iso: '2026-10-02',
    author: 'Dani Ortega',
    mins: 4,
    tldr: 'The five most booked summer colors at our South Congress studio were Butter, Glazed Butter chrome, Bluebonnet, Milk Bath and Cherry Lacquer. Light, sheer shades show less regrowth in strong sun, and chrome reflects heat-hazy light beautifully.',
    body: `<h2>1. Butter</h2>
<p>A soft, creamy yellow that flatters every skin tone and looks expensive on short nails. Ask for it as a gel so it does not yellow further in the sun.</p>
<h2>2. Glazed Butter</h2>
<p>The same shade with a pearl chrome glaze on top. It glows at golden hour on South Congress, which is exactly when everyone is taking photos.</p>
<h2>3. Bluebonnet</h2>
<p>A mid blue with a touch of violet, named after the Texas wildflower. Great on toes with a white sandal.</p>
<h2>4. Milk Bath</h2>
<p>A sheer milky white for people who want clean nails, not color. It hides regrowth better than opaque shades, so it is the smart pick before a vacation.</p>
<h2>5. Cherry Lacquer</h2>
<p>Our house red. A deep, glossy cherry that works in 100 degree heat and in a dark bar on Rainey Street.</p>
<h2>How to make summer color last</h2>
<p>Pool chlorine, sunscreen and lake water all dull polish. Gel holds up best, and a daily drop of cuticle oil keeps the surface glossy. Try any of these shades in our <a href="../../#color-studio">Color Studio</a> before you book.</p>`,
  },
  {
    slug: 'make-gel-manicure-last',
    title: 'How to make a gel manicure last three weeks',
    desc: 'Seven habits that keep gel nails glossy and chip-free for three weeks, from the nail artists at Nailhaus in Austin.',
    img: 'j-make-gel-last',
    alt: 'Hand with glossy cobalt gel nails applying a drop of cuticle oil',
    date: 'September 9, 2026',
    iso: '2026-09-09',
    author: 'Jun Park',
    mins: 4,
    tldr: 'Oil your cuticles daily, wear gloves for cleaning, do not use your nails as tools, keep length practical, avoid long hot soaks for the first day, never pick at lifting, and book a fix within 7 days if anything chips.',
    body: `<h2>1. Oil every day</h2>
<p>Cuticle oil keeps gel flexible so it bends with your nail instead of cracking. One drop per nail before bed is enough.</p>
<h2>2. Wear gloves for cleaning</h2>
<p>Strong cleaners and long hot water soften the bond between gel and nail. Gloves solve it.</p>
<h2>3. Your nails are not tools</h2>
<p>Opening cans and peeling labels are the top causes of chips we see. Use a spoon or a key.</p>
<h2>4. Keep length practical</h2>
<p>Every extra millimeter adds leverage. If you type all day, a short almond lasts longer than a long coffin.</p>
<h2>5. Skip the hot tub on day one</h2>
<p>Gel is fully cured when you leave, but your natural nail is still slightly hydrated from prep. Give it a day before long soaks.</p>
<h2>6. Never pick</h2>
<p>Peeling lifted gel takes layers of your natural nail with it. Text us instead.</p>
<h2>7. Use the 7-day promise</h2>
<p>If something chips within 7 days, we fix it free. Read the details in our <a href="../../booking-policy/">booking policy</a>.</p>`,
  },
];
