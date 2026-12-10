# Sample website playbook

Lessons from Roofline (roofing) and Nailhaus (nail salon). Read this before starting
the next sample site so the user does not have to repeat any of it.

## Working rules with this user

- Reply in Vietnamese. Code, copy and file content stay in English unless asked.
- Never use em dashes (U+2014) or spaced en dashes anywhere: copy, code comments, notes.
  Avoid AI writing tells ("It's not just X, it's Y", triads, "moreover").
- Business data can be fake but must look real (address, phone, hours, prices, names,
  reviews). Never leave placeholders. The footer must say "Sample website for demonstration".
- Do not commit or push until the user has seen the result and approves. When a Stop hook
  asks to commit, answer briefly that the user asked to wait.
- Never put API keys in the repo.
- Show the result as a private artifact (see Publishing) plus screenshots.
- Everything must fit every screen (user feedback, Roofcraft). Big outlined words, cover
  titles and wordmarks are sized in JS to their box (measure with a Range at 100px, scale),
  never with a vw guess plus negative margins. Card rows that scroll sideways read as cut
  off: use a grid that fits the wrap (6, 3 or 2 columns) unless the user wants a carousel.
  A floating media card must never sit over text or buttons; pin it inside an image instead.
  Check sequences in data (Day 1, Day 2, Day 3) for copy-paste slips.

## Design direction

1. **Visual first, little text.** Every section below the hero should be readable in
   two seconds: a short heading (2 to 5 words), at most one line of support copy, one CTA.
   Cards get a name, a price and a 3 to 4 word tag, not paragraphs. Long copy belongs on
   subpages.
2. **Every section moves.** The hero alone is not enough. Give each section its own
   scroll-linked or reveal motion, and vary it so no two sections feel the same.
3. **Tell the story with realistic 3D.** Use 3D objects, icons and scenes that look like
   product photography, not cartoon or clay renders. Two ways that work:
   - three.js drawn in code (physical materials, real environment light), and
   - Higgsfield renders of 3D icons on a background that matches the section.
4. **Vary layout.** Alternate full-bleed stages, pinned scroll stories, grids, marquees and
   floating cards. Avoid stacking the same 3-column card row.
5. **Use Jiro for ideas** (`mcp__Jiro_Build__search_components`). Search by pattern name
   ("horizontal scroll gallery", "3d carousel", "marquee testimonials", "sticky reveal").
   `search_components` returns metadata only; call `get_component` only for the one or two
   ideas you will really use (quota).

6. **Do not reuse the last sites' layouts (user feedback after Roofline).** Nailhaus and
   Roofline ended up with many of the same section ideas. The user has 1000+ components on
   Jiro and wants more creative layouts each time, while still fitting the business.
   - Before writing any section, search Jiro for that section's job with several different
     queries (e.g. for "services": bento grid, accordion gallery, hover-expand panels,
     split-screen scroller, cursor-follow image list, tabbed showcase) and pick a layout
     that is not in the "Already used" table below.
   - Subpage heroes do not have to be the same full-bleed photo + H1 + button. Vary them
     when it fits: split hero with a live element, oversized type over a cutout, image
     mosaic, an interactive tool as the hero, a video loop, a pinned title that unmasks a photo.
   - Before showing the user, compare the section list with the table. If more than two
     sections repeat an earlier site, redesign them. Then add the new site's patterns to the table.
7. **Homepage hero: offer three options (user feedback after SmileLab).** Before building,
   give the user three hero concepts to choose from: one nano-banana-parallax concept (the
   default, see below) plus two other concepts that fit the business (for example a
   pinned scroll story, an interactive 3D or WebGL scene, a video or cinemagraph stage, a
   cutout subject over giant type, an interactive tool as the hero). Describe each in two
   or three lines with what moves and why it fits. Build only the one the user picks.
8. **Show, do not describe (user feedback after SmileLab).** SmileLab sections still leaned
   on text and looked basic. Every section needs a visual way of saying its point, and the
   visuals must not be only AI photos. Mix in other kinds:
   - custom SVG illustration or line art that draws on scroll, diagrams and cutaways,
   - data visuals (animated charts, comparison bars, timelines drawn as graphics),
   - three.js or CSS 3D objects, isometric scenes, particles or shader backgrounds,
   - Lottie-style motion made from SVG, cinemagraph or short video loops,
   - interactive pieces the visitor plays with (sliders, toggles, drag, hover reveals),
   - typographic compositions, stickers, cutouts, collage, product-photo icons.
   Rule of thumb: if a section reads fine with the images removed, it is too text-led.
   Replace lists of sentences with a visual (an icon row, a diagram, a chart, a demo).
   Before showing the user, scroll every page and ask "is this basic?". If yes, redo it.

### Already used (do not repeat as-is)

| Section job | Nailhaus | Roofline | SmileLab | Roofcraft |
| --- | --- | --- | --- | --- |
| Services on home | pinned horizontal reel | pinned horizontal reel with prices | "What brings you in?" chip finder with clip-wipe photo card | accordion slices (vertical names, one opens wide) |
| Product/process story | 3D polish bottle picker, 3D ring carousel | 3D roof assembling layer by layer with step list | 3D tooth lab with mode radios (whitening, veneer, aligner, implant); scroll-drawn journey path | live 3D house configurator (4 styles, roof material and color); x-ray lens over layers photo; blueprint path for 16 days |
| Proof | marquee reviews, count-up stats band | marquee reviews, 4.9 count-up, stats band | draggable review card deck, before/after slider | weather dials, workshop video with count-ups, quote rotator with progress bars |
| Gallery | lookbook grid | zoom-from-full-screen grid, filtered grid with overlay captions | none (before/after instead) | 3D coverflow of magazine covers on home; filter by architecture style on projects |
| Services page | jump nav + sticky stacked cards | jump nav + sticky stacked cards | one page per treatment: fit checklist, step track, butter cost card, sticky FAQ, hover rows with flying photo | one page per service with a unique hero tool (price estimator, hotspot photo, 3D configurator, wind gauge, tile profile tabs, video + 24 hours, inspection scan), scroll-lit answer paragraph, list linked to numbered pins |
| About | scrub statement, stats, founder split, team cards, 3D icon band | same set plus pinned process steps | mosaic hero, scrub statement, 3 value tiles, tech figures | outlined giant year hero, elevation line drawing, values portraits, round credential badges |
| FAQ | sticky topic nav | sticky topic nav | live search with tag chips and highlight | master-detail: question index left, sticky answer panel right |
| Contact | Call/Text/Email tiles, hours highlight today | Call/Email/Book tiles, hours highlight today | SVG neighborhood map hero with pin, reach tiles, hours + form | glass tiles on photo hero, form plus day/time picker with real upcoming dates |
| Journal/Learn | lead story + card grid, reading bar | lead story + cards, reading bar | magazine masthead, lead + side list, tip number tiles | masthead with rule, lead story split, two cards; article line chart that draws in |
| Subpage hero | full-bleed photo, H1 word reveal, one CTA | same | unique per page: visit clock, before/after, shade slider, editorial type over image, weeks ring, 3D scroll assembly, butter blob + stickers, giant names with cursor photo, cost estimator, multi-step booking | see Services page; materials: animated tile columns; projects: photo mosaic |
| CTA band | photo band with parallax | photo band with parallax | coral split box with photo | full-bleed photo band with left scrim |

### SmileLab lessons

- Text-mask hero: SVG `<mask>` with a white rect and black `<text>`, zoom with `transform-origin` at `getExtentOfChar(2)` (a letter with a hole or stem). Size the word by `min(w*0.29, h*0.5)` and `w*0.34` under 600px. Anchor the line above the word by `bottom`, not `top`, so a wrapped line grows upward.
- Import maps need `./` for a same-folder path. `"three":"assets/..."` resolves to null on the home page.
- Scroll-drawn path between alternating stops: use horizontal tangents (`C mx y0, mx y1`) so the line leaves each number sideways instead of cutting through the heading below it. On mobile pin the numbers to the left gutter.
- Stacked deck cards with offset transforms need `overflow-x: clip` on the section or they cause mobile overflow.
- Read the shade/scale mapping twice: chips listed darkest first means index = k, not reversed.

## Motion toolkit (vanilla JS, see `nailhaus/assets/js/motion.js`)

| Pattern | How |
| --- | --- |
| Word reveal on headings | split `h2.split` into `.w > span`, stagger with `--d`, add `.in` via IntersectionObserver; keep `aria-label` with the full text |
| Pinned horizontal reel | section 400vh, inner `position: sticky; top: 0; height: 100dvh`, progress = `-rect.top / (height - innerHeight)`, translate the track; parallax the images inside cards; progress bar `scaleX(p)`. Mobile and reduced motion: native horizontal scroll-snap |
| 3D ring carousel | CSS only: `li { transform: rotateY(i*30deg) translateZ(var(--r)) }`, rotate the ring by scroll progress; `backface-visibility: hidden` on cards; radial veil behind the copy |
| Clip reveal | `clip-path: inset(12% 10% round 24px)` to `inset(0)` when in view |
| Marquee | two copies of the list, second one `aria-hidden`, CSS keyframes translateX(-50%) |
| Count-up | `[data-count]` animates from 0 on first view |
| Pointer tilt | perspective rotateX/rotateY on hover for 3D icon cards |
| Header tone | each section below the hero has `data-tone="light|dark"`; the loop sets `data-over` on the header so the wordmark and buttons stay readable |

Always honor `prefers-reduced-motion` and add a `?screenshot` path that shows final states.
Only animate transform, opacity, clip-path.

### Scroll-paced effects must finish before the next section (user rule)

- Any effect driven by scroll position (line drawing, step lists, counters, scrubbed
  frames) must be 100% complete before the next section can scroll in. If the section is
  shorter than the scroll distance the effect needs, pin it: outer section height =
  content height + about 1.3 viewports, inner wrapper `position: sticky`, progress from
  the outer rect, and finish the effect at about 85% of the pinned distance so it holds
  complete for a moment before release. Roofcraft blueprint: `roofcraft/assets/js/main.js`.
- The pinned block must fit between the header and the bottom of the screen at 1366x768.
  If it is taller, scale it with `transform: scale()` plus a negative margin, not by
  narrowing it (narrowing reflows text and makes it taller).
- Sticky breaks under `overflow: hidden` ancestors; use `overflow: clip`. Use a specific
  class name for the pinned state (`is-pinned`): a generic `.pin` collided with map pins.
- On phones (no pin) make the effect finish while the block still fills the screen.

### Images must show up the moment a section arrives (user rule)

- After `load`, switch every `img[loading=lazy]` to eager so the rest of the page
  fetches in the background. Reveal observers use a positive bottom rootMargin (`12%`),
  never a negative one, and reveal transitions stay short (opacity and transform about
  450ms, clip-path about 800ms). A 1 to 2 second delay before a photo appears reads as broken.

### Subpages (see `nailhaus/assets/js/pages.js`)

Subpages get the same visual-first treatment as the homepage, through one shared `pages.js`:

| Page | Pattern |
| --- | --- |
| Services index | jump nav, then sticky stacked cards (`[data-stack] > .stack-card`), each card scales down and dims as the next covers it; prices as short tappable rows |
| Service detail | answer paragraph with scroll-scrubbed word opacity (`[data-scrub]`), three count-up figures, a pinned step story (`[data-chair]`, falls back to a plain list on narrow screens, reduced motion and screenshot mode), 3D care icons, a looks reel, FAQ, image tiles to other services |
| About | scrub statement, stats band, founder split with clip reveal, team cards with generated portraits, dark standards band with 3D icons |
| FAQ | sticky topic nav with counts beside the groups |
| Policy | one tile per rule, a big key figure on each ("24 h", "$20"), the promise tile in the accent color |
| Contact | big Call / Text / Email tiles, hours table that highlights today (`[data-day]`) |
| Journal | one large lead story plus a card grid; articles get a reading progress bar |

Grid lessons: give grid children `min-width: 0` and use `minmax(0, 1fr)` or long names overflow on 390px.
Any later rule that sets `grid-template-columns` overrides earlier media queries, so restate the breakpoints after it.
Long emails in big type need their own smaller size and `white-space: nowrap`.

## Realistic 3D in code (three.js)

- Vendor three.js (`assets/vendor/three.module.min.js`, plus `RoomEnvironment.js`,
  `RoundedBoxGeometry.js` changed to import from 'three') and load with an importmap:
  `<script type="importmap">{"imports":{"three":"./assets/vendor/three.module.min.js"}}</script>`
  before the module script. No CDN.
- Realism recipe: `MeshPhysicalMaterial` (transmission + ior + thickness for glass,
  clearcoat for lacquer, metalness 0.95 + low roughness for chrome), environment from
  `PMREMGenerator.fromScene(new RoomEnvironment())`, ACES tone mapping, SRGB output,
  a soft canvas radial-gradient contact shadow, slow auto-rotate plus drag with inertia.
- Liquid seen through transmissive glass washes out: darken its color to about 50%.
- Render only while visible (IntersectionObserver), cap pixel ratio at 2, ResizeObserver,
  fall back to a still image (`.no-webgl`) if WebGL fails.
- Headless QA needs `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- Outdoor house scenes the user liked (reference: house3d-section zip, Roofcraft config3d.js):
  sky drawn as a vertex-colored BackSide sphere through `PMREMGenerator.fromScene(s, 0.03)`
  with `environmentIntensity 0.45`; HemisphereLight sky/grass 0.8; warm sun from the upper
  left, 2048 shadows, bias -0.0004, normalBias 0.02; Fog matched to the stage background;
  a 110 m lawn disc with metre UVs. Canvas textures per material (limestone with offset
  stones and light edges, siding, grooved cladding, wood grain, speckled lawn), each with its
  own roughness/metalness, physical glass with clearcoat. Detail sells it: quoins, water
  table, six-lite windows with sill and lintel, fascia, soffit, gutters, ridge cap and vent,
  plumbing vents, chimney with clay flues, paneled door with handle and emissive lantern,
  porch posts, stepping stones, mailbox, fence, low-poly trees front and back that sway.
  Instance repeated boxes (windows, quoins, fence, stripes). Keep gable overhang at 0.4 m or
  the rake floats in the air. Textured materials have a white base color, so a "fade to
  paper" highlight needs emissive as well as color.

## AI photos must look real (user feedback after SmileLab)

- Every AI photo must pass as a real photograph: anti-AI look. Prompt for a real camera and
  lens (e.g. "shot on Sony A7 IV, 35mm f/2"), natural or practical light with a clear
  direction, visible hard or soft shadows that match that light, real skin texture and
  pores, slight imperfections, film grain, true-to-life color (no orange-teal grade).
- Avoid: plastic skin, glowing rim light, perfect symmetry, mannequin poses, floating
  objects without contact shadows, over-clean surfaces, bokeh everywhere, warped text,
  extra fingers or teeth.
- Check each image at full size before using it. Re-roll any that look generated.
- Zoom into hands at 100%: AI often paints only the tip of a nail seen from the side and
  leaves the base bare. Fix by cropping the hand, editing it (Higgsfield GPT Image or
  Seedream edit) and pasting it back with the original alpha and a feathered edge.
- Copy and photos must match how the trade really works. Roofers order materials from
  manufacturers and suppliers; they do not run a fabrication shop. No "made in our shop"
  stories, no workshop videos, no founder at a metal brake. Show job sites, sample boards
  at the client's home, inspections and crews on roofs instead.
- When a section or image is wrong for the process, check the whole site for the same
  claim (footer, service copy, project notes, alt text, meta description).

## Realistic 3D icons (Higgsfield)

- `nano_banana_3` at 2K, `generate_image_batch` then `jobs_wait`, square 1:1.
- Prompt: "photoreal 3D product render of <object>, studio softbox light, soft contact
  shadow, plain warm off-white seamless background #efede8, centered, no text".
- In CSS put the image on the same background color with `mix-blend-mode: multiply`
  so the edges disappear. Export 640px WebP. Keep raw PNGs in `work/` (not shipped).

## Parallax hero (nano-banana-parallax skill)

- **Default homepage hero.** Nailhaus, Roofline and SmileLab use the nano-banana-parallax
  skill. Always offer it as option one, next to two other concepts (Design direction 7),
  and never switch to another hero without the user choosing it (SmileLab first shipped a
  text-mask hero unasked and the user flagged it). Plan the shot list first, get approval,
  then generate. Creativity goes into the scenes,
  the sections below the hero and the subpage heroes.

- 5 to 6 scenes, 3 planes each, horizontal page-turn wipe with `clip-path`.
- Per-layer offsets via `data-near-off` / `data-mid-off` to keep foregrounds off the copy.
- Copy blocks go in a `.copy-layer { position: fixed; inset: 0; overflow: hidden }`
  or they scroll away and cause horizontal overflow.
- Mobile: a gradient veil `::before` behind the corner header; cover title about 30vw.
- Fix contrast by moving layers or copy first, then a feathered radial veil, never a box.
- Wide screens (artifact viewer at ~1980x830, 21:9 monitors) crop the 16:9 frame top and
  bottom. A cover title near the top of the frame gets cut off (Nailhaus and SmileLab did).
  Anchor the cover scene near the top (`top = max(vh - fh, -0.015 * fh)`), measure the title's
  bottom in JS into `--tb`, and place the cover copy at `max(<design top>, var(--tb) + 3dvh)`.
  Always QA the cover at 1980x830 and 2560x1080 as well as 1440 and 1366.
- SmileLab parallax (5 scenes, 15 layers, 4K, 30 credits, no re-rolls): scene 1 to 2 zooms
  the whole frame into the storefront door and clips scene 2 to the growing door rectangle;
  scene 2's near layer is the door frame, scaled up from the centre so it opens past the camera.
  Fix cutouts that cover a face or copy with per-layer `data-b="tx,ty,scale,ox,oy"` offsets
  instead of paying for a re-roll. Keep the header transparent only while the stage is pinned
  (`rect.bottom > innerHeight - 4`), or hero buttons collide with it as the stage scrolls away.
  Higgsfield `nano_banana_3`: 4K is 2 credits, 2K is 0.75; `background: "transparent"` returns
  RGBA directly; pass the scene's job id as `image_references` so light and scale match.

## Code scroll-story hero (extra hero option, no AI media)
A fourth hero idea the user asked for: tell the service as a short story while the visitor scrolls,
like a product film, but rendered live in three.js. First build: `nailhaus/hero-test/` ("From bare to
glass": bare nail tips, base coat, cherry color, LED cure, glass top coat, hand-painted detail, price).
- Write the beat script first (6 to 8 beats, one headline each) and get approval before building.
- Structure follows the scroll-frames kit: tall section (about 720svh) with a sticky stage, copy steps
  with `data-at`, a rail and progress bar, the next section sliding up over the stage at the end.
- Make every visual a pure function of story progress `v` (0..1), so scrolling up plays it backwards.
  Use `ss(a, b, v)` windows per effect, and camera keyframes `[at, position, lookAt]` with a hold key
  before a close-up ends so the detail stays framed while it happens.
- Paint effects with `onBeforeCompile` on MeshPhysicalMaterial: a custom `aPaint` uv attribute, a
  coat mask swept from cuticle to tip, roughness and clearcoat driven by uniforms. Sliding window
  highlight = rotate `scene.environmentRotation`. A window gobo on the key SpotLight (`light.map`) gives
  real-looking window shadows for free.
- Landscape: push the subject right of the copy with `camera.setViewOffset(w, h, -0.19w, ...)`.
  Portrait (aspect under 4/5): canvas on the top 60%, copy below, camera stepped back at most 1.5x.
  Set fog from the camera distance or wide shots go black.
- Lazy-load three after `load` and `document.fonts.ready` (canvas textures use the brand fonts),
  render only while the section is visible, and show a poster image (rendered from the scene with a
  `?poster=1&v=0` mode) as the LCP. Reduced motion: no pinning, a still of the final scene.
- Keep prices and service names consistent with the site data (the story used Gel Manicure $52).

## Static site build

- One generator `_src/build.mjs` + `_src/content.mjs` writes every page, `sitemap.xml`
  and `robots.txt`. Relative links with a `pre` prefix so the site works from any folder.
- JSON-LD per page type (LocalBusiness subtype, Service/Offer, FAQPage, Article,
  BreadcrumbList, ImageGallery).
- Never put a visually hidden `<legend>` inside a flex fieldset (it caused overflow);
  use `aria-label` on the fieldset.
- "From" prices must skip add-ons like removal.

## QA (run every time, before showing the user)

- Serve: `python3 -m http.server <port>` from the site folder (Roofline 8124, Nailhaus 8125).
- Scripts in `sites/_tools/`:
  - `sections.mjs <url> <outdir> <selectors...>` screenshots sections at 1440x900 and
    390x844, `sel@0.6` means 60% through a pinned section.
  - `overflow.mjs <url> <paths...>` checks horizontal overflow and console errors at
    1440, 1366 and 390.
- Set `scroll-behavior: auto` and use `behavior: 'instant'` when scripting scrolls, or
  screenshots land on the wrong section.
- Hero contrast: the parallax skill's `qa_capture.mjs` with `--cover-allow-busy-bg`.
- Look at every screenshot. Check: header readable on every section, headings not
  touching the header, no awkward heading wraps, nothing clipped, no element on top of
  another, big type fitting at 390 and 2560.

## Publishing the preview artifact

1. Copy the site to a staging folder without `work/` and `_src/`.
2. Rewrite directory links to `index.html` (including `../../#hash` forms) and any links
   built in JS.
3. Publish with `publish_files` (new slug first time; slug + base_version after; call
   `list_files` first and pass removed files in `remove`).

Existing previews: Roofline `https://claude.ai/artifact/Lgk6KMVYhNZRGQHAJDQhGN`,
Nailhaus `https://claude.ai/artifact/JL7cuAwawAAcYnPBdTo9jD`.

### Roofline lessons (visual-first pass)

- Check class names against the existing site.css before adding motion hooks. Roofline already had `.split` as a 2-column grid, so the word-reveal class became `.wsplit`.
- When a homepage keeps a fixed parallax stage, sections after it need `data-tone="dark|light"` so the corner header can switch colors, plus a `.solid` header backing once the first section reaches the top. Otherwise mobile headings slide under the header.
- 3D that explains the product works better than decoration: the roof3d section drops deck, ice shield, felt, metal panels and trim in one by one with scroll, with the matching step highlighted beside it. Show an exploded static view for reduced motion or `?screenshot`.
- Zoom grid: one tile starts covering the viewport and shrinks into its grid slot while the other tiles fade up. Fall back to a flat grid on narrow or reduced-motion screens.
- Service area maps: plot pins from real lat/lon, add 15 mi and 30 mi rings, and flip labels left for pins near the right edge or clustered together.
- Old `nth-child` grid spans from the first build break new grids. Reset them (`grid-column: auto`) when you replace a layout.
- Big stat figures in a 4-column band collide at 1440 if the font uses wide stretch. Keep them near `clamp(2.4rem, 4.6vw, 4.4rem)`.
- **Visual-first sections (SmileLab redesign, Dec 2026).** When a section is a list of text cards, swap it for a visual that carries the same facts: line-art SVG per step that draws in as the step track fills (`pathLength="1"` on every shape, set at build time so it still renders if JS fails), a "what you pay three ways" bar chart instead of a price table, a tap-to-select checklist that drives a gauge, an annotated line chart for "since 2016" history, a segmented control that splits one real bill (insurance / monthly / membership), and dot calendars for "how often" advice. Keep every number realistic and consistent with the estimator data. Check new class names against existing CSS first (`.art` already belonged to the article layout and made the SVGs render at half size). Wide SVG charts scroll sideways inside their card on mobile instead of shrinking to unreadable text.
- **Icons and small illustrations must look real (user feedback, Dec 2026).** Flat line icons are not acceptable. Objects such as a stopwatch, a calendar, an aligner or a tooth are drawn as 3D with three.js: physical materials, soft shadows like real life, environment reflections. When a page needs many unique illustrations (for example 28 step icons across 7 pages), 2D is allowed but it must still look real (shading, light direction, cast shadow), never a plain outline. Rules for three.js pieces:
  - Self-host `three.module.min.js` (no CDN) and keep its MIT license file next to it.
  - Load only when needed: wait for page load plus about 400ms, then an IntersectionObserver (rootMargin about 250px) imports the 3D module when the section is near. Check WebGL first; without it, keep the SVG or photo fallback.
  - Materials come from canvas textures drawn in code (stone, tile, wood, grass, paper, screens). No texture image downloads.
  - Talk to the page with custom events (for example `pf:zone`, `pf:build`, `sl:weeks`) plus a `window` variable so a module that loads late can read the starting state.
  - Render only while the canvas is on screen; fix the frame on window resize.
  - Reduced motion: show the final state, no movement.
  - Use InstancedMesh for repeated details (corner stones, fence posts, paint lines, bristles) to keep draw calls low.
  - Frameless scenes fade their canvas edges into the page with a CSS `mask-image` of two gradients and `mask-composite: intersect`.
  - Screenshot every camera angle and stage to catch errors (objects through the roof, light too dark).
  - Many small icons on one page: one canvas per section that renders every icon in its own scissor viewport, instead of one WebGL context per icon.
- **Roofcraft (Houston roofing, Dec 2026).**
  - Parallax cover title: size it to the viewport in JS (measure the text with a Range, then scale), not with `cqw` of the overscanned frame. With `cqw` the 1.1x frame made the title wider than the screen at 1440.
  - Check what a near layer hides on the cover. The oak branch covered "FT" of ROOFCRAFT until it was moved further right and up.
  - A dynamic `import()` that throws is swallowed by its `.catch`. When a 3D stage stays blank, import the module once in Playwright with `page.evaluate(() => import(url).then(..., e => e.stack))` to see the real error (here a `let` used before its line, a TDZ error).
  - Configurator: keep the panel logic (radios, color chips, readouts) in main.js so it works without WebGL, and have the 3D module listen to the panel's custom event. Without WebGL the fallback photo swaps to the chosen material close-up.
  - A simple 3D house reads better as a clean architectural model (white walls, canvas-textured roof, instanced windows and shrubs) than as an attempt at a photo.
  - Seedance 720p, 8 s, no audio = 56 credits per clip. Re-encode with ffmpeg (`-crf 27 -an -movflags +faststart`) to about 0.7 MB. Make the poster from the clip's first frame so the swap is invisible.
  - `rsync` is not installed here; stage with `tar --exclude`.
