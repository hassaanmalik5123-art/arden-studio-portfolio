/**
 * Dependency-free build verification: `npm run verify` (after `npm run build`).
 * Checks every route has its own HTML with correct SEO tags, every referenced
 * asset exists, and the sitemap / share files are present and consistent.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const projects = JSON.parse(readFileSync(join(root, 'src/data/projects.meta.json'), 'utf8'));
let failures = 0;
const ok = (cond, msg) => {
  if (cond) console.log('  ✓ ' + msg);
  else {
    failures++;
    console.log('  ✗ ' + msg);
  }
};

if (!existsSync(dist)) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

const base = (() => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const m = html.match(/<script type="module"[^>]*src="([^"]*?)assets\//);
  return m ? m[1] : '/';
})();
console.log(`Base path: ${base}\n`);

const routes = ['/', ...projects.flatMap((p) => [`/work/${p.slug}/`, `/demo/${p.slug}/`]), '/links/'];
console.log('Routes');
for (const r of routes) {
  const file = r === '/' ? join(dist, 'index.html') : join(dist, r, 'index.html');
  const exists = existsSync(file);
  ok(exists, `${r} → ${exists ? 'html' : 'MISSING'}`);
  if (!exists) continue;
  const html = readFileSync(file, 'utf8');
  ok(/<title>[^<]{10,}<\/title>/.test(html), `${r} has a title`);
  ok(/<meta name="description" content="[^"]{40,}"/.test(html), `${r} has a meta description`);
  ok(/<meta property="og:image" content="[^"]+\.png"/.test(html), `${r} has an og:image`);
  ok(/<link rel="canonical" href="[^"]+"/.test(html), `${r} has a canonical URL`);
  const slug = r.split('/')[2];
  if (slug) ok(html.includes(projects.find((p) => p.slug === slug).fullName.replace(/&/g, '&amp;')), `${r} title mentions the project`);
}

console.log('\nAssets referenced by index.html');
const index = readFileSync(join(dist, 'index.html'), 'utf8');
const refs = [...index.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => u.startsWith(base) && !u.startsWith('http'));
for (const ref of refs) {
  const rel = ref.slice(base.length);
  ok(existsSync(join(dist, rel)), ref);
}

console.log('\nSEO & share files');
for (const f of ['404.html', 'sitemap.xml', 'robots.txt', 'projects.json', 'links.txt', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'og/og-default.png', ...projects.map((p) => `og/${p.slug}.png`)]) {
  ok(existsSync(join(dist, f)), f);
}
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
ok((sitemap.match(/<loc>/g) || []).length === 1 + projects.length * 2, 'sitemap lists home + every case study + every demo');
ok(!sitemap.includes('/links/'), 'sitemap excludes the share kit');
const pj = JSON.parse(readFileSync(join(dist, 'projects.json'), 'utf8'));
ok(pj.projects.length === projects.length, 'projects.json lists every project');

console.log('\nBundle size');
const assets = readdirSync(join(dist, 'assets'));
const js = assets.filter((a) => a.endsWith('.js')).reduce((s, a) => s + statSync(join(dist, 'assets', a)).size, 0);
console.log(`  JS total (all lazy chunks, uncompressed): ${(js / 1024).toFixed(0)} KB`);

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
