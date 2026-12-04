import { m, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Eyebrow, Reveal, SplitText } from '../components/primitives';
import { process } from '../data/content';
import { useIsDesktop, usePrefersReducedMotion } from '../lib/hooks';
import { useScrollProgress } from '../lib/smooth';

function StepCard({ s, i }: { s: (typeof process)[number]; i: number }) {
  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-bone/10 bg-ink-2 p-8 transition-colors duration-500 hover:border-ember/50 md:p-10">
      <div className="flex items-start justify-between">
        <span className="font-serif text-[5.5rem] italic leading-none text-ember md:text-[7rem]">{s.step}</span>
        <span className="mt-3 text-[12px] uppercase tracking-[0.2em] text-mute">Step {i + 1} / {process.length}</span>
      </div>
      <div>
        <h3 className="mb-4 text-[clamp(2rem,3.4vw,3.2rem)] font-semibold leading-none tracking-[-0.04em]">{s.title}</h3>
        <p className="max-w-sm text-[16px] leading-relaxed text-bone/70">{s.text}</p>
      </div>
      <div className="absolute -bottom-24 -right-24 h-56 w-56 rounded-full border border-bone/10 transition-transform duration-[1.2s] ease-expo group-hover:scale-125" aria-hidden="true" />
    </article>
  );
}

function HorizontalProcess() {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const scrollYProgress = useScrollProgress(outer, ['start start', 'end end']);
  const x = useTransform(scrollYProgress, (v) => -v * distance);

  useEffect(() => {
    const measure = () => {
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div ref={outer} style={{ height: `calc(100vh + ${distance}px)` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <m.div ref={track} style={{ x }} className="flex w-max gap-6 px-10 will-change-transform">
          <div className="flex w-[34vw] max-w-[520px] shrink-0 flex-col justify-center pr-10">
            <Eyebrow index="06">Process</Eyebrow>
            <h2 id="process-title" className="mt-8 text-huge font-semibold">
              <SplitText text="How we work." italicWords={['work']} />
            </h2>
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-bone/70">
              A clear, collaborative process with no surprises — from first conversation to launch and beyond.
            </p>
          </div>
          {process.map((s, i) => (
            <div key={s.step} className="h-[62vh] max-h-[560px] w-[30vw] min-w-[340px] max-w-[460px] shrink-0">
              <StepCard s={s} i={i} />
            </div>
          ))}
          <div className="w-[8vw] shrink-0" />
        </m.div>
        <div className="mx-10 mt-10 h-px bg-bone/10">
          {/* scaleX instead of width: identical bar, but animated on the compositor (no layout/paint per frame) */}
          <m.div className="h-px origin-left bg-ember" style={{ scaleX: scrollYProgress }} />
        </div>
      </div>
    </div>
  );
}

export default function Process() {
  const desktop = useIsDesktop();
  const reduced = usePrefersReducedMotion();

  return (
    <section id="process" className="scroll-mt-0 py-20 md:py-28" aria-labelledby="process-title">
      {desktop && !reduced ? (
        <HorizontalProcess />
      ) : (
        <div className="mx-auto max-w-site px-5 md:px-10">
          <Eyebrow index="06">Process</Eyebrow>
          <h2 id="process-title" className="mb-12 mt-8 text-huge font-semibold">
            <SplitText text="How we work." italicWords={['work']} />
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {process.map((s, i) => (
              <Reveal key={s.step} delay={i * 60} className="min-h-[340px]">
                <StepCard s={s} i={i} />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
