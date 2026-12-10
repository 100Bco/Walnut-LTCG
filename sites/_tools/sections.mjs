// Screenshot sections at desktop and mobile. Usage:
// node sections.mjs http://localhost:8125/ ./out '#color-studio' '.h-scroll@0.6' '.why3d'
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = await import('/opt/node-tools/node_modules/playwright/index.mjs'); }
import fs from 'node:fs';
const [url, out, ...secs] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [tag, vp] of [['d', { width: 1440, height: 900 }], ['m', { width: 390, height: 844 }]]) {
  const pg = await b.newPage({ viewport: vp });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(url, { waitUntil: 'networkidle' });
  for (const s of secs) {
    const [sel, f] = s.split('@');
    await pg.evaluate(([sel, f]) => {
      document.documentElement.style.scrollBehavior = 'auto';
      const el = document.querySelector(sel); if (!el) return;
      const top = el.getBoundingClientRect().top + scrollY;
      const extra = f ? (el.offsetHeight - innerHeight) * parseFloat(f) : 0;
      window.scrollTo({ top: top + extra, behavior: 'instant' });
    }, [sel, f]);
    await pg.waitForTimeout(1600);
    await pg.screenshot({ path: `${out}/${tag}_${s.replace(/[^a-z0-9]/gi, '')}.png` });
  }
  console.log(tag, errs.length ? errs : 'no console errors');
  await pg.close();
}
await b.close();
