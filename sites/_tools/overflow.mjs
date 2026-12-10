// Horizontal overflow + console errors. Usage: node overflow.mjs http://localhost:8125/ '' services/ book/
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = await import('/opt/node-tools/node_modules/playwright/index.mjs'); }
const [base, ...pages] = process.argv.slice(2);
const b = await pw.chromium.launch();
for (const vp of [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  for (const u of pages.length ? pages : ['']) {
    const pg = await b.newPage({ viewport: vp });
    const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto(base + u, { waitUntil: 'networkidle' });
    await pg.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    const over = await pg.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map((e) => `${e.tagName}.${e.className}`));
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(vp.width, u || 'home', 'overflow', sw, sw > 0 ? over : '', errs.length ? errs : '');
    await pg.close();
  }
}
await b.close();
