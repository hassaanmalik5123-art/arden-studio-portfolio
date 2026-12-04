import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { isEmbedded, useFinePointer, usePrefersReducedMotion } from '../lib/hooks';

/**
 * Premium desktop cursor: a precise dot plus a trailing ring that grows over
 * interactive elements and shows a label for elements with data-cursor="...".
 * Disabled on touch devices and inside embedded previews.
 */
export default function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const location = useLocation();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState<'default' | 'hover' | 'label' | 'hidden'>('default');
  const enabled = fine && !isEmbedded() && !location.pathname.includes('/demo/');

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let raf = 0;
    let visible = false;

    const loop = () => {
      const k = reduced ? 1 : 0.18;
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        if (dot.current) dot.current.style.opacity = '1';
        if (ring.current) ring.current.style.opacity = '1';
      }
      const t = e.target as HTMLElement | null;
      const labelled = t?.closest<HTMLElement>('[data-cursor]');
      if (labelled && labelled.dataset.cursor) {
        setLabel(labelled.dataset.cursor);
        setMode('label');
      } else if (t?.closest('input, textarea, select')) {
        setMode('hidden');
      } else if (t?.closest('a, button, [role="button"], label, summary')) {
        setMode('hover');
      } else {
        setMode('default');
      }
    };
    const onLeave = () => {
      visible = false;
      if (dot.current) dot.current.style.opacity = '0';
      if (ring.current) ring.current.style.opacity = '0';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled, reduced]);

  if (!enabled) return null;

  const ringSize = mode === 'label' ? 92 : mode === 'hover' ? 56 : mode === 'hidden' ? 0 : 34;

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0 transition-opacity duration-300"
      >
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-500 ease-expo ${
            mode === 'label' ? 'border-transparent bg-ember' : 'border border-bone/50 bg-transparent'
          } ${mode === 'hover' ? 'border-ember bg-ember/10' : ''}`}
          style={{ width: ringSize, height: ringSize }}
        >
          <span
            className={`text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-opacity duration-300 ${
              mode === 'label' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {label}
          </span>
        </div>
      </div>
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[101] opacity-0 mix-blend-difference transition-opacity duration-300"
      >
        <div
          className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone transition-transform duration-300 ${
            mode === 'label' || mode === 'hidden' ? 'scale-0' : ''
          }`}
        />
      </div>
    </>
  );
}
