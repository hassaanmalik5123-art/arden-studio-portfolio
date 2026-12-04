import { useState } from 'react';
import { Eyebrow, PlusIcon, Reveal, SplitText } from '../components/primitives';
import { faqs } from '../data/content';

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-24 py-28 md:py-40" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-site gap-12 px-5 md:px-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Eyebrow index="07">FAQ</Eyebrow>
          <h2 id="faq-title" className="mt-8 text-big font-semibold">
            <SplitText text="Questions, answered honestly." italicWords={['honestly']} />
          </h2>
          <Reveal as="p" className="mt-6 max-w-sm text-bone/65">
            Can’t find what you are looking for? Ask us anything in the inquiry form below.
          </Reveal>
        </div>
        <dl className="border-t border-bone/10">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={f.q} delay={i * 50} className="border-b border-bone/10">
                <dt>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
                  >
                    <span className={`text-[clamp(1.1rem,1.8vw,1.5rem)] font-medium tracking-tight transition-colors ${isOpen ? 'text-ember' : 'group-hover:text-bone'}`}>
                      {f.q}
                    </span>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-expo ${
                        isOpen ? 'rotate-45 border-ember bg-ember text-ink' : 'border-bone/20'
                      }`}
                    >
                      <PlusIcon />
                    </span>
                  </button>
                </dt>
                <dd
                  id={`faq-${i}`}
                  className={`grid transition-[grid-template-rows] duration-700 ease-expo ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 text-[16px] leading-relaxed text-bone/70">{f.a}</p>
                  </div>
                </dd>
              </Reveal>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
