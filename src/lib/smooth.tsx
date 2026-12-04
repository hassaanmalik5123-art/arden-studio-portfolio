import Lenis from 'lenis';
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import { isEmbedded, usePrefersReducedMotion } from './hooks';

type ScrollTo = (target: string | number | HTMLElement, opts?: { immediate?: boolean; offset?: number }) => void;

const SmoothCtx = createContext<{ scrollTo: ScrollTo; stop: () => void; start: () => void }>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced || isEmbedded()) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const scrollTo = useCallback<ScrollTo>((target, opts = {}) => {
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
  }, [reduced]);

  const stop = useCallback(() => lenisRef.current?.stop(), []);
  const start = useCallback(() => lenisRef.current?.start(), []);

  return <SmoothCtx.Provider value={{ scrollTo, stop, start }}>{children}</SmoothCtx.Provider>;
}

export const useSmooth = () => useContext(SmoothCtx);
