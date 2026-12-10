// SmileLab sample site content. Fictional business, realistic data.
// No em dashes anywhere in copy.

export const biz = {
  name: 'SmileLab Dental Studio',
  short: 'SmileLab',
  street: '2408 S Congress Ave, Suite 110',
  city: 'Austin',
  zip: '78704',
  phone: '(512) 555-0172',
  phoneE164: '+15125550172',
  text: '(512) 555-0173',
  email: 'hello@smilelabatx.com',
  founded: 2016,
  rating: '4.9',
  reviewCount: 640,
  lat: 30.2405,
  lon: -97.7505,
  hours: [
    ['Monday', '7:30 am to 6 pm'],
    ['Tuesday', '7:30 am to 6 pm'],
    ['Wednesday', '7:30 am to 6 pm'],
    ['Thursday', '7:30 am to 6 pm'],
    ['Friday', '7:30 am to 3 pm'],
    ['Saturday', '8 am to 1 pm'],
    ['Sunday', 'Closed'],
  ],
  hoursShort: 'Mon to Thu 7:30 to 6, Fri 7:30 to 3, Sat 8 to 1',
  parking: 'Free parking behind the building, entrance on Mary St.',
  neighborhoods: ['Bouldin Creek', 'Travis Heights', 'South Lamar', 'Zilker', 'Barton Hills', 'St. Edwards', 'Downtown Austin', 'East Riverside'],
};

// Treatments. hero = hero style used on its own page.
export const treatments = [
  {
    slug: 'general-dentistry', name: 'General Dentistry', nav: 'Checkups and cleanings',
    title: 'General Dentistry in Austin, TX | Checkups and Cleanings | SmileLab',
    desc: 'Gentle dental checkups, cleanings, fillings and digital x-rays on South Congress in Austin. Early, evening and Saturday visits. Most PPO plans accepted.',
    h1: 'Checkups that fit in a lunch break',
    lede: 'Exam, cleaning and low-dose digital x-rays in about an hour, with a plan you can read.',
    img: 'clean', price: 'New patient visit $149 without insurance', time: 'About 60 minutes', tag: 'Exams, cleanings, fillings',
    fit: ['It has been more than six months since your last cleaning', 'Your gums bleed when you brush or floss', 'A tooth is sensitive to cold or sweets', 'You want one dentist for the whole family'],
    steps: [
      ['Settle in', 'Coffee, Wi-Fi and a quick health review. Tell us what worries you.'],
      ['Digital exam', 'Low-dose x-rays and an intraoral scan you can see on screen.'],
      ['Gentle cleaning', 'Ultrasonic and hand cleaning at your pace, with breaks when you want.'],
      ['Your plan', 'We show you what we found, what can wait and what it costs.'],
    ],
    faqs: [
      ['How often should I get a dental cleaning?', 'Most adults do well with a cleaning and exam every six months. If you have gum disease or a higher risk of cavities, your hygienist may suggest every three or four months.'],
      ['Do you use digital x-rays?', 'Yes. Digital x-rays use far less radiation than film, and we only take them when they help with a decision about your care.'],
      ['Do you do tooth-colored fillings?', 'Yes. We use composite fillings that match the shade of your tooth. We do not place new silver fillings.'],
    ],
  },
  {
    slug: 'cosmetic-dentistry', name: 'Cosmetic Dentistry', nav: 'Smile makeovers',
    title: 'Cosmetic Dentist in Austin, TX | Smile Makeovers | SmileLab',
    desc: 'Cosmetic dentistry in South Austin: whitening, bonding, veneers and clear aligners planned together, with a digital preview of your new smile before you decide.',
    h1: 'Your smile, planned on screen first',
    lede: 'Whitening, bonding, veneers or aligners. We preview the result digitally so you can decide with confidence.',
    img: 'cosmetic', price: 'Smile consultation $0 with a digital preview', time: '45 minute consult', tag: 'Whitening, bonding, veneers',
    fit: ['You hide your smile in photos', 'Teeth are stained, chipped or uneven', 'Gaps or crowding bother you', 'You want a natural look, not a "done" look'],
    steps: [
      ['Talk it through', 'What you like, what you do not, and photos of smiles you love.'],
      ['Scan and photos', 'A 3D scan and a short photo set from a few angles.'],
      ['Digital preview', 'We design options on screen and walk you through cost and time.'],
      ['Treatment', 'Often a mix: aligners first, then whitening, then bonding or veneers.'],
    ],
    faqs: [
      ['What is a smile makeover?', 'It is a plan that combines treatments such as whitening, bonding, veneers or aligners to change the color, shape or position of your teeth. Most people need fewer steps than they expect.'],
      ['Will my teeth look fake?', 'Our goal is a smile that looks like you on a good day. We match shade, shape and translucency to your face, and you approve the design before treatment.'],
      ['Is cosmetic dentistry covered by insurance?', 'Most dental plans do not cover purely cosmetic care. Some parts, such as replacing an old filling or crown, may be covered. We check before you start.'],
    ],
  },
  {
    slug: 'teeth-whitening', name: 'Teeth Whitening', nav: 'Whitening',
    title: 'Teeth Whitening in Austin, TX | In-Office and Take-Home | SmileLab',
    desc: 'Professional teeth whitening in South Austin. In-office whitening in about 90 minutes or custom take-home trays. Dentist supervised, with options for sensitive teeth.',
    h1: 'A brighter shade, safely',
    lede: 'Dentist-supervised whitening in the chair or with custom trays at home.',
    img: 'whiten-kit', price: 'Take-home trays $295, in-office $495', time: '90 minutes in office', tag: 'In-office or take-home',
    fit: ['Coffee, tea or wine stains', 'Teeth that have yellowed with age', 'An event coming up in the next month', 'Store kits made your teeth sensitive'],
    steps: [
      ['Shade check', 'We record your starting shade and check for cavities or recession first.'],
      ['Protect', 'Gums and lips are covered so the gel only touches enamel.'],
      ['Whiten', 'In office: three short gel rounds. At home: custom trays for 10 to 14 days.'],
      ['Keep it', 'A touch-up syringe and simple habits to hold your new shade.'],
    ],
    faqs: [
      ['How long does teeth whitening last?', 'Results often last one to three years. Coffee, tea, red wine and smoking shorten that. Occasional touch-ups with your trays help it last.'],
      ['Does whitening hurt?', 'Some people feel short-term sensitivity. We use desensitizing gel and can adjust strength and timing if your teeth are sensitive.'],
      ['Will whitening change my crowns or fillings?', 'No. Whitening only lightens natural enamel. Crowns, veneers and fillings keep their color, so we plan around them.'],
    ],
  },
  {
    slug: 'veneers', name: 'Porcelain Veneers', nav: 'Veneers',
    title: 'Porcelain Veneers in Austin, TX | Natural-Looking Veneers | SmileLab',
    desc: 'Custom porcelain veneers in Austin, hand-finished by a local ceramist. Digital smile preview, conservative prep and a trial smile before your final veneers.',
    h1: 'Thin porcelain, made by hand',
    lede: 'Custom veneers shaped for your face, with a trial smile you can wear before the final set.',
    img: 'veneer-lab', price: 'From $1,450 per tooth', time: 'Two to three visits', tag: 'Hand-finished porcelain',
    fit: ['Chips, worn edges or uneven length', 'Deep stains whitening cannot lift', 'Small gaps between front teeth', 'You want a lasting change to shape and color'],
    steps: [
      ['Design', 'Scan, photos and a digital design of your new smile.'],
      ['Trial smile', 'A temporary mockup you can wear and adjust before anything is final.'],
      ['Prep and temps', 'Minimal reshaping, then temporaries while the lab works.'],
      ['Bond', 'Your ceramist-made veneers are checked, adjusted and bonded.'],
    ],
    faqs: [
      ['How long do porcelain veneers last?', 'With good care, many porcelain veneers last 10 to 15 years or longer. Grinding, chewing ice and skipped checkups can shorten that.'],
      ['Do veneers ruin your natural teeth?', 'Most veneers need a small amount of enamel reshaping, which cannot be undone. We keep prep as conservative as possible and explain exactly what is involved first.'],
      ['How many veneers do I need?', 'It depends on how wide your smile is. Many people choose six to ten upper teeth. Your digital preview shows the difference.'],
    ],
  },
  {
    slug: 'clear-aligners', name: 'Clear Aligners', nav: 'Clear aligners',
    title: 'Clear Aligners in Austin, TX | Invisible Braces | SmileLab',
    desc: 'Clear aligner treatment in South Austin planned by an orthodontist. 3D scan, preview of your tooth movement, and check-ins every 6 to 10 weeks.',
    h1: 'Straighter teeth, one tray at a time',
    lede: 'Clear, removable aligners planned by our orthodontist, with a 3D preview of every step.',
    img: 'aligner', price: 'From $3,900, payment plans available', time: '6 to 18 months for most', tag: 'Planned by an orthodontist',
    fit: ['Mild to moderate crowding or spacing', 'Teeth that shifted after braces', 'You want to avoid metal brackets', 'You can wear trays about 22 hours a day'],
    steps: [
      ['3D scan', 'No goopy impressions. A five minute scan of both arches.'],
      ['Preview', 'See your teeth move step by step before you commit.'],
      ['Trays', 'A new set every one to two weeks, worn about 22 hours a day.'],
      ['Retain', 'Retainers keep your result. Night wear for the long term.'],
    ],
    faqs: [
      ['How long does clear aligner treatment take?', 'Many cases take 6 to 18 months. Your orthodontist gives you an estimate after your scan, and it depends on how many hours a day you wear the trays.'],
      ['Are clear aligners as good as braces?', 'For many mild to moderate cases, aligners work well. Some complex bite problems are better treated with braces. We tell you honestly which fits your case.'],
      ['Do I need retainers after aligners?', 'Yes. Teeth tend to drift back. Wearing a retainer at night is the best way to keep your result.'],
    ],
  },
  {
    slug: 'dental-implants', name: 'Dental Implants', nav: 'Implants',
    title: 'Dental Implants in Austin, TX | Single Tooth to Full Arch | SmileLab',
    desc: 'Dental implants in South Austin with 3D CBCT planning and guided placement. Single tooth implants, implant bridges and implant dentures. Financing available.',
    h1: 'A new tooth, built in three parts',
    lede: 'A titanium post, a connector and a custom crown. Planned in 3D and placed with a guide.',
    img: 'implant-object', price: 'Single implant with crown from $4,200', time: '3 to 6 months start to finish', tag: '3D planned, guided placement',
    fit: ['One or more missing teeth', 'A loose bridge or denture', 'A tooth that cannot be saved', 'You want something that feels like your own tooth'],
    steps: [
      ['3D plan', 'A CBCT scan maps bone and nerves so we plan the exact position.'],
      ['Place the post', 'A guided, numbed visit, usually about an hour per implant.'],
      ['Heal', 'Three to four months while the bone bonds to the implant.'],
      ['Crown', 'A custom crown is attached and matched to your other teeth.'],
    ],
    faqs: [
      ['How long do dental implants last?', 'The implant post can last for decades with good care. The crown on top may need replacing after 10 to 15 years from normal wear.'],
      ['Does getting an implant hurt?', 'The area is fully numbed during placement. Most people describe soreness for a few days afterward that is managed with over-the-counter pain relievers.'],
      ['Am I a candidate for implants?', 'Most healthy adults are. Smoking, uncontrolled diabetes and low bone volume can affect the plan. A 3D scan shows whether bone grafting is needed.'],
    ],
  },
  {
    slug: 'kids-dentistry', name: 'Kids Dentistry', nav: 'Kids',
    title: 'Kids Dentist in Austin, TX | Pediatric Dental Care | SmileLab',
    desc: 'Family and kids dentistry in South Austin. Happy first visits, cleanings, sealants and fluoride with Dr. Ben Hollis. Ceiling TVs and a prize wall.',
    h1: 'The dentist kids ask to visit',
    lede: 'Short, playful visits with a dentist who explains everything in kid words.',
    img: 'kids', price: 'Kids checkup $99 without insurance', time: '30 to 45 minutes', tag: 'Ages 1 and up',
    fit: ['A first visit by age one', 'Cleanings, sealants and fluoride', 'Nervous kids who need extra time', 'Teens with sports guards or aligners'],
    steps: [
      ['Ride the chair', 'Up, down, sunglasses on. We count teeth together.'],
      ['Tickle brush', 'A gentle cleaning with a flavor they choose.'],
      ['Show and tell', 'Photos of their teeth on the ceiling TV.'],
      ['Prize wall', 'Stickers, a new brush and a plan for the parents.'],
    ],
    faqs: [
      ['When should my child first see a dentist?', 'The American Academy of Pediatric Dentistry recommends a first visit by age one or within six months of the first tooth.'],
      ['Can I stay with my child?', 'Yes. Parents are welcome in the room for every visit.'],
      ['What are dental sealants?', 'Sealants are a thin protective coating painted on the chewing surfaces of back teeth. They help keep food and bacteria out of deep grooves where cavities often start.'],
    ],
  },
];

export const team = [
  { slug: 'priya-raman', name: 'Dr. Priya Raman', cred: 'DDS', role: 'Founder, general and cosmetic dentist', img: 'dr-priya', school: 'UT Health San Antonio School of Dentistry', since: 2016, note: 'Started SmileLab after 10 years in practices that felt rushed. Loves a good smile design and a slower first visit.', fun: 'Runs Lady Bird Lake every Saturday before clinic.' },
  { slug: 'daniel-okafor', name: 'Dr. Daniel Okafor', cred: 'DDS', role: 'Implant and restorative dentist', img: 'dr-daniel', school: 'Texas A&M School of Dentistry', since: 2018, note: 'Plans every implant in 3D and walks patients through the scan himself.', fun: 'Smokes a very serious brisket.' },
  { slug: 'sofia-alvarez', name: 'Dr. Sofia Alvarez', cred: 'DMD, MS', role: 'Orthodontist, clear aligners', img: 'dr-sofia', school: 'UTHealth Houston, Orthodontics residency', since: 2020, note: 'Treats teens and adults with clear aligners. Bilingual in English and Spanish.', fun: 'Has seen every band at ACL since 2009.' },
  { slug: 'ben-hollis', name: 'Dr. Ben Hollis', cred: 'DDS', role: 'Family and kids dentist', img: 'dr-ben', school: 'UT Health San Antonio School of Dentistry', since: 2021, note: 'Makes first visits fun and explains every tool in kid words.', fun: 'Dad of two and a reluctant T-ball coach.' },
  { slug: 'grace-kim', name: 'Grace Kim', cred: 'RDH', role: 'Lead hygienist', img: 'grace', school: 'Austin Community College, Dental Hygiene', since: 2016, note: 'Gentle cleanings and honest home care tips. Patients ask for her by name.', fun: 'Knows the best kimchi spot in North Austin.' },
];

export const reviews = [
  { name: 'Jordan M.', area: 'Travis Heights', img: 'r-man', treat: 'Checkup after six years', text: 'I put off the dentist for six years. Nobody judged me. Grace explained everything and I left with a plan I could afford.' },
  { name: 'Linda P.', area: 'Barton Hills', img: 'r-older', treat: 'Dental implant', text: 'Dr. Okafor showed me the 3D scan of my jaw before anything happened. The implant feels like my own tooth.' },
  { name: 'Aisha, Leo and Max', area: 'Zilker', img: 'r-friends', treat: 'Whitening', text: 'We did take-home whitening before a wedding. Easy trays, no drama, and the photos turned out great.' },
  { name: 'Ray T.', area: 'South Lamar', img: 'r-grandpa', treat: 'Family dentist', text: 'Three generations of our family go here now. They are on time, which I did not think was possible for a dentist.' },
  { name: 'Mariana G.', area: 'Bouldin Creek', img: 'mirror', treat: 'Clear aligners', text: 'Dr. Alvarez answered every question in Spanish for my mom too. Eleven months of aligners and I smile in every photo.' },
];

export const worries = [
  ['It has been six years since my last cleaning. Will I get a lecture?', 'No lecture. We start where you are today and build a plan that fits your life and budget.'],
  ['The sound of the drill makes me tense.', 'Noise-canceling headphones, a weighted blanket, and a hand signal that pauses everything. You are in charge.'],
  ['I do not smile with my teeth in photos.', 'Tell us why. Whitening, bonding or veneers can each help, and you see a digital preview first.'],
  ['What is this going to cost me?', 'You get a written estimate with your insurance applied before any treatment starts.'],
  ['I cannot lose a whole day to the dentist.', '7:30 am starts, Saturday hours, and most checkups take about an hour.'],
];

export const needs = [
  { key: 'checkup', cta: 'Explore general dentistry', label: 'Just a checkup', img: 'clean', title: 'A calm, thorough checkup', line: 'Exam, cleaning and digital x-rays in about an hour.', link: 'general-dentistry/', meta: ['About 60 min', 'Covered by most PPO plans'] },
  { key: 'brighter', cta: 'Explore teeth whitening', label: 'Brighter teeth', img: 'mirror', title: 'Whitening that respects your enamel', line: 'In-office in 90 minutes, or custom trays for home.', link: 'teeth-whitening/', meta: ['From $295', '1 to 2 weeks'] },
  { key: 'straighter', cta: 'Explore clear aligners', label: 'Straighter teeth', img: 'aligner', title: 'Clear aligners with an orthodontist', line: 'See your tooth movement in 3D before you start.', link: 'clear-aligners/', meta: ['From $3,900', '6 to 18 months'] },
  { key: 'shape', cta: 'Explore veneers', label: 'A new shape', img: 'veneer-lab', title: 'Veneers or bonding', line: 'Fix chips, gaps and worn edges with a trial smile first.', link: 'veneers/', meta: ['From $1,450 per tooth', '2 to 3 visits'] },
  { key: 'missing', cta: 'Explore dental implants', label: 'A missing tooth', img: 'implant-object', title: 'An implant that feels like yours', line: 'Planned in 3D, placed with a guide, crowned to match.', link: 'dental-implants/', meta: ['From $4,200', '3 to 6 months'] },
  { key: 'pain', cta: 'Book a same-day visit', label: 'Something hurts', img: 'consult', title: 'Same-day help for pain', line: 'Call before 11 am and we will see you today when we can.', link: 'book/', meta: ['Same-day slots', 'Call (512) 555-0172'] },
  { key: 'kids', cta: 'Explore kids dentistry', label: 'My kids', img: 'kid-chair', title: 'Visits kids look forward to', line: 'Short, playful checkups with Dr. Ben.', link: 'kids-dentistry/', meta: ['Ages 1 and up', 'Parents welcome in the room'] },
];

export const journey = [
  { img: 'lobby', t: 'Arrive and settle in', d: 'Coffee, a quiet lounge and a short chat about what brings you in.' },
  { img: 'scanner', t: 'A digital exam', d: 'Low-dose x-rays and a 3D scan instead of goopy molds.' },
  { img: 'screen', t: 'Plan it together', d: 'Your teeth on a big screen. Options, timing and cost in writing.' },
  { img: 'clean', t: 'Comfortable care', d: 'Headphones, a warm blanket and breaks whenever you ask.' },
  { img: 'walkout', t: 'Out the door smiling', d: 'Next visit booked, care tips texted, questions answered by a real person.' },
];

export const insurers = ['Aetna', 'Ameritas', 'Blue Cross Blue Shield of Texas', 'Cigna', 'Delta Dental PPO', 'Guardian', 'Humana', 'MetLife', 'Principal', 'United Concordia', 'UnitedHealthcare'];

export const membership = {
  adult: { price: 29, items: ['Two exams and cleanings a year', 'All routine x-rays', 'One emergency exam', '15% off other treatment'] },
  child: { price: 22, items: ['Two exams and cleanings a year', 'Fluoride and x-rays', 'Sealants at 15% off', 'A prize wall visit every time'] },
};

export const estimator = [
  // name, full fee, typical PPO coverage share
  { key: 'checkup', cta: 'Explore general dentistry', name: 'Checkup and cleaning', fee: 289, cover: 1.0 },
  { key: 'filling', name: 'Tooth-colored filling', fee: 245, cover: 0.8 },
  { key: 'crown', name: 'Porcelain crown', fee: 1450, cover: 0.5 },
  { key: 'implant', name: 'Implant with crown', fee: 4200, cover: 0.3 },
  { key: 'aligners', name: 'Clear aligners', fee: 4900, cover: 0.25 },
  { key: 'whitening', name: 'In-office whitening', fee: 495, cover: 0 },
];

export const articles = [
  {
    slug: 'how-often-dental-checkup', img: 'consult-chair', date: '2026-11-04', read: 5,
    title: 'How often should you really see the dentist?',
    desc: 'Every six months is a good default, but not a rule for everyone. Here is how your dentist decides, and what changes the timing.',
    body: [
      ['p', 'For most healthy adults, a checkup and cleaning every six months keeps small problems small. That timing is not a law, though. It is a starting point your dentist adjusts to your mouth.'],
      ['h2', 'Who might need visits more often'],
      ['ul', ['People with gum disease, who often do best with cleanings every three or four months', 'Smokers and people with diabetes, who have a higher risk of gum problems', 'Anyone who gets cavities often', 'People with braces or aligners, where food and plaque collect more easily']],
      ['viz', 'cadence'],
      ['h2', 'Who might be fine with once a year'],
      ['p', 'Some adults with very low risk, healthy gums and no recent cavities can space visits out. Your dentist should explain why, based on your x-rays and gum measurements, not a schedule from a brochure.'],
      ['h2', 'What happens if you skip a few years'],
      ['p', 'Tartar hardens below the gumline where a toothbrush cannot reach. Early cavities do not hurt. By the time something aches, treatment is usually bigger. A visit after a long gap is still worth it, and a good office will not make you feel bad about it.'],
      ['h2', 'The short answer'],
      ['p', 'Start with every six months. Ask your hygienist what interval fits you, and why. If cost is the reason you wait, ask about an in-office membership plan.'],
    ],
  },
  {
    slug: 'teeth-whitening-what-works', img: 'whiten-kit', date: '2026-10-15', read: 6,
    title: 'Teeth whitening: what actually works',
    desc: 'Strips, charcoal, LED lights and dentist trays compared, with what each can and cannot do for your shade.',
    body: [
      ['p', 'Whitening works by letting a peroxide gel reach the stain inside enamel. The strength of the gel and how long it touches your teeth matter more than any light or gadget.'],
      ['h2', 'Over-the-counter strips'],
      ['p', 'Strips can lighten mild stains. They do not fit every tooth evenly, so the edges and crooked teeth often whiten less.'],
      ['h2', 'Charcoal and whitening toothpaste'],
      ['p', 'These polish surface stains. They do not change the color inside the tooth, and gritty charcoal can wear enamel over time.'],
      ['h2', 'Custom trays from your dentist'],
      ['p', 'Trays made from a scan of your teeth hold the gel evenly. Most people see a clear change in 10 to 14 days, and the trays can be reused for touch-ups.'],
      ['h2', 'In-office whitening'],
      ['p', 'A stronger gel is applied while your gums are protected. It gives the fastest change, usually in one visit of about 90 minutes.'],
      ['h2', 'Things whitening cannot do'],
      ['ul', ['Change the color of crowns, veneers or fillings', 'Fix gray stains from some medications as well as yellow stains', 'Last forever if you drink coffee all day']],
      ['p', 'Sensitivity is common and usually short. If your teeth are already sensitive, talk to your dentist about a lower strength or desensitizing gel.'],
    ],
  },
  {
    slug: 'clear-aligners-vs-braces', img: 'aligner-desk', date: '2026-09-22', read: 7,
    title: 'Clear aligners vs braces: how to choose',
    desc: 'Comfort, cost, timing and the cases where one clearly beats the other, explained by an orthodontist.',
    body: [
      ['p', 'Both clear aligners and braces move teeth with steady, gentle pressure. The best choice depends on your bite, your habits and how much you want to see your appliance.'],
      ['h2', 'Where aligners shine'],
      ['ul', ['Mild to moderate crowding and spacing', 'Teeth that shifted after braces years ago', 'Adults who want to remove trays for meetings and meals']],
      ['h2', 'Where braces are often better'],
      ['ul', ['Severe rotations and large bite corrections', 'Younger kids who may not wear trays enough', 'Cases that need precise vertical movement']],
      ['h2', 'The wear time question'],
      ['p', 'Aligners only work when you wear them, about 22 hours a day. If you know you will leave them in a drawer, braces may finish faster.'],
      ['h2', 'Cost'],
      ['p', 'In Austin, both usually fall between about $3,900 and $7,000 depending on complexity. Many dental plans include a lifetime orthodontic benefit that applies to either.'],
      ['h2', 'Ask for a preview'],
      ['p', 'A 3D scan lets your orthodontist show how your teeth would move. Ask to see it, and ask whether they would choose aligners or braces for their own family member with your case.'],
    ],
  },
];

export const faqs = [
  { group: 'First visit', items: [
    ['What happens at my first visit?', 'A health review, digital x-rays, a 3D scan, an exam with the dentist and usually a cleaning. We finish by walking you through what we found and what it costs. Plan on about 75 minutes.'],
    ['Do you see patients who are nervous about the dentist?', 'Yes, often. We offer noise-canceling headphones, weighted blankets, a pause signal, and nitrous oxide for people who want it. Tell us when you book and we will add extra time.'],
    ['Do you take new patients?', 'Yes. Most new patients are seen within a week, and we keep same-day slots for tooth pain.'],
  ]},
  { group: 'Insurance and cost', items: [
    ['Which dental insurance do you accept?', 'We are in network with most PPO plans, including Delta Dental PPO, Cigna, Aetna, MetLife, Guardian and United Concordia. We do not accept HMO or Medicaid plans at this time.'],
    ['What if I do not have insurance?', 'Our SmileLab Membership is $29 a month for adults and $22 for kids. It covers two cleanings and exams a year, x-rays and 15% off other care.'],
    ['Do you offer payment plans?', 'Yes. We offer CareCredit and Sunbit financing, and in-house plans for larger treatment. You will always see the full cost in writing first.'],
  ]},
  { group: 'Treatments', items: [
    ['Is teeth whitening safe for my enamel?', 'Professional whitening under a dentist\'s care is considered safe for enamel. Some people feel short-term sensitivity, which we can manage with gel strength and timing.'],
    ['How long do veneers last?', 'With good care, many porcelain veneers last 10 to 15 years or longer. A night guard helps if you grind your teeth.'],
    ['Can I get clear aligners if I had braces before?', 'Often yes. Aligners are a common way to fix teeth that shifted after braces. A scan shows whether your case fits.'],
  ]},
  { group: 'Visits and kids', items: [
    ['How old should my child be for a first visit?', 'By age one, or within six months of the first tooth.'],
    ['Do you see dental emergencies?', 'Yes. Call (512) 555-0172 before 11 am for the best chance of a same-day visit. After hours, our voicemail gives an on-call number for patients of record.'],
    ['Where do I park?', 'Free parking is behind the building with an entrance on Mary St. The front door is level with the sidewalk.'],
  ]},
];
