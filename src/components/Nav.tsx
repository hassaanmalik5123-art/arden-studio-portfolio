import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSmooth } from '../lib/smooth';
import Logo from './Logo';
import { ArrowIcon, Magnetic } from './primitives';

export const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'about', label: 'Studio' },
  { id: 'faq', label: 'FAQ' },
];

/** Navigate to a home-page section from anywhere. */
export function useSectionNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { scrollTo } = useSmooth();
  return (id: string) => (e?: MouseEvent) => {
    e?.preventDefault();
    if (pathname === '/') {
      scrollTo(`#${id}`);
      window.history.replaceState(null, '', `${import.meta.env.BASE_URL}#${id}`);
    } else {
      navigate(`/#${id}`);
    }
  };
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const go = useSectionNav();
  const { stop, start, subscribe, getScroll } = useSmooth();

  // Same show/hide rules as before, but driven by the smooth-scroll position (no layout
  // reads in scroll events) and React only re-renders when a value actually flips.
  useEffect(() => {
    let last = getScroll();
    let isScrolled = last > 40;
    let isHidden = false;
    setScrolled(isScrolled);
    return subscribe((y) => {
      const s = y > 40;
      const h = y > 300 && y > last + 2; // hide while scrolling down past the hero, show otherwise
      last = y;
      if (s !== isScrolled) setScrolled((isScrolled = s));
      if (h !== isHidden) setHidden((isHidden = h));
    });
  }, [subscribe, getScroll]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) stop();
    else start();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stop, start]);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[120] -translate-y-24 rounded-full bg-ember px-4 py-2 text-sm text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,backdrop-filter] duration-700 ease-expo ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${scrolled && !open ? 'bg-ink/70 backdrop-blur-xl' : ''}`}
      >
        <nav className="mx-auto flex max-w-site items-center justify-between px-5 py-4 md:px-10 md:py-5" aria-label="Main">
          <Link to="/" aria-label="Arden Studio — home" className="relative z-[70]" data-cursor="Home">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={`${import.meta.env.BASE_URL}#${l.id}`}
                  onClick={go(l.id)}
                  className="group block px-4 py-2 text-[14px] text-bone/80 transition-colors hover:text-bone"
                >
                  <span className="relative block h-[1.25em] overflow-hidden leading-[1.25em]">
                    <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-full">{l.label}</span>
                    <span aria-hidden="true" className="absolute left-0 top-full block text-ember transition-transform duration-500 ease-expo group-hover:-translate-y-full">
                      {l.label}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Magnetic>
              <a
                href={`${import.meta.env.BASE_URL}#contact`}
                onClick={go('contact')}
                className="hidden items-center gap-2 rounded-full bg-bone px-5 py-2.5 text-[14px] font-medium text-ink transition-colors duration-500 hover:bg-ember md:inline-flex"
              >
                Start a project <ArrowIcon className="h-3.5 w-3.5" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative z-[70] flex h-11 w-11 items-center justify-center rounded-full border border-bone/20 lg:hidden"
            >
              <span className={`absolute h-px w-5 bg-bone transition-transform duration-500 ease-expo ${open ? 'rotate-45' : '-translate-y-[4px]'}`} />
              <span className={`absolute h-px w-5 bg-bone transition-transform duration-500 ease-expo ${open ? '-rotate-45' : 'translate-y-[4px]'}`} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[60] bg-ink-2 transition-[clip-path] duration-[900ms] ease-expo lg:hidden ${
          open ? '[clip-path:circle(150%_at_calc(100%-40px)_40px)]' : 'pointer-events-none [clip-path:circle(0%_at_calc(100%-40px)_40px)]'
        }`}
        aria-hidden={!open}
        // `inert` keeps hidden links out of the tab order
        {...(!open ? { inert: '' } : {})}
      >
        <div className="flex h-full flex-col justify-between px-6 pb-10 pt-28">
          <ul className="space-y-2">
            {[...navLinks, { id: 'contact', label: 'Contact' }].map((l, i) => (
              <li key={l.id} className="overflow-hidden">
                <a
                  href={`${import.meta.env.BASE_URL}#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    // Smooth scrolling is paused while the menu is open; scroll once it has closed.
                    window.setTimeout(() => go(l.id)(), 80);
                  }}
                  className={`flex items-baseline gap-4 text-[13vw] font-semibold leading-[1.02] tracking-[-0.04em] transition-transform duration-[900ms] ease-expo ${
                    open ? 'translate-y-0' : 'translate-y-full'
                  }`}
                  style={{ transitionDelay: open ? `${120 + i * 60}ms` : '0ms' }}
                >
                  <span className="text-[13px] font-normal tracking-normal text-ember">0{i + 1}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="max-w-xs text-sm text-mute">Design That Inspires. Digital That Delivers.</p>
        </div>
      </div>
    </>
  );
}
