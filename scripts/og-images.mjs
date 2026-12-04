/**
 * Regenerates social preview images (public/og/*.png) and app icons from the
 * dev-only /__og/ route. Optional — the generated files are already committed.
 *
 *   1. npm run dev            (in one terminal)
 *   2. node scripts/og-images.mjs   (needs Playwright: npx playwright install chromium)
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const base = process.env.DEV_URL || 'http://localhost:5173';
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try {
    // Falls back to a globally installed Playwright (CommonJS resolution honours NODE_PATH).
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch {
    chromium = null;
  }
}
if (!chromium) {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}
const projects = JSON.parse(readFileSync(new URL('../src/data/projects.meta.json', import.meta.url)));
mkdirSync(new URL('../public/og/', import.meta.url), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const slug of ['default', ...projects.map((p) => p.slug)]) {
  await page.goto(`${base}/__og/${slug}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const file = slug === 'default' ? 'og-default' : slug;
  await page.locator('#og').screenshot({ path: `public/og/${file}.png` });
  console.log('✓ og/' + file + '.png');
}
// Icons (transparent corners)
await page.setViewportSize({ width: 512, height: 512 });
await page.goto(`${base}/__og/icon`, { waitUntil: 'networkidle' });
await page.addStyleTag({ content: 'html,body{background:transparent!important}.grain::after{display:none}' });
for (const [name, size] of [['apple-touch-icon.png', 180], ['favicon-32.png', 32], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  const p2 = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: size / 512 });
  await p2.goto(`${base}/__og/icon`, { waitUntil: 'networkidle' });
  await p2.addStyleTag({ content: 'html,body{background:transparent!important}' });
  await p2.locator('#og').screenshot({ path: `public/${name}`, omitBackground: true });
  await p2.close();
  console.log('✓ ' + name);
}
await browser.close();
