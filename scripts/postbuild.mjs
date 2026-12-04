/**
 * Post-build step (runs automatically after `vite build`):
 *  - writes a static HTML entry for every route, each with its own <title>,
 *    description, canonical URL, Open Graph + Twitter tags and JSON-LD.
 *    This gives every project a permanent URL that works on GitHub Pages and
 *    shows a proper preview when shared in emails, WhatsApp, LinkedIn, etc.
 *  - writes 404.html (SPA fallback), sitemap.xml, robots.txt,
 *    projects.json and links.txt (handy for LocalLead AI / outreach).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const projects = JSON.parse(readFileSync(join(root, 'src/data/projects.meta.json'), 'utf8'));

// Read VITE_BASE / SITE_URL from .env files too (shell variables win), like Vite does.
for (const f of ['.env', '.env.production', '.env.local', '.env.production.local']) {
  if (!existsSync(join(root, f))) continue;
  for (const line of readFileSync(join(root, f), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(VITE_BASE|SITE_URL)\s*=\s*"?([^"#]*)"?\s*$/);
    if (m && !process.env[`__shell_${m[1]}`] && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim();
  }
}

let base = process.env.VITE_BASE || '/';
if (!base.startsWith('/')) base = '/' + base;
if (!base.endsWith('/')) base += '/';
const siteUrl = (process.env.SITE_URL || `http://localhost:4173${base.replace(/\/$/, '')}`).replace(/\/$/, '');
const abs = (path) => siteUrl + (path.startsWith('/') ? path : '/' + path);

const SITE = 'Arden Studio';
const TAGLINE = 'Design That Inspires. Digital That Delivers.';
const DESCRIPTION =
  'Arden Studio is a creative digital agency crafting premium websites, brand identities, social design, digital marketing, lead generation and AI automation for ambitious businesses.';
const SERVICES = [
  'Website Design & Development',
  'Website Redesign',
  'Branding & Visual Identity',
  'Social Media Design',
  'Digital Marketing',
  'Lead Generation',
  'AI Automation',
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<!-- seo:start -->')) throw new Error('SEO markers missing from dist/index.html');

function render({ path, title, description, image = '/og/og-default.png', noindex = false, jsonld }) {
  const url = abs(path);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(abs(image))}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(abs(image))}" />`,
    jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ');
  return template.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, tags);
}

function write(path, html) {
  const file = path === '/' ? join(dist, 'index.html') : join(dist, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: SITE,
  slogan: TAGLINE,
  description: DESCRIPTION,
  url: abs('/'),
  logo: abs('/icon-512.png'),
  image: abs('/og/og-default.png'),
  areaServed: 'Worldwide',
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })),
  },
};

const routes = [
  { path: '/', title: `${SITE} — ${TAGLINE}`, description: DESCRIPTION, jsonld: orgLd, sitemap: 1.0 },
  ...projects.flatMap((p) => [
    {
      path: `/work/${p.slug}/`,
      title: `${p.fullName} — ${p.industry} concept | ${SITE}`,
      description: `${p.summary} A concept project by ${SITE}.`,
      image: `/og/${p.slug}.png`,
      sitemap: 0.8,
      jsonld: {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: `${p.fullName} — concept website`,
        about: p.industry,
        description: `${p.summary} This is a concept project, not a real client.`,
        url: abs(`/work/${p.slug}/`),
        image: abs(`/og/${p.slug}.png`),
        creator: { '@type': 'Organization', name: SITE, url: abs('/') },
      },
    },
    {
      path: `/demo/${p.slug}/`,
      title: `${p.fullName} — live concept demo | ${SITE}`,
      description: `Interactive concept website for a ${p.industry.toLowerCase()}, designed and built by ${SITE}.`,
      image: `/og/${p.slug}.png`,
      sitemap: 0.6,
    },
  ]),
  { path: '/links/', title: `Share kit — project links | ${SITE}`, description: 'Permanent links to every Arden Studio concept project.', noindex: true },
];

for (const r of routes) write(r.path, render(r));

writeFileSync(
  join(dist, '404.html'),
  render({ path: '/404', title: `Page not found | ${SITE}`, description: 'The page you are looking for does not exist.', noindex: true }),
);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .filter((r) => !r.noindex)
    .map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${today}</lastmod><priority>${r.sitemap.toFixed(1)}</priority></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${base}links/\n\nSitemap: ${abs('/sitemap.xml')}\n`);

const linkData = {
  portfolio: abs('/'),
  shareKit: abs('/links/'),
  generated: today,
  note: 'All projects are concept projects created by Arden Studio — not real clients.',
  projects: projects.map((p) => ({
    slug: p.slug,
    name: p.fullName,
    industry: p.industry,
    niche: p.niche,
    bestFor: p.outreach,
    caseStudy: abs(`/work/${p.slug}/`),
    liveDemo: abs(`/demo/${p.slug}/`),
    previewImage: abs(`/og/${p.slug}.png`),
  })),
};
writeFileSync(join(dist, 'projects.json'), JSON.stringify(linkData, null, 2) + '\n');
writeFileSync(
  join(dist, 'links.txt'),
  [
    `${SITE} — portfolio links (concept projects)`,
    `Portfolio: ${linkData.portfolio}`,
    '',
    ...linkData.projects.flatMap((p) => [`${p.name} — ${p.industry}`, `  Case study: ${p.caseStudy}`, `  Live demo:  ${p.liveDemo}`, '']),
  ].join('\n'),
);
if (!existsSync(join(dist, '.nojekyll'))) writeFileSync(join(dist, '.nojekyll'), '');

console.log(`postbuild: ${routes.length} routes + 404, sitemap, robots, projects.json for ${siteUrl}`);
