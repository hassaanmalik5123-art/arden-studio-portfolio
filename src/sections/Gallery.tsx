import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectCover, { BrandBoard, MobileSnap } from '../components/covers';
import { ArrowIcon, Eyebrow, Reveal, SplitText } from '../components/primitives';
import { caseStudyPath, demoPath, projects, type Project } from '../data/projects';
import { useSmooth } from '../lib/smooth';

type Kind = 'website' | 'mobile' | 'brand';
type Item = { id: string; kind: Kind; project: Project };

const filters: { id: 'all' | Kind; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'website', label: 'Websites' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'brand', label: 'Brand identity' },
];

const items: Item[] = projects.flatMap((p, i) => {
  const order: Kind[] = i % 2 ? ['brand', 'website', 'mobile'] : ['website', 'mobile', 'brand'];
  return order.map((kind) => ({ id: `${p.slug}-${kind}`, kind, project: p }));
});

function Visual({ item, large = false }: { item: Item; large?: boolean }) {
  const p = item.project;
  if (item.kind === 'website') return <ProjectCover slug={p.slug} className="h-full w-full" title={`${p.fullName} website concept`} />;
  if (item.kind === 'brand') return <BrandBoard project={p} />;
  return (
    <div className={`flex h-full w-full items-center justify-center ${large ? 'p-6' : 'p-8'}`} style={{ background: p.theme.accent2 }}>
      <div className={large ? 'h-[70vh] max-h-[640px]' : 'h-[340px] sm:h-[380px]'}>
        <MobileSnap project={p} />
      </div>
    </div>
  );
}

const kindLabel: Record<Kind, string> = { website: 'Website', mobile: 'Mobile', brand: 'Brand identity' };

export default function Gallery() {
  const [filter, setFilter] = useState<'all' | Kind>('all');
  const [active, setActive] = useState<number | null>(null);
  const list = useMemo(() => (filter === 'all' ? items : items.filter((i) => i.kind === filter)), [filter]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const { stop, start } = useSmooth();

  const close = useCallback(() => {
    setActive(null);
    start();
    document.body.style.overflow = '';
    lastFocus.current?.focus();
  }, [start]);

  const openAt = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setActive(i);
    stop();
    document.body.style.overflow = 'hidden';
  };

  useEffect(() => {
    if (active === null) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setActive((a) => (a === null ? a : (a + 1) % list.length));
      if (e.key === 'ArrowLeft') setActive((a) => (a === null ? a : (a - 1 + list.length) % list.length));
      if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>('a, button');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, close, list.length]);

  const current = active !== null ? list[active] : null;

  return (
    <section id="gallery" className="scroll-mt-24 py-28 md:py-40" aria-labelledby="gallery-title">
      <div className="mx-auto max-w-site px-5 md:px-10">
        <div className="mb-12 grid gap-8 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="04">Portfolio gallery</Eyebrow>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <h2 id="gallery-title" className="text-big font-semibold">
              <SplitText text="Details, screens & identities." italicWords={['identities']} />
            </h2>
            <div role="group" aria-label="Filter gallery" className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full border px-4 py-2 text-[14px] transition-colors duration-300 ${
                    filter === f.id ? 'border-ember bg-ember text-ink' : 'border-bone/20 text-bone/80 hover:border-bone/60'
                  }`}
                >
                  {f.label}
                  <span className="ml-1.5 text-[11px] opacity-60">
                    {f.id === 'all' ? items.length : items.filter((i) => i.kind === f.id).length}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5" aria-live="polite">
          {list.map((item, i) => (
            <li
              key={`${filter}-${item.id}`}
              className="break-inside-avoid animate-[fadeUp_0.9s_cubic-bezier(0.16,1,0.3,1)_backwards]"
              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
            >
              <button
                type="button"
                onClick={() => openAt(i)}
                data-cursor="Expand"
                className="group block w-full overflow-hidden rounded-2xl bg-ink-3 text-left"
                aria-label={`Expand ${item.project.fullName} — ${kindLabel[item.kind]}`}
              >
                <div className={`${item.kind === 'website' ? 'aspect-[4/3]' : item.kind === 'brand' ? 'aspect-[4/3.4]' : ''} overflow-hidden`}>
                  <div className="h-full w-full transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.035]">
                    <Visual item={item} />
                  </div>
                </div>
                <div className="flex items-center justify-between px-4 py-3.5">
                  <span className="text-[14px] font-medium">{item.project.fullName}</span>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-mute">{kindLabel[item.kind]}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>

        <Reveal className="mt-10 text-center text-sm text-mute">All visuals are original concept work by Arden Studio.</Reveal>
      </div>

      {current && (
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`${current.project.fullName} — ${kindLabel[current.kind]}`}
          className="fixed inset-0 z-[95] flex flex-col bg-ink/95 backdrop-blur-md animate-[fadeIn_0.4s_ease_backwards] focus:outline-none"
          onClick={(e) => e.target === e.currentTarget && close()}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-10">
            <div>
              <div className="text-[15px] font-medium">{current.project.fullName}</div>
              <div className="text-[12px] uppercase tracking-[0.18em] text-mute">
                {kindLabel[current.kind]} · {(active ?? 0) + 1} / {list.length}
              </div>
            </div>
            <button type="button" onClick={close} className="rounded-full border border-bone/20 px-4 py-2 text-sm hover:border-bone" aria-label="Close gallery">
              Close ✕
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-5 md:px-24" onClick={(e) => e.target === e.currentTarget && close()}>
            <div key={current.id} className="w-full max-w-5xl overflow-hidden rounded-2xl animate-[fadeUp_0.6s_cubic-bezier(0.16,1,0.3,1)_backwards]">
              <div className={current.kind === 'mobile' ? '' : 'aspect-[16/11] max-h-[70vh]'}>
                <Visual item={current} large />
              </div>
            </div>
            <button
              type="button"
              aria-label="Previous"
              onClick={() => setActive((a) => (a === null ? a : (a - 1 + list.length) % list.length))}
              className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-bone/20 hover:border-bone md:left-6 md:flex"
            >
              <ArrowIcon className="h-4 w-4 rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => setActive((a) => (a === null ? a : (a + 1) % list.length))}
              className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-bone/20 hover:border-bone md:right-6 md:flex"
            >
              <ArrowIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 px-5 py-5">
            <button
              type="button"
              onClick={() => setActive((a) => (a === null ? a : (a - 1 + list.length) % list.length))}
              className="rounded-full border border-bone/20 px-4 py-2.5 text-sm md:hidden"
            >
              ← Prev
            </button>
            <Link to={caseStudyPath(current.project.slug)} onClick={close} className="rounded-full bg-bone px-5 py-2.5 text-sm font-medium text-ink hover:bg-ember">
              Case study
            </Link>
            <Link to={demoPath(current.project.slug)} onClick={close} className="rounded-full border border-bone/25 px-5 py-2.5 text-sm hover:border-bone">
              Live demo ↗
            </Link>
            <button
              type="button"
              onClick={() => setActive((a) => (a === null ? a : (a + 1) % list.length))}
              className="rounded-full border border-bone/20 px-4 py-2.5 text-sm md:hidden"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
