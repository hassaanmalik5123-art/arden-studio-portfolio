/**
 * Route code loaders, shared by the lazy routes and the prefetcher so both resolve to the
 * same chunks. Prefetching only downloads/evaluates code early; nothing renders differently.
 */
export const loadCaseStudy = () => import('../pages/CaseStudy');
export const loadDemoRouter = () => import('../demos/DemoRouter');

export const demoLoaders = {
  'ondine-salon': () => import('../demos/ondine/Ondine'),
  'ironwell-gym': () => import('../demos/ironwell/Ironwell'),
  'halden-estates': () => import('../demos/halden/Halden'),
  'lumen-dental': () => import('../demos/lumen/Lumen'),
  'vesper-dining': () => import('../demos/vesper/Vesper'),
} as const;

const started = new Set<string>();
const once = (key: string, fn: () => Promise<unknown>) => {
  if (started.has(key)) return;
  started.add(key);
  fn().catch(() => started.delete(key)); // retry later if offline
};

const slow = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType || ''));
};

/**
 * After the page has settled, fetch the case-study and demo shells in idle time, and fetch a
 * specific demo as soon as the visitor points at (or touches) a link to it.
 * Skipped on Data Saver / 2G connections.
 */
export function startPrefetching(): () => void {
  if (slow()) return () => {};
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  const idle = (cb: () => void) => (w.requestIdleCallback ? w.requestIdleCallback(cb, { timeout: 5000 }) : window.setTimeout(cb, 200));
  const timer = window.setTimeout(
    () =>
      idle(() => {
        once('case', loadCaseStudy);
        once('demo', loadDemoRouter);
      }),
    3500,
  );
  const intent = (e: Event) => {
    const a = (e.target as Element | null)?.closest?.('a[href*="/demo/"], a[href*="/work/"]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.includes('/work/')) return once('case', loadCaseStudy);
    const slug = href.split('/demo/')[1]?.split('/')[0] as keyof typeof demoLoaders | undefined;
    once('demo', loadDemoRouter);
    if (slug && demoLoaders[slug]) once(`demo:${slug}`, demoLoaders[slug]);
  };
  document.addEventListener('pointerover', intent, { passive: true });
  document.addEventListener('focusin', intent);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener('pointerover', intent);
    document.removeEventListener('focusin', intent);
  };
}
