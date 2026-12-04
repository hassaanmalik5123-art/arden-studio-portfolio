import { frame, useMotionValue, type MotionValue } from 'framer-motion';
import Lenis from 'lenis';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { isEmbedded, usePrefersReducedMotion } from './hooks';

type ScrollTo = (target: string | number | HTMLElement, opts?: { immediate?: boolean; offset?: number }) => void;
type ScrollListener = (y: number) => void;

type Ctx = {
  scrollTo: ScrollTo;
  stop: () => void;
  start: () => void;
  /** Subscribe to the current scroll position. Called at most once per frame, never forces layout. */
  subscribe: (fn: ScrollListener) => () => void;
  getScroll: () => number;
};

const listeners = new Set<ScrollListener>();
let currentY = typeof window !== 'undefined' ? window.scrollY : 0;
const emit = (y: number) => {
  // Like native scroll events, only notify when the position actually changed.
  if (y === currentY) return;
  currentY = y;
  listeners.forEach((fn) => fn(y));
};
const subscribe = (fn: ScrollListener) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const SmoothCtx = createContext<Ctx>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  subscribe,
  getScroll: () => currentY,
});

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    currentY = window.scrollY;
    if (reduced || isEmbedded()) {
      // Native scrolling: read the position once per frame, after the browser has scrolled.
      let queued = false;
      const read = () => {
        queued = false;
        emit(window.scrollY);
      };
      const onScroll = () => {
        if (!queued) {
          queued = true;
          frame.read(read);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }
    // Lenis keeps its own rAF loop, which sleeps whenever nothing is scrolling. Scroll-linked
    // effects get the position straight from Lenis instead of reading it back from the DOM.
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on('scroll', (l: Lenis) => emit(l.scroll));
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const scrollTo = useCallback<ScrollTo>(
    (target, opts = {}) => {
      const offset = opts.offset ?? -80;
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target as never, { offset, immediate: opts.immediate, duration: 1.4 });
        return;
      }
      let top = 0;
      if (typeof target === 'number') top = target;
      else {
        const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (!el) return;
        top = el.getBoundingClientRect().top + window.scrollY + offset;
      }
      window.scrollTo({ top, behavior: opts.immediate || reduced ? 'auto' : 'smooth' });
    },
    [reduced],
  );

  const stop = useCallback(() => lenisRef.current?.stop(), []);
  const start = useCallback(() => lenisRef.current?.start(), []);
  const value = useMemo(() => ({ scrollTo, stop, start, subscribe, getScroll: () => currentY }), [scrollTo, stop, start]);

  return <SmoothCtx.Provider value={value}>{children}</SmoothCtx.Provider>;
}

export const useSmooth = () => useContext(SmoothCtx);

/** Document-relative top, ignoring transforms (same measurement Framer Motion's useScroll uses). */
function offsetTop(el: HTMLElement) {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

const edge = (v: string) => (v === 'start' ? 0 : v === 'end' ? 1 : v === 'center' ? 0.5 : parseFloat(v));
const parse = (pair: string) => {
  const [t, c] = pair.trim().split(/\s+/);
  return [edge(t), edge(c ?? t)] as const;
};

/**
 * Drop-in replacement for Framer Motion's `useScroll({ target, offset }).scrollYProgress`
 * (same offset syntax, e.g. ['start start', 'end end'], same clamped 0–1 output).
 * Geometry is measured only when layout changes (ResizeObserver), not on every scroll
 * frame, and the scroll position comes from Lenis — so scrolling never forces layout reads.
 */
export function useScrollProgress(target: RefObject<HTMLElement>, offset: [string, string]): MotionValue<number> {
  const { subscribe: sub, getScroll } = useSmooth();
  const progress = useMotionValue(0);
  const geo = useRef({ a: 0, b: 1 });
  const key = offset.join('|');

  useLayoutEffect(() => {
    const el = target.current;
    if (!el) return;
    const [[t0, c0], [t1, c1]] = key.split('|').map(parse);
    const update = (y: number) => {
      const { a, b } = geo.current;
      const v = b === a ? (y >= b ? 1 : 0) : (y - a) / (b - a);
      progress.set(v < 0 ? 0 : v > 1 ? 1 : v);
    };
    let queued = false;
    const measure = () => {
      queued = false;
      const top = offsetTop(el);
      const h = el.offsetHeight;
      const vh = document.documentElement.clientHeight;
      geo.current = { a: top + t0 * h - c0 * vh, b: top + t1 * h - c1 * vh };
      update(getScroll());
    };
    const schedule = () => {
      if (!queued) {
        queued = true;
        frame.read(measure);
      }
    };
    measure();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    ro.observe(document.body); // anything above the target changing height moves it
    window.addEventListener('resize', schedule);
    const unsub = sub(update);
    return () => {
      unsub();
      ro.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, [target, key, sub, getScroll, progress]);

  return progress;
}
