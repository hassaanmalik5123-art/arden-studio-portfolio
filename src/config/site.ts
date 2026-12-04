/**
 * ─────────────────────────────────────────────────────────────
 *  ARDEN STUDIO — SITE CONFIGURATION
 *  This is the only file you need to edit to connect real contact channels.
 *  Empty values are intentional: nothing is invented. Any channel left
 *  empty is hidden or clearly marked as "not configured" in the UI.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  name: 'Arden Studio',
  tagline: 'Design That Inspires. Digital That Delivers.',
  description:
    'Arden Studio is a creative digital agency crafting premium websites, brand identities, social design, digital marketing, lead generation and AI automation for ambitious businesses.',

  contact: {
    /** Public business email, e.g. "hello@ardenstudio.com". Leave empty to hide email buttons. */
    email: 'hassaanmalik243@gmail.com',
    /** WhatsApp number in international format, digits only, e.g. "447700900123". Leave empty to hide WhatsApp buttons. */
    whatsapp: '923125854959',
    /** Booking link for consultations (Calendly, Cal.com, Google Calendar appointment page...). Leave empty to fall back to the inquiry form. */
    bookingUrl: '',
    /** Optional city / region line shown in the footer, e.g. "Lahore · Working worldwide". */
    location: 'Pakistan — Available Worldwide',
  },

  /**
   * Optional form backend. The inquiry form only shows "Send inquiry" as a real
   * submission when this is set. Supported: any endpoint that accepts a JSON POST
   * (Formspree "https://formspree.io/f/xxxx", Web3Forms, Getform, your own API).
   * When empty, the form hands the inquiry to the visitor's email app or WhatsApp
   * instead — it never pretends to have sent anything.
   */
  formEndpoint: '',
  /** Extra fields some providers need (e.g. Web3Forms: { access_key: '...' }). Public keys only. */
  formExtraFields: {} as Record<string, string>,

  /** Social profiles. Empty entries are not rendered. */
  socials: {
    instagram: '',
    linkedin: '',
    behance: '',
    dribbble: '',
  },

  /** Budget bands for the inquiry form. Edit freely (currency, ranges). */
  budgets: ['Under $1,500', '$1,500 – $3,000', '$3,000 – $6,000', '$6,000 – $12,000', '$12,000+', 'Not sure yet'],
};

/** Absolute public URL injected at build time (see vite.config.ts / SITE_URL). */
declare const __SITE_URL__: string;
export const SITE_URL: string =
  (typeof __SITE_URL__ !== 'undefined' && __SITE_URL__) ||
  (typeof window !== 'undefined' ? window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, '') : '');

/** Build an absolute, shareable URL for an internal path like "/work/ondine-salon/". */
export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined' && !__SITE_URL__) {
    return window.location.origin + import.meta.env.BASE_URL.replace(/\/$/, '') + clean;
  }
  return SITE_URL + clean;
}

export const hasEmail = () => site.contact.email.trim().length > 0;
export const hasWhatsApp = () => site.contact.whatsapp.replace(/\D/g, '').length > 6;
export const hasBooking = () => site.contact.bookingUrl.trim().length > 0;
export const hasFormEndpoint = () => site.formEndpoint.trim().length > 0;

export function whatsappLink(message = 'Hi Arden Studio, I would like to talk about a project.') {
  const num = site.contact.whatsapp.replace(/\D/g, '');
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

/** Where "Book a consultation" goes: the booking page if set, otherwise WhatsApp, otherwise null. */
export function consultationLink(): string | null {
  if (hasBooking()) return site.contact.bookingUrl;
  if (hasWhatsApp()) return whatsappLink('Hi Arden Studio, I would like to book a free consultation about my project.');
  return null;
}

export function mailtoLink(subject = 'New project inquiry', body = '') {
  const q = new URLSearchParams({ subject, body }).toString().replace(/\+/g, '%20');
  return `mailto:${site.contact.email}?${q}`;
}
