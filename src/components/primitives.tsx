import {
  Children,
  createElement,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { useFinePointer, useInView, usePrefersReducedMotion } from '../lib/hooks';

/* ───────────────── Reveal ───────────────── */
export function Reveal({
  children,
  as = 'div',
  delay = 0,
  className = '',
  style,
  ...rest
}: { children: ReactNode; as?: string; delay?: number; className?: string; style?: CSSProperties } & Record<string, unknown>) {
  const [ref, inView] = useInView<HTMLElement>();
  return createElement(
    as,
    { ref, className: `reveal ${inView ? 'is-in' : ''} ${className}`, style: { ...style, ['--d' as string]: delay }, ...rest },
    children,
  );
}

/* ───────────────── SplitText (word-by-word mask reveal) ───────────────── */
export function SplitText({
  text,
  as = 'span',
  className = '',
  delay = 0,
  italicWords = [],
  accentWords = [],
}: {
  text: string;
  as?: string;
  className?: string;
  delay?: number;
  italicWords?: string[];
  accentWords?: string[];
}) {
  const [ref, inView] = useInView<HTMLElement>();
  const words = text.split(' ');
  return createElement(
    as,
    { ref, className: `${inView ? 'is-in' : ''} ${className}`, style: { ['--d' as string]: delay }, 'aria-label': text },
    words.map((w, i) => {
      const clean = w.replace(/[.,!?—]/g, '');
      const italic = italicWords.includes(clean);
      const accent = accentWords.includes(clean);
      return (
        <span className="split-line" key={i} aria-hidden="true">
          <span
            className={`split-word ${italic ? 'font-serif font-normal italic tracking-[-0.02em]' : ''} ${accent ? 'text-ember' : ''}`}
            style={{ ['--i' as string]: i }}
          >
            {w}
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      );
    }),
  );
}

/* ───────────────── Magnetic ───────────────── */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const inner = el.firstElementChild as HTMLElement | null;
    let raf = 0;
    let px = 0;
    let py = 0;
    // One measurement + one style write per frame, however many pointer events arrive.
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const x = (px - (r.left + r.width / 2)) * strength;
      const y = (py - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (inner) inner.style.transform = `translate3d(${x * 0.35}px, ${y * 0.35}px, 0)`;
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    // GPU layer only while the button is moving, not for every button on the page all the time.
    const enter = () => {
      el.style.willChange = 'transform';
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      el.style.transform = '';
      if (inner) inner.style.transform = '';
    };
    const settled = (e: TransitionEvent) => {
      if (e.target === el && e.propertyName === 'transform' && !el.style.transform) el.style.willChange = '';
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('transitionend', settled);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('transitionend', settled);
      cancelAnimationFrame(raf);
    };
  }, [enabled, strength]);

  return (
    <span
      ref={ref}
      className={`inline-block transition-transform duration-700 ease-expo ${className}`}
    >
      {Children.only(children)}
    </span>
  );
}

/* ───────────────── Button (magnetic pill) ───────────────── */
type BtnVariant = 'primary' | 'ghost' | 'light';
const btnBase =
  'group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-4 text-[15px] font-medium tracking-tight transition-colors duration-500 ease-expo disabled:opacity-50 disabled:pointer-events-none';
const btnVariants: Record<BtnVariant, string> = {
  primary: 'bg-ember text-ink hover:text-ink',
  ghost: 'border border-bone/25 text-bone hover:text-ink hover:border-bone',
  light: 'bg-bone text-ink hover:text-bone',
};
const fillVariants: Record<BtnVariant, string> = {
  primary: 'bg-bone',
  ghost: 'bg-bone',
  light: 'bg-ink',
};

function BtnInner({ children, variant, icon }: { children: ReactNode; variant: BtnVariant; icon?: ReactNode }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-0 translate-y-[101%] rounded-[inherit] transition-transform duration-700 ease-expo group-hover:translate-y-0 ${fillVariants[variant]}`}
      />
      <span className="relative z-10">{children}</span>
      {icon !== null && (
        <span className="relative z-10 transition-transform duration-500 ease-expo group-hover:translate-x-1">
          {icon ?? <ArrowIcon />}
        </span>
      )}
    </>
  );
}

type CommonBtn = { variant?: BtnVariant; icon?: ReactNode; className?: string; magnetic?: boolean; cursor?: string };

export function Button({
  to,
  href,
  variant = 'primary',
  icon,
  className = '',
  magnetic = true,
  cursor,
  children,
  ...rest
}: CommonBtn & { to?: string; href?: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement> &
  AnchorHTMLAttributes<HTMLAnchorElement>) {
  const cls = `${btnBase} ${btnVariants[variant]} ${className}`;
  const inner = <BtnInner variant={variant} icon={icon}>{children}</BtnInner>;
  let el: ReactNode;
  if (to) {
    el = (
      <Link to={to} className={cls} data-cursor={cursor} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </Link>
    );
  } else if (href) {
    const external = /^https?:/.test(href);
    el = (
      <a
        href={href}
        className={cls}
        data-cursor={cursor}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {inner}
      </a>
    );
  } else {
    el = (
      <button className={cls} data-cursor={cursor} type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
        {inner}
      </button>
    );
  }
  return magnetic ? <Magnetic>{el as JSX.Element}</Magnetic> : <>{el}</>;
}

/* ───────────────── Icons ───────────────── */
export const ArrowIcon = ({ className = 'h-4 w-4', diag = false }: { className?: string; diag?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" style={diag ? { transform: 'rotate(-45deg)' } : undefined}>
    <path d="M4 12h15m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const PlusIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
export const WhatsAppIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.93 9.93 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.08.8.82-3-.2-.31a8.2 8.2 0 1 1 6.96 3.84Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.17.25-.64.8-.78.97-.14.16-.29.18-.53.06-.25-.12-1.04-.39-1.99-1.23-.73-.66-1.23-1.47-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31c-.23.25-.86.84-.86 2.05 0 1.2.88 2.37 1 2.53.12.17 1.73 2.64 4.2 3.7.58.25 1.04.4 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.1-.23-.17-.47-.29Z" />
  </svg>
);
export const MailIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ───────────────── Marquee ───────────────── */
/** Pauses an element's CSS animation while it is off-screen (nobody can see it, so nothing changes visually). */
export function usePauseOffscreen<T extends HTMLElement | SVGElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => {
      el.style.animationPlayState = e.isIntersecting ? '' : 'paused';
    }, { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Marquee({ items, className = '' }: { items: ReactNode[]; className?: string }) {
  const track = usePauseOffscreen<HTMLDivElement>();
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <span key={i} className="flex items-center">
          {it}
          <span aria-hidden="true" className="mx-8 inline-block h-2 w-2 rotate-45 bg-ember md:mx-12" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`relative flex overflow-hidden ${className}`} aria-hidden="true">
      <div ref={track} className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ───────────────── Section label ───────────────── */
export function Eyebrow({ children, index, light = false }: { children: ReactNode; index?: string; light?: boolean }) {
  return (
    <div className={`flex h-fit items-center gap-3 self-start text-[12px] uppercase tracking-[0.22em] ${light ? 'text-ink/60' : 'text-mute'}`}>
      {index && <span className={light ? 'text-ember-deep' : 'text-ember'}>{index}</span>}
      <span className={`h-px w-8 ${light ? 'bg-ink/25' : 'bg-bone/25'}`} />
      <span>{children}</span>
    </div>
  );
}

/* ───────────────── Concept badge ───────────────── */
export function ConceptBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-current px-3 py-1 text-[11px] uppercase tracking-[0.18em] ${className}`}
      title="Concept project created by Arden Studio — not a real client"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      Concept project
    </span>
  );
}

/* ───────────────── Clock (live local time) ───────────────── */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
