import { m, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import ProjectCover from '../components/covers';
import { ArrowIcon, ConceptBadge, Eyebrow, Reveal, SplitText } from '../components/primitives';
import { caseStudyPath, demoPath, projects, type Project } from '../data/projects';
import { useFinePointer, usePrefersReducedMotion } from '../lib/hooks';
import { useScrollProgress } from '../lib/smooth';

export function Tilt({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const pt = useRef({ x: 0, y: 0 });
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  // Measure + write once per frame instead of on every pointer event.
  const apply = () => {
    raf.current = 0;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (pt.current.x - r.left) / r.width - 0.5;
    const py = (pt.current.y - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1100px) rotateY(${px * max}deg) rotateX(${-py * max}deg) scale(1.015)`;
    el.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
  };
  const onMove = (e: PointerEvent) => {
    if (!fine || reduced || !ref.current) return;
    pt.current = { x: e.clientX, y: e.clientY };
    if (!raf.current) raf.current = requestAnimationFrame(apply);
  };
  const reset = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      // Keeps its own GPU layer: the cover is then just re-composited (not repainted) while the card scales on scroll.
      className={`relative transition-transform duration-700 ease-expo will-change-transform [transform-style:preserve-3d] ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 [background:radial-gradient(600px_circle_at_var(--gx,50%)_var(--gy,50%),rgba(255,255,255,0.18),transparent_45%)] group-hover:opacity-100"
      />
    </div>
  );
}

function ProjectCard({ p, i, progress, total }: { p: Project; i: number; progress: MotionValue<number>; total: number }) {
  const reduced = usePrefersReducedMotion();
  const target = 1 - (total - 1 - i) * 0.035;
  const scale = useTransform(progress, [i / total, 1], [1, reduced ? 1 : target]);
  const t = p.theme;

  return (
    <div className="flex items-center md:sticky md:top-0 md:h-screen md:py-[7vh]">
      <m.article
        style={{ scale, background: t.bg, color: t.fg, top: `${i * 18}px` }}
        className="group relative grid w-full origin-top overflow-hidden rounded-[1.75rem] md:max-h-full md:grid-cols-[0.85fr_1.15fr] md:rounded-[2.25rem]"
        aria-labelledby={`work-${p.slug}`}
      >
        <div className="flex flex-col justify-between gap-10 p-7 md:p-12">
          <div>
            <div className="flex flex-wrap items-center gap-3" style={{ color: t.muted, fontFamily: t.body }}>
              <span className="text-sm">{p.index} / 05</span>
              <ConceptBadge className="!text-[10px]" />
            </div>
            <h3 id={`work-${p.slug}`} className="mt-8 text-[clamp(2.6rem,5.5vw,5.5rem)] leading-[0.95]" style={{ fontFamily: t.display }}>
              {p.fullName}
            </h3>
            <p className="mt-3 text-[13px] uppercase tracking-[0.2em]" style={{ color: t.accent, fontFamily: t.body }}>
              {p.industry}
            </p>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed opacity-80" style={{ fontFamily: t.body }}>
              {p.summary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3" style={{ fontFamily: t.body }}>
            <Link
              to={caseStudyPath(p.slug)}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-semibold transition-transform duration-500 ease-expo hover:-translate-y-0.5"
              style={{ background: t.accent, color: t.onaccent }}
              data-cursor="Read"
            >
              Case study <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              to={demoPath(p.slug)}
              className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-[14px] font-semibold transition-transform duration-500 ease-expo hover:-translate-y-0.5"
              style={{ borderColor: t.line, color: t.fg }}
              data-cursor="Try it"
            >
              Live demo <ArrowIcon diag className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <Link
          to={caseStudyPath(p.slug)}
          className="relative block p-3 md:p-5 md:pl-0"
          data-cursor="View"
          aria-label={`Open ${p.fullName} case study`}
          tabIndex={-1}
        >
          <Tilt className="overflow-hidden rounded-[1.25rem] md:rounded-[1.6rem]">
            <ProjectCover slug={p.slug} className="aspect-[4/3] w-full transition-transform duration-[1.6s] ease-expo group-hover:scale-[1.04]" />
          </Tilt>
        </Link>
      </m.article>
    </div>
  );
}

export default function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const scrollYProgress = useScrollProgress(ref, ['start start', 'end end']);

  return (
    <section id="work" className="scroll-mt-16 pt-28 md:pt-40" aria-labelledby="work-title">
      <div className="mx-auto max-w-site px-5 md:px-10">
        <div className="mb-14 grid gap-8 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="03">Featured work</Eyebrow>
          <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h2 id="work-title" className="text-huge font-semibold">
              <SplitText text="Selected concept projects." italicWords={['concept']} />
            </h2>
            <Reveal as="p" className="max-w-md text-lg leading-relaxed text-bone/70">
              Five fully working concept websites, each with its own brand identity, live demo and case study. They are
              studio concepts — not client work — built to show exactly how we think.
            </Reveal>
          </div>
        </div>

        <div ref={ref} className="relative space-y-6 pb-10 md:space-y-0 md:pb-[8vh]">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} p={p} i={i} progress={scrollYProgress} total={projects.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
