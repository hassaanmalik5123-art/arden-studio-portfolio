# Arden Studio — Portfolio Website

**Design That Inspires. Digital That Delivers.**

The portfolio site for Arden Studio, a creative digital agency. It includes five fully working **concept projects**, each with its own brand identity, interactive live demo, case study page and permanent shareable URL.

Built with React 18, Vite 6, TypeScript, Tailwind CSS 3, Framer Motion (lazy-loaded) and Lenis smooth scrolling. It's a fully static site that hosts free on GitHub Pages, Netlify, Vercel or Cloudflare Pages.

> This project is completely separate from `locallead-ai`. It doesn't touch its code, database, worker, environment variables or integrations.

---

## What's inside

| Page | URL | Notes |
|---|---|---|
| Home | `/` | Hero, studio, services, featured work, gallery, before/after redesign, process, FAQ, inquiry form |
| Case studies | `/work/<slug>/` | Overview, objectives, strategy, live desktop + mobile previews, brand identity, features, share links |
| Live demos | `/demo/<slug>/` | Fully interactive concept websites (labelled as concepts on every screen) |
| Share kit | `/links/` | Every permanent URL, ready to copy (hidden from search engines) |
| Data | `/projects.json`, `/links.txt`, `/sitemap.xml` | Generated at build time |

**Concept projects** (`slug` → what works in the demo):

1. `ondine-salon`: Luxury hair & beauty salon. Four-step booking (service → stylist → date/time → details), service menu, calendar (.ics) download.
2. `ironwell-gym`: Premium gym. Class timetable with spot reservations (saved on the device), plan finder, monthly/annual pricing, trial sign-up.
3. `halden-estates`: Luxury real estate. Search and filters, sort, linked district map, saved shortlist, mortgage calculator, viewing requests.
4. `lumen-dental`: Modern dental clinic. Live open/closed status, treatment guide, shade preview, appointment booking.
5. `vesper-dining`: Fine dining. Menu with course tabs, dietary filters and search; tasting-menu planner; table reservations; private dining enquiry.

Demo forms validate input and show a confirmation, but they clearly state that **nothing is sent or booked**. Every business, person, price and listing in the demos is fictional, and no client results or statistics are claimed.

---

## 1. Requirements (Intel MacBook Air 2015, macOS Monterey 12)

Use **Node.js 22 LTS**.

- Node 22 officially supports macOS 11+ (Intel), so Monterey 12 is fine.
- Node 24 and newer need macOS 13.5+ and **won't run** on Monterey.
- Every dependency was checked: all are pure JavaScript, except esbuild and Rollup, which ship Intel macOS (`darwin-x64`) builds. Vite is pinned to 6.4 (supports Node 18/20/22).

Install Node 22 with [nvm](https://github.com/nvm-sh/nvm). The project includes an `.nvmrc`:

```bash
nvm install 22
```

```bash
nvm use
```

Or download the **v22 LTS macOS installer (.pkg)** from nodejs.org/en/download (choose v22, not "Current").

Check it:

```bash
node -v
```

It should print `v22.x.x`.

## 2. Run locally

```bash
cd arden-studio-portfolio
```

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. Edits reload instantly.

To preview the production build:

```bash
npm run build
```

```bash
npm run preview
```

Open http://localhost:4173.

## 3. Contact details

Contact details are already configured: email **hassaanmalik243@gmail.com**, WhatsApp **+92 312 5854959**, location **Pakistan — Available Worldwide**, budgets in **USD**, and social links hidden. To change any of them, edit **`src/config/site.ts`**. It's the only file you need to edit:

```ts
contact: {
  email: 'hello@yourdomain.com',      // shows Email buttons
  whatsapp: '923001234567',           // international format, digits only — shows WhatsApp buttons
  bookingUrl: 'https://cal.com/you',  // "Book a consultation" (empty = opens WhatsApp with a booking message)
  location: 'City · Working worldwide',
},
formEndpoint: '',                     // optional, see below
socials: { instagram: '', linkedin: '', behance: '', dribbble: '' },
budgets: [ ... ]                      // budget options in the inquiry form (edit currency/ranges)
```

Empty values are hidden. Nothing is invented.

**How the inquiry form behaves (always honest):**

| Configured | What "Submit" does |
|---|---|
| `formEndpoint` set | Sends JSON to that endpoint and shows "sent" only if the server confirms |
| `email` and `whatsapp` (current setup) | Two buttons: **Send via email** opens the visitor's email app with the inquiry pre-filled; **Send via WhatsApp** opens WhatsApp with it pre-filled. The visitor presses send themselves |
| Only `email` | Opens the visitor's email app with the inquiry pre-filled |
| Only `whatsapp` | Opens WhatsApp with the inquiry pre-filled |
| Nothing | Explains that online submission isn't connected yet and copies the inquiry to the clipboard |

For real form delivery without a server, create a free form at **Formspree** (or Web3Forms, Getform) and paste its endpoint URL into `formEndpoint`. For Web3Forms, also add `formExtraFields: { access_key: 'your-public-key' }`.

## 4. Test

```bash
npm test
```

This runs a type check, a production build and `scripts/verify.mjs`. The verify step confirms that every route has its own HTML with title, description, canonical URL and Open Graph image; that all assets exist; and that the sitemap and share files are correct.

**Optional full browser test.** This clicks through every page and completes every demo flow on desktop and mobile:

```bash
npm i -D playwright
```

```bash
npx playwright install chromium
```

```bash
npm run build
```

```bash
npm run smoke
```

**Manual checklist:**

- Every nav link, project card, "Case study" and "Live demo" button
- The gallery filters and lightbox (arrow keys and Esc work)
- The before/after slider (drag, or Tab to it and use the arrow keys)
- Each demo's booking/reservation flow
- Your phone, using the Network URL that `npm run dev` prints
- macOS *System Preferences → Accessibility → Display → Reduce motion*: animations switch off and everything stays visible

## 5. Upload to GitHub

1. Create an **empty** repository on github.com named `arden-studio-portfolio`. Don't add a README.
2. In the project folder, run these one at a time:

```bash
git init -b main
```

```bash
git add .
```

```bash
git commit -m "Arden Studio portfolio"
```

```bash
git remote add origin https://github.com/YOUR-USERNAME/arden-studio-portfolio.git
```

```bash
git push -u origin main
```

`node_modules` and `dist` are ignored automatically.

## 6. Deploy publicly (free, GitHub Pages)

1. On GitHub, open the repo, then **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. That's it. The included workflow (`.github/workflows/deploy.yml`) builds, verifies and publishes on every push to `main`. Watch progress in the **Actions** tab.
3. Your site is live at:

```
https://YOUR-USERNAME.github.io/arden-studio-portfolio/
```

The workflow sets the base path and absolute URLs (canonical, Open Graph, sitemap) automatically.

**Custom domain (optional).** Add the domain under Settings → Pages, then add two repository **variables** (Settings → Secrets and variables → Actions → Variables): `SITE_URL = https://www.yourdomain.com` and `VITE_BASE = /`. Re-run the workflow.

**Other hosts** (Netlify, Vercel, Cloudflare Pages):

- Build command: `npm run build`
- Output directory: `dist`
- Node version: `22`
- Environment variables: `VITE_BASE=/` and `SITE_URL=https://your-site-url`

Every route is pre-generated as its own HTML file, so no redirect rules are needed.

## 7. Updating portfolio projects

| To change | Edit |
|---|---|
| Name, industry, summary, outreach audience | `src/data/projects.meta.json` (also drives SEO pages, sitemap, `projects.json`) |
| Case study text, objectives, strategy, palette, fonts, theme colours | `src/data/projects.ts` |
| Cover artwork (cards, gallery, social images) | `src/components/covers.tsx` |
| The live demo itself | `src/demos/<name>/<Name>.tsx` |
| Services, process steps, FAQ | `src/data/content.ts` |

**Adding a sixth project:** add an entry to `projects.meta.json` and `projects.ts`, add a cover in `covers.tsx`, create `src/demos/<name>/<Name>.tsx`, and register it in `src/demos/DemoRouter.tsx`. Its case study, URLs, SEO page, sitemap entry and share links are created automatically.

**Keep URLs permanent:** don't change a project's `slug` after you've sent its link to prospects.

**Regenerate social preview images** after changing covers (optional; needs Playwright). Run `npm run dev` in one terminal, then in another:

```bash
node scripts/og-images.mjs
```

## 8. Connecting the public URL to LocalLead AI

Once deployed, these addresses are permanent:

| Use | URL |
|---|---|
| Portfolio (main link) | `https://YOUR-USERNAME.github.io/arden-studio-portfolio/` |
| Salon prospects | `…/work/ondine-salon/` or `…/demo/ondine-salon/` |
| Gym prospects | `…/work/ironwell-gym/` or `…/demo/ironwell-gym/` |
| Real estate prospects | `…/work/halden-estates/` or `…/demo/halden-estates/` |
| Dental prospects | `…/work/lumen-dental/` or `…/demo/lumen-dental/` |
| Restaurant prospects | `…/work/vesper-dining/` or `…/demo/vesper-dining/` |
| Machine-readable list | `…/projects.json` (name, industry, niche, case study URL, demo URL, preview image) |
| Copy-paste helper | `…/links/` (Share kit page with copy buttons and a one-line outreach snippet per project) |

In LocalLead AI, paste the portfolio URL wherever it asks for your website/portfolio link. To include niche-specific links in outreach emails, map each lead's business type to the matching project URL above, or fetch `projects.json` and pick by `niche` (`salon`, `gym`, `real-estate`, `dental`, `restaurant`).

Every link shows a branded preview image and title when shared in email, WhatsApp or LinkedIn. Every demo carries a visible "Concept project" label, so prospects are never misled.

You can add tracking parameters (e.g. `?utm_source=locallead`) to any URL; the site ignores them safely.

## Project structure

```
arden-studio-portfolio/
├─ .github/workflows/deploy.yml   GitHub Pages CI/CD
├─ public/                        favicon, icons, manifest, og/ social images
├─ scripts/
│  ├─ postbuild.mjs               per-route SEO HTML, 404, sitemap, robots, projects.json
│  ├─ verify.mjs                  dependency-free build checks (npm run verify)
│  ├─ smoke.mjs                   optional Playwright end-to-end test
│  └─ og-images.mjs               optional social-image generator
└─ src/
   ├─ config/site.ts              ← your contact details
   ├─ data/                       projects, services, process, FAQ
   ├─ components/                 nav, footer, cursor, magnetic buttons, covers, device frames
   ├─ sections/                   home page sections
   ├─ pages/                      Home, CaseStudy, ShareKit, NotFound
   └─ demos/                      five concept websites + shared booking UI
```

## Performance, accessibility and SEO

- Route-level code splitting: each demo, the case study page and the animation library load only when needed. Fonts are self-hosted and download on first use.
- Respects `prefers-reduced-motion`: smooth scroll, parallax, pinned scrolling and reveals switch off, and all content stays visible.
- The custom cursor and magnetic effects run only on desktop pointers.
- Keyboard accessible: a skip link, visible focus states, ARIA on tabs/accordions/dialogs, a keyboard-operable before/after slider and Esc to close dialogs.
- Unique title, description, canonical URL, Open Graph/Twitter tags and JSON-LD on every route, plus `sitemap.xml`, `robots.txt` and a web manifest.
