import type { CSSProperties } from 'react';
import meta from './projects.meta.json';

export type Swatch = { name: string; hex: string };

export type ProjectTheme = {
  /** RGB hex tokens applied to the demo root as CSS variables. */
  bg: string;
  fg: string;
  card: string;
  muted: string;
  line: string;
  accent: string;
  accent2: string;
  onaccent: string;
  display: string;
  body: string;
};

export type Project = (typeof meta)[number] & {
  index: string;
  tagline: string;
  overview: string;
  brief: string;
  objectives: string[];
  strategy: { title: string; text: string }[];
  features: { title: string; text: string }[];
  palette: Swatch[];
  type: { display: string; body: string; note: string };
  deliverables: string[];
  theme: ProjectTheme;
  tags: string[];
};

const details: Record<string, Omit<Project, keyof (typeof meta)[number] | 'index'>> = {
  'ondine-salon': {
    tagline: 'Quiet luxury, booked in four taps.',
    overview:
      'Ondine is a fictional high-end hair and beauty salon. The concept explores how a premium salon can feel as calm online as it does in the chair — while making booking effortless on a phone.',
    brief:
      'Imagined brief: a salon whose clients mostly book by phone and messaging apps wants a website that reflects its premium positioning, explains its services and pricing clearly, and lets new clients book without a call.',
    objectives: [
      'Communicate a premium, unhurried brand from the first screen',
      'Make the full service menu and pricing easy to scan',
      'Let clients choose a service, stylist, date and time on their own',
      'Introduce the team so first-time clients feel familiar before visiting',
    ],
    strategy: [
      { title: 'Editorial calm', text: 'A warm cream canvas, generous whitespace and a high-contrast Cormorant serif borrow from beauty editorials rather than salon templates.' },
      { title: 'Arches as a motif', text: 'Soft arch frames echo the salon’s mirrors and become a recognisable graphic device across sections and social posts.' },
      { title: 'Booking-first navigation', text: 'A persistent “Book” action opens a guided four-step flow, so the main conversion is never more than one tap away.' },
      { title: 'Transparent menu', text: 'Tabbed service categories with durations and starting prices remove the guesswork that often keeps new clients from booking.' },
    ],
    features: [
      { title: 'Guided booking', text: 'Service → stylist → date → time → details, with live summary and duration total.' },
      { title: 'Service menu', text: 'Tabbed categories with durations and starting prices.' },
      { title: 'Stylist profiles', text: 'Specialisms surfaced so clients can pick the right person.' },
      { title: 'Lookbook', text: 'Art-directed gallery of seasonal looks.' },
    ],
    palette: [
      { name: 'Linen', hex: '#F4EEE6' },
      { name: 'Espresso', hex: '#2A211C' },
      { name: 'Terracotta Rose', hex: '#B4664A' },
      { name: 'Nude', hex: '#D9B8A0' },
    ],
    type: { display: 'Cormorant Garamond', body: 'Jost', note: 'A delicate high-contrast serif paired with a geometric sans for clean, legible service details.' },
    deliverables: ['Brand identity concept', 'Responsive website', 'Booking flow UX', 'Social templates direction'],
    theme: { bg: '#F4EEE6', fg: '#2A211C', card: '#FBF7F1', muted: '#8A7A6E', line: '#E3D8CB', accent: '#B4664A', accent2: '#D9B8A0', onaccent: '#FFF8F0', display: '"Cormorant Garamond Variable", Georgia, serif', body: '"Jost Variable", system-ui, sans-serif' },
    tags: ['Web Design', 'Branding', 'Booking UX'],
  },
  'ironwell-gym': {
    tagline: 'Train with intent.',
    overview:
      'Ironwell is a fictional premium performance club. The concept turns the website into a working tool for members — checking the timetable, reserving a class spot and choosing the right membership.',
    brief:
      'Imagined brief: a premium gym wants to stand apart from budget chains, convert visitors into trial members, and stop answering the same timetable questions on social media every day.',
    objectives: [
      'Express a bold, performance-focused brand that feels premium, not budget',
      'Make the weekly class timetable the most useful page on the site',
      'Help visitors choose a membership without a sales call',
      'Capture trial-membership enquiries with minimal friction',
    ],
    strategy: [
      { title: 'Volt on black', text: 'A near-black canvas with a single electric volt accent gives the brand intensity while staying disciplined and premium.' },
      { title: 'Condensed power type', text: 'Anton headlines set huge and tight create the energy of a training floor; Archivo keeps data like schedules crisp.' },
      { title: 'Utility as marketing', text: 'An interactive timetable with spot reservations shows the club’s rhythm better than any slogan could.' },
      { title: 'Decision support', text: 'A three-question plan finder recommends a membership tier, reducing hesitation at the pricing step.' },
    ],
    features: [
      { title: 'Live timetable', text: 'Filter by day and discipline, reserve and cancel spots with capacity tracking.' },
      { title: 'Plan finder', text: 'Three quick questions recommend a membership tier.' },
      { title: 'Pricing toggle', text: 'Monthly and annual billing comparison.' },
      { title: 'Trial sign-up', text: 'Validated join form in a focused modal.' },
    ],
    palette: [
      { name: 'Carbon', hex: '#0D0D0D' },
      { name: 'Chalk', hex: '#F2F2EE' },
      { name: 'Volt', hex: '#D4FF3A' },
      { name: 'Steel', hex: '#9AA0A6' },
    ],
    type: { display: 'Anton', body: 'Archivo', note: 'A condensed display face for impact, with a sturdy grotesk for timetables and small UI text.' },
    deliverables: ['Brand identity concept', 'Responsive website', 'Timetable & reservation UX', 'Membership funnel'],
    theme: { bg: '#0D0D0D', fg: '#F2F2EE', card: '#171717', muted: '#8A8A85', line: '#2A2A2A', accent: '#D4FF3A', accent2: '#9AA0A6', onaccent: '#0D0D0D', display: 'Anton, Impact, sans-serif', body: '"Archivo Variable", system-ui, sans-serif' },
    tags: ['Web Design', 'Product UX', 'Branding'],
  },
  'halden-estates': {
    tagline: 'Homes of rare character.',
    overview:
      'Halden Estates is a fictional luxury real estate agency. The concept balances an exclusive, magazine-like brand with the practical search tools buyers and renters expect.',
    brief:
      'Imagined brief: a boutique agency representing high-value homes needs a website that signals discretion and expertise, while helping buyers shortlist properties and request viewings.',
    objectives: [
      'Position the agency as a discreet, expert advisor for exceptional homes',
      'Help buyers and renters find relevant properties quickly',
      'Encourage shortlisting and qualified viewing requests',
      'Give buyers simple tools to understand affordability',
    ],
    strategy: [
      { title: 'Forest & brass', text: 'Deep forest green and brushed brass on ivory evoke heritage, private libraries and quiet wealth.' },
      { title: 'Architectural drawing', text: 'Line illustrations of each property reinforce the brand’s focus on architecture and character.' },
      { title: 'Search without noise', text: 'Filters, sorting and a district map stay close to results; everything updates instantly with no page reloads.' },
      { title: 'From browse to viewing', text: 'Saved homes and a mortgage estimate lead naturally into a viewing request on every property.' },
    ],
    features: [
      { title: 'Property search', text: 'Buy/rent, type, bedrooms, price range and district filters with sorting.' },
      { title: 'District map', text: 'Stylised map with pins that react to filters and hover states.' },
      { title: 'Saved homes', text: 'Shortlist properties across the session.' },
      { title: 'Mortgage estimate', text: 'Deposit, rate and term calculator on each property.' },
    ],
    palette: [
      { name: 'Ivory', hex: '#F5F2EC' },
      { name: 'Forest', hex: '#1F3B30' },
      { name: 'Brass', hex: '#B08D57' },
      { name: 'Ink Green', hex: '#12201B' },
    ],
    type: { display: 'Playfair Display', body: 'Manrope', note: 'A classic transitional serif for headlines with a precise, modern sans for listings and numbers.' },
    deliverables: ['Brand identity concept', 'Responsive website', 'Search & filter UX', 'Listing templates'],
    theme: { bg: '#F5F2EC', fg: '#12201B', card: '#FFFFFF', muted: '#6F7A73', line: '#DDD8CE', accent: '#1F3B30', accent2: '#B08D57', onaccent: '#F5F2EC', display: '"Playfair Display Variable", Georgia, serif', body: '"Manrope Variable", system-ui, sans-serif' },
    tags: ['Web Design', 'Search UX', 'Branding'],
  },
  'lumen-dental': {
    tagline: 'Gentle, modern dentistry.',
    overview:
      'Lumen Dental Studio is a fictional modern dental clinic. The concept is designed to reduce anxiety: clear language, calm colour, honest information and a simple path to booking.',
    brief:
      'Imagined brief: a growing clinic wants to welcome nervous and first-time patients, explain treatments in plain language, and move appointment requests online.',
    objectives: [
      'Feel calm, clean and trustworthy — not clinical or intimidating',
      'Explain treatments in plain, reassuring language',
      'Make opening hours and availability obvious at a glance',
      'Let patients request an appointment in under a minute',
    ],
    strategy: [
      { title: 'Ocean & mint', text: 'Soft ocean teal and mint on a cool white canvas signal hygiene and calm without the coldness of hospital blue.' },
      { title: 'Rounded, friendly forms', text: 'Generous radii, soft shadows and a single friendly typeface (Plus Jakarta Sans) keep the interface approachable.' },
      { title: 'Honest information', text: 'Treatment cards answer “what happens” and “how long does it take” before patients have to ask.' },
      { title: 'Always-current status', text: 'A live “open now” indicator and next-available slots reduce phone calls and uncertainty.' },
    ],
    features: [
      { title: 'Appointment booking', text: 'Treatment, date and time selection with patient details.' },
      { title: 'Treatment guide', text: 'Expandable cards explaining each treatment step by step.' },
      { title: 'Live opening status', text: 'Open/closed indicator calculated from the visitor’s clock.' },
      { title: 'New patient journey', text: 'What to expect on the first visit, in three steps.' },
    ],
    palette: [
      { name: 'Cloud', hex: '#F7FAFC' },
      { name: 'Deep Navy', hex: '#0F2A3D' },
      { name: 'Ocean', hex: '#2F7F9E' },
      { name: 'Mint', hex: '#9EE3D0' },
    ],
    type: { display: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', note: 'One warm, open sans-serif family across all weights keeps the experience simple and reassuring.' },
    deliverables: ['Brand identity concept', 'Responsive website', 'Booking UX', 'Patient information design'],
    theme: { bg: '#F7FAFC', fg: '#0F2A3D', card: '#FFFFFF', muted: '#5E7487', line: '#DCE6EE', accent: '#2F7F9E', accent2: '#9EE3D0', onaccent: '#FFFFFF', display: '"Plus Jakarta Sans Variable", system-ui, sans-serif', body: '"Plus Jakarta Sans Variable", system-ui, sans-serif' },
    tags: ['Web Design', 'Healthcare UX', 'Branding'],
  },
  'vesper-dining': {
    tagline: 'An evening, composed.',
    overview:
      'Vesper is a fictional fine dining restaurant. The concept captures the atmosphere of candlelit service online and turns the menu and reservations into a pleasure to use.',
    brief:
      'Imagined brief: an upscale restaurant wants its website to sell the experience, present a seasonal menu that guests can filter by dietary needs, and handle table and private dining requests.',
    objectives: [
      'Convey atmosphere, craft and occasion before guests arrive',
      'Present a seasonal menu that is easy to filter by dietary needs',
      'Make table reservations quick, with clear availability',
      'Generate enquiries for private dining and celebrations',
    ],
    strategy: [
      { title: 'Candlelight palette', text: 'Warm near-black, parchment and candle gold, with an oxblood accent, recreate the glow of evening service.' },
      { title: 'Expressive serif', text: 'Fraunces — soft, a little theatrical — sets dish names like a printed menu card.' },
      { title: 'Menu as product', text: 'Course tabs, dietary filters and search turn the menu into a genuinely useful tool.' },
      { title: 'Reservation clarity', text: 'Guests see available times for their party size immediately, with an occasion note for the team.' },
    ],
    features: [
      { title: 'Filterable menu', text: 'Course tabs, vegetarian/vegan/gluten-free filters and search.' },
      { title: 'Table reservations', text: 'Party size, date and time availability with occasion notes.' },
      { title: 'Tasting experience', text: 'Seasonal tasting menu with optional pairing.' },
      { title: 'Private dining', text: 'Enquiry form for events and celebrations.' },
    ],
    palette: [
      { name: 'Night', hex: '#140C0C' },
      { name: 'Parchment', hex: '#F1E6D6' },
      { name: 'Candle Gold', hex: '#C9A35B' },
      { name: 'Oxblood', hex: '#7A1F2B' },
    ],
    type: { display: 'Fraunces', body: 'Manrope', note: 'A soft, theatrical serif for dish names and headlines, balanced by a quiet sans for details.' },
    deliverables: ['Brand identity concept', 'Responsive website', 'Reservation UX', 'Menu system'],
    theme: { bg: '#140C0C', fg: '#F1E6D6', card: '#1E1313', muted: '#A08F7C', line: '#3A2626', accent: '#C9A35B', accent2: '#7A1F2B', onaccent: '#140C0C', display: '"Fraunces Variable", Georgia, serif', body: '"Manrope Variable", system-ui, sans-serif' },
    tags: ['Web Design', 'Hospitality', 'Branding'],
  },
};

export const projects: Project[] = meta.map((m, i) => ({
  ...m,
  ...details[m.slug],
  index: String(i + 1).padStart(2, '0'),
}));

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug);

export const caseStudyPath = (slug: string) => `/work/${slug}/`;
export const demoPath = (slug: string) => `/demo/${slug}/`;

/** Convert "#RRGGBB" to "R G B" for CSS variables used with Tailwind alpha values. */
export function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export function themeVars(t: ProjectTheme): CSSProperties {
  return {
    ['--d-bg' as string]: hexToRgb(t.bg),
    ['--d-fg' as string]: hexToRgb(t.fg),
    ['--d-card' as string]: hexToRgb(t.card),
    ['--d-muted' as string]: hexToRgb(t.muted),
    ['--d-line' as string]: hexToRgb(t.line),
    ['--d-accent' as string]: hexToRgb(t.accent),
    ['--d-accent2' as string]: hexToRgb(t.accent2),
    ['--d-onaccent' as string]: hexToRgb(t.onaccent),
    ['--d-display' as string]: t.display,
    ['--d-body' as string]: t.body,
  };
}
