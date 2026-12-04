import { m, useTransform, type MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { Eyebrow, Marquee, Reveal } from '../components/primitives';
import { services } from '../data/content';
import { useScrollProgress } from '../lib/smooth';

const statement =
  'We are a creative digital studio for businesses that refuse to look ordinary. We pair strategy with craft to build brands and websites that earn attention, build trust and turn visitors into customers.';

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <m.span style={{ opacity }} className="inline">
      {word}{' '}
    </m.span>
  );
}

function ScrollStatement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const scrollYProgress = useScrollProgress(ref, ['start 0.85', 'end 0.45']);
  const words = statement.split(' ');
  return (
    <p ref={ref} className="relative text-big font-medium" aria-label={statement}>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </span>
    </p>
  );
}

const principles = [
  { k: 'Strategy before pixels', v: 'Every project starts with your business goals and your customers — not with a template.' },
  { k: 'Craft in every detail', v: 'Typography, motion and micro-interactions are designed with the care of a print editorial.' },
  { k: 'Built to perform', v: 'Fast, accessible, search-friendly builds that are measured by the enquiries they create.' },
];

export default function About() {
  return (
    <section id="about" className="relative scroll-mt-24 py-28 md:py-40" aria-labelledby="about-title">
      <div className="mx-auto max-w-site px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="01">
            <span id="about-title">The studio</span>
          </Eyebrow>
          <div>
            <ScrollStatement />
            <div className="mt-20 grid gap-px overflow-hidden rounded-2xl border border-bone/10 bg-bone/10 md:grid-cols-3">
              {principles.map((p, i) => (
                <Reveal key={p.k} delay={i * 120} className="bg-ink p-7 md:p-9">
                  <div className="mb-10 font-serif text-4xl italic text-ember">0{i + 1}</div>
                  <h3 className="mb-3 text-xl font-semibold tracking-tight">{p.k}</h3>
                  <p className="leading-relaxed text-bone/65">{p.v}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-28 border-y border-bone/10 py-8 md:mt-36 md:py-10">
        <Marquee
          className="text-[clamp(2rem,5vw,4.5rem)] font-semibold tracking-[-0.04em]"
          items={services.map((s, i) => (
            <span key={s.id} className={i % 2 ? 'font-serif font-normal italic text-bone/60' : ''}>
              {s.title}
            </span>
          ))}
        />
      </div>
    </section>
  );
}
