/**
 * End-to-end smoke test (optional): `npm run build && npm run smoke`
 * Serves dist/ exactly like GitHub Pages would (sub-path, directory index,
 * 404.html fallback) and drives every page and demo in a real browser.
 * Live site: SMOKE_URL=https://<user>.github.io/arden-studio-portfolio/ npm run smoke
 * Requires Playwright:  npm i -D playwright && npx playwright install chromium
 */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try {
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch {
    console.error('Playwright not installed. Run: npm i -D playwright && npx playwright install chromium');
    process.exit(1);
  }
}

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const base = (html.match(/src="([^"]*?)assets\//) || [, '/'])[1];
const projects = JSON.parse(readFileSync(join(root, 'src/data/projects.meta.json'), 'utf8'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' };

const server = createServer((req, res) => {
  let path = decodeURIComponent(req.url.split('?')[0]);
  if (!path.startsWith(base)) return res.writeHead(404).end();
  let file = join(dist, path.slice(base.length));
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) return res.writeHead(301, { Location: path + '/' }).end();
    file = join(file, 'index.html');
  }
  if (!existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    return res.end(readFileSync(join(dist, '404.html')));
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(0);
// SMOKE_URL=https://user.github.io/arden-studio-portfolio/ runs the same checks against a deployed site.
const live = process.env.SMOKE_URL ? process.env.SMOKE_URL.replace(/\/?$/, '/') : '';
const origin = live ? new URL(live).origin : `http://localhost:${server.address().port}`;
const url = (p) => (live || origin + base) + p.replace(/^\//, '');

let fails = 0;
const step = async (name, fn) => {
  try {
    await fn();
    console.log('  ✓ ' + name);
  } catch (e) {
    fails++;
    console.log('  ✗ ' + name + '\n      ' + String(e.message).split('\n')[0]);
  }
};
const expect = (c, m) => {
  if (!c) throw new Error(m);
};

const browser = await chromium.launch();
const errors = [];
async function newPage(viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => errors.push(`${page.url()} — ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/favicon|status of 404/.test(m.text()) && errors.push(`${page.url()} — ${m.text()}`));
  return page;
}
const waitCount = async (loc, n, ms = 3000) => {
  const end = Date.now() + ms;
  let c = -1;
  while (Date.now() < end) {
    c = await loc.count();
    if (c === n) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`expected ${n} items, found ${c}`);
};
const noOverflow = async (page) => {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(o <= 1, `horizontal overflow of ${o}px`);
};

console.log(`Serving ${live || base + ' at ' + origin}\n\nAgency site (desktop)`);
const page = await newPage();
await step('home loads with title and hero', async () => {
  await page.goto(url('/'), { waitUntil: 'networkidle' });
  expect((await page.title()).includes('Arden Studio'), 'title');
  await page.getByRole('heading', { level: 1 }).waitFor();
});
await step('all sections present', async () => {
  for (const id of ['about', 'services', 'work', 'gallery', 'redesign', 'process', 'faq', 'contact']) expect(await page.locator(`#${id}`).count(), `#${id} missing`);
});
await step('nav link scrolls to Services', async () => {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Services' }).click();
  await page.waitForTimeout(1800);
  const top = await page.locator('#services').evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top) < 200, `services top at ${top}`);
});
await step('services accordion toggles', async () => {
  const btn = page.locator('#services button[aria-controls="svc-ai"]');
  await btn.click();
  expect((await btn.getAttribute('aria-expanded')) === 'true', 'not expanded');
});
await step('gallery filter + lightbox + keyboard nav', async () => {
  await page.locator('#gallery').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /^Mobile/ }).click();
  await waitCount(page.locator('#gallery ul > li'), projects.length);
  await page.locator('#gallery ul > li button').first().click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('ArrowRight');
  expect((await page.getByRole('dialog').textContent()).includes('2 / '), 'arrow nav');
  await page.keyboard.press('Escape');
  expect((await page.getByRole('dialog').count()) === 0, 'lightbox did not close');
});
await step('before/after slider responds to keyboard', async () => {
  const r = page.locator('#ba-range');
  await r.focus();
  await page.keyboard.press('Home');
  expect((await r.inputValue()) === '0', 'range not at 0');
});
await step('FAQ expands', async () => {
  const q = page.locator('#faq button').nth(2);
  await q.click();
  expect((await q.getAttribute('aria-expanded')) === 'true', 'faq');
});
await step('contact form validates and never fakes a submission', async () => {
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.locator('#contact button[type="submit"]').click();
  await page.getByText('Please tell us your name.').waitFor();
  await page.fill('#f-name', 'Test Person');
  await page.fill('#f-email', 'test@example.com');
  await page.fill('#f-message', 'We need a new website for our bakery.');
  await page.locator('#contact').getByRole('button', { name: 'Website Redesign' }).click();
  await page.locator('#contact').getByRole('button', { name: /^\$3,000/ }).click();
  await page.locator('#contact button[type="submit"]').click();
  await page.waitForTimeout(400);
  const txt = await page.locator('#contact').textContent();
  expect(!txt.includes('has been sent'), 'claimed sent without backend');
  expect(/not connected|email app|WhatsApp should/.test(txt), 'no honest status message');
  expect(txt.includes('hassaanmalik243@gmail.com'), 'email handoff should name the address');
});
await step('form "Send via WhatsApp" opens wa.me with the inquiry', async () => {
  await page.evaluate(() => {
    window.__opened = [];
    window.open = (u) => (window.__opened.push(String(u)), null);
  });
  await page.getByTestId('send-whatsapp').click();
  const opened = await page.evaluate(() => window.__opened);
  expect(opened.length === 1 && opened[0].startsWith('https://wa.me/923125854959?text='), `whatsapp open: ${opened}`);
  expect(decodeURIComponent(opened[0]).includes('Test Person'), 'inquiry not in WhatsApp message');
});
await step('contact buttons point to the configured channels', async () => {
  const hrefs = await page.locator('#contact a, footer a').evaluateAll((as) => as.map((a) => [a.textContent.trim(), a.getAttribute('href')]));
  const book = hrefs.find(([t]) => t === 'Book a consultation');
  expect(book && book[1].startsWith('https://wa.me/923125854959?text='), `booking link: ${book}`);
  expect(decodeURIComponent(book[1]).includes('book a free consultation'), 'booking message');
  expect(hrefs.some(([, h]) => h?.startsWith('mailto:hassaanmalik243@gmail.com')), 'no mailto link');
  expect(hrefs.some(([, h]) => h === 'https://wa.me/923125854959?text=' + encodeURIComponent('Hi Arden Studio, I would like to talk about a project.')), 'no WhatsApp chat link');
  const ft = await page.locator('footer').textContent();
  expect(ft.includes('Pakistan — Available Worldwide'), 'location missing in footer');
  expect(!/instagram|linkedin|behance|dribbble/i.test(ft), 'social links should stay hidden');
});
await step('project card opens case study', async () => {
  await page.goto(url('/'), { waitUntil: 'networkidle' });
  await page.locator('#work a', { hasText: 'Case study' }).first().click();
  await page.waitForURL(/work\/ondine-salon/);
  await page.getByRole('heading', { level: 1 }).waitFor();
});

console.log('\nCase studies');
for (const p of projects) {
  await step(`${p.slug}: page, live previews, share links`, async () => {
    await page.goto(url(`/work/${p.slug}/`), { waitUntil: 'networkidle' });
    expect((await page.title()).includes(p.fullName), 'title');
    for (const h of ['Overview', 'Business objectives', 'Design strategy', 'Brand identity', 'Key features']) {
      expect(await page.getByText(h, { exact: true }).count(), `section ${h}`);
    }
    await page.locator('#previews').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect((await page.locator('#previews iframe').count()) === 2, 'desktop + mobile iframes');
    expect((await page.getByText(`/work/${p.slug}/`).count()) > 0, 'share link');
  });
}

console.log('\nLive demos');
const demo = await newPage();
const open = async (slug) => demo.goto(url(`/demo/${slug}/`), { waitUntil: 'networkidle' });
await step('ondine: full booking flow', async () => {
  await open('ondine-salon');
  expect((await demo.getByText('Concept project').count()) > 0, 'concept label');
  await demo.getByRole('button', { name: 'Book now' }).click();
  await demo.getByRole('dialog').getByText('Signature Cut & Finish').click();
  await demo.getByRole('button', { name: 'Continue' }).click();
  await demo.getByRole('radio', { name: /Margaux/ }).click();
  await demo.getByRole('button', { name: 'Continue' }).click();
  await demo.locator('[role="radiogroup"][aria-label="Choose a date"] button:not([disabled])').nth(2).click();
  await demo.locator('[role="radiogroup"][aria-label="Choose a time"] button:not([disabled])').first().click();
  await demo.getByRole('button', { name: 'Continue' }).click();
  await demo.fill('#on-name', 'Ana Lee');
  await demo.fill('#on-phone', '+1 555 0100 200');
  await demo.fill('#on-email', 'ana@example.com');
  await demo.getByRole('button', { name: 'Confirm booking' }).click();
  await demo.getByText('See you soon, Ana.').waitFor();
  expect(await demo.getByText('nothing was booked').count(), 'demo notice');
});
await step('ironwell: reserve class, plan finder, join', async () => {
  await open('ironwell-gym');
  await demo.getByRole('tab', { name: /^Mon/ }).click();
  const reserve = demo.locator('#timetable button', { hasText: 'Reserve' }).first();
  await reserve.click();
  await demo.getByText('Reserved ✓').first().waitFor();
  for (const a of ['Build strength', '3–4× a week', 'Classes are enough']) await demo.getByRole('button', { name: a }).click();
  await demo.getByText('We recommend').waitFor();
  await demo.getByRole('button', { name: /Start with/ }).click();
  await demo.fill('#iw-name', 'Sam Doe');
  await demo.fill('#iw-email', 'sam@example.com');
  await demo.fill('#iw-phone', '5550100200');
  await demo.fill('#iw-start', new Date(Date.now() + 864e5 * 3).toISOString().slice(0, 10));
  await demo.getByRole('button', { name: 'Claim free trial' }).click();
  await demo.getByText('You’re in.').waitFor();
});
await step('halden: filter, map, save, mortgage, viewing', async () => {
  await open('halden-estates');
  await demo.getByRole('tab', { name: 'rent' }).click();
  await demo.getByText(/residences? to rent/).waitFor();
  await demo.getByRole('tab', { name: 'buy' }).click();
  await demo.locator('#search select').first().selectOption('Villa');
  await waitCount(demo.locator('#search ul > li'), 1);
  await demo.locator('#search select').first().selectOption('Any type');
  await demo.getByRole('button', { name: /^Save / }).first().click();
  expect((await demo.getByRole('button', { name: /Shortlist \(1\)/ }).count()) === 1, 'shortlist count');
  await demo.getByRole('button', { name: /^View / }).first().click();
  await demo.getByText('Mortgage estimate').waitFor();
  await demo.fill('#hd-name', 'Jo Park');
  await demo.fill('#hd-email', 'jo@example.com');
  await demo.fill('#hd-phone', '5550100200');
  await demo.fill('#hd-date', new Date(Date.now() + 864e5 * 5).toISOString().slice(0, 10));
  await demo.getByRole('button', { name: 'Request viewing' }).click();
  await demo.getByText('Viewing requested').waitFor();
});
await step('lumen: live status + booking', async () => {
  await open('lumen-dental');
  expect((await demo.getByText(/Open now|Closed · opens/).count()) > 0, 'open status');
  await demo.getByRole('button', { name: 'Book online' }).click();
  await demo.getByRole('radio', { name: /Check-up & clean/ }).click();
  await demo.getByRole('button', { name: 'Continue' }).click();
  await demo.locator('[aria-label="Choose a date"] button:not([disabled])').nth(1).click();
  await demo.locator('[aria-label="Choose a time"] button:not([disabled])').first().click();
  await demo.getByRole('button', { name: 'Continue' }).click();
  await demo.fill('#lu-name', 'Kim Wu');
  await demo.fill('#lu-phone', '5550100200');
  await demo.fill('#lu-email', 'kim@example.com');
  await demo.getByRole('button', { name: 'Confirm' }).click();
  await demo.getByText('You’re booked in, Kim.').waitFor();
});
await step('vesper: menu filters + reservation', async () => {
  await open('vesper-dining');
  await demo.getByRole('tab', { name: 'Mains' }).click();
  await demo.getByRole('button', { name: 'Vegan' }).click();
  await waitCount(demo.locator('#menu ul > li'), 1);
  await demo.fill('#menu input[type="search"]', 'chocolate');
  await waitCount(demo.locator('#menu ul > li'), 1);
  await demo.locator('header').getByRole('button', { name: 'Reserve' }).click();
  await demo.getByRole('radiogroup', { name: 'Party size' }).getByRole('radio', { name: '4', exact: true }).click();
  await demo.locator('[aria-label="Choose a date"] button:not([disabled])').nth(1).click();
  await demo.locator('[aria-label="Choose a time"] button:not([disabled])').first().click();
  await demo.getByRole('button', { name: 'Continue' }).click();
  await demo.fill('#ve-name', 'Lee Ray');
  await demo.fill('#ve-email', 'lee@example.com');
  await demo.fill('#ve-phone', '5550100200');
  await demo.getByRole('button', { name: 'Confirm reservation' }).click();
  await demo.getByText('Until then.').waitFor();
});

console.log('\nRouting & mobile');
await step('unknown URL shows 404 page', async () => {
  await page.goto(url('/this-does-not-exist/'), { waitUntil: 'networkidle' });
  await page.getByText('Lost the').waitFor();
});
await step('share kit lists every permanent URL', async () => {
  await page.goto(url('/links/'), { waitUntil: 'networkidle' });
  for (const p of projects) expect(await page.getByText(`/demo/${p.slug}/`).count(), p.slug);
});
const mobile = await newPage({ width: 375, height: 812 });
for (const p of ['/', ...projects.map((x) => `/work/${x.slug}/`), ...projects.map((x) => `/demo/${x.slug}/`)]) {
  await step(`no horizontal overflow at 375px: ${p}`, async () => {
    await mobile.goto(url(p), { waitUntil: 'networkidle' });
    await mobile.waitForTimeout(300);
    await noOverflow(mobile);
  });
}
await step('mobile menu opens and navigates', async () => {
  await mobile.goto(url('/'), { waitUntil: 'networkidle' });
  await mobile.getByRole('button', { name: 'Open menu' }).click();
  await mobile.locator('#mobile-menu').getByRole('link', { name: /FAQ/ }).click();
  await mobile.waitForTimeout(1600);
  const top = await mobile.locator('#faq').evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top) < 200, `faq top ${top}`);
});

await step('no JavaScript errors anywhere', async () => expect(errors.length === 0, errors.slice(0, 3).join(' | ')));

await browser.close();
server.close();
console.log(fails ? `\n${fails} check(s) failed.` : '\nAll smoke tests passed.');
process.exit(fails ? 1 : 0);
