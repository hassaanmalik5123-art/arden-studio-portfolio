import { m, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSectionNav } from '../components/Nav';
import ProjectCover from '../components/covers';
import { Button, SplitText, usePauseOffscreen } from '../components/primitives';
import { caseStudyPath, projects } from '../data/projects';
import { useScrollProgress } from '../lib/smooth';

function RotatingBadge() {
  const spin = usePauseOffscreen<SVGSVGElement>();
  return (
    <div className="relative h-28 w-28 md:h-32 md:w-32" aria-hidden="true">
      <svg ref={spin} viewBox="0 0 120 120" className="h-full w-full animate-spin-slow">
        <defs>
          <path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <text fontSize="10.5" letterSpacing="3.2" fill="#ECE8E1" fontFamily="Inter Tight Variable, sans-serif">
          <textPath href="#circ">SCROLL TO EXPLORE · ARDEN STUDIO · </textPath>
        </text>
      </svg>
      <span className="absolute inset-0 m-auto flex h-10 w-10 items-center justify-center rounded-full bg-ember text-ink">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <path d="M12 4v15m0 0-6-6m6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const go = useSectionNav();
  const scrollYProgress = useScrollProgress(ref, ['start start', 'end start']);
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.15]);
  const reelX = useTransform(scrollYProgress, [0, 1], ['0%', '-22%']);
  const reelScale = useTransform(scrollYProgress, [0, 0.6], [1, 1.06]);

  return (
    <section ref={ref} className="relative overflow-hidden pt-32 md:pt-40" aria-labelledby="hero-title">
      <div className="mx-auto max-w-site px-5 md:px-10">
        <div className="reveal is-in mb-10 flex flex-wrap items-center justify-between gap-4 text-[12px] uppercase tracking-[0.22em] text-mute md:mb-14">
          <span className="flex items-center gap-3">
            <span className="h-2 w-2 animate-pulse2 rounded-full bg-ember" />
            Creative digital agency
          </span>
          <span className="hidden md:block">Websites · Brands · Growth · Automation</span>
        </div>

        {/* One GPU layer for the parallax block (it only translates and fades, never scales, so it stays
            pixel-sharp): scrolling the hero re-composites it instead of repainting its text every frame. */}
        <m.div style={{ y: titleY, opacity: titleOpacity }} className="will-change-[transform,opacity]">
          <h1 id="hero-title" className="text-mega font-semibold">
            <SplitText as="span" className="block" text="Design that inspires." />
            <SplitText as="span" className="block" text="Digital that delivers." italicWords={['delivers']} delay={260} />
          </h1>

          <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-[1fr_auto] md:items-end">
            <p className="reveal is-in max-w-xl text-lg leading-relaxed text-bone/75 md:text-xl" style={{ ['--d' as string]: 500 }}>
              Arden Studio designs and builds premium websites, brand identities and growth systems for ambitious local and
              international businesses — crafted with intent, engineered to perform.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href={`${import.meta.env.BASE_URL}#contact`} onClick={go('contact')} cursor="Let’s talk">
                Start a project
              </Button>
              <Button href={`${import.meta.env.BASE_URL}#work`} onClick={go('work')} variant="ghost">
                View work
              </Button>
            </div>
          </div>
        </m.div>
      </div>

      {/* Cinematic reel of concept work */}
      <div className="relative mt-16 md:mt-24">
        <m.div style={{ x: reelX, scale: reelScale }} className="flex w-max gap-4 pl-5 md:gap-6 md:pl-10">
          {[...projects, ...projects.slice(0, 2)].map((p, i) => (
            <Link
              key={`${p.slug}-${i}`}
              to={caseStudyPath(p.slug)}
              data-cursor="View"
              className="group relative block aspect-[16/11] w-[78vw] shrink-0 overflow-hidden rounded-2xl bg-ink-3 sm:w-[46vw] lg:w-[31vw]"
              aria-label={`${p.fullName} — concept case study`}
              tabIndex={i >= projects.length ? -1 : 0}
            >
              <ProjectCover slug={p.slug} className="h-full w-full transition-transform duration-[1.4s] ease-expo group-hover:scale-[1.04]" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-4 text-bone opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="text-sm font-medium">{p.fullName}</span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-bone/70">{p.industry}</span>
              </div>
            </Link>
          ))}
        </m.div>
        <div className="pointer-events-none absolute -top-16 right-5 hidden md:right-10 md:block">
          <RotatingBadge />
        </div>
      </div>
    </section>
  );
}
