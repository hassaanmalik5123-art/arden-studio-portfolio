import { useState } from 'react';
import { useSectionNav } from '../components/Nav';
import { ArrowIcon, Eyebrow, PlusIcon, Reveal, SplitText } from '../components/primitives';
import { services } from '../data/content';

export default function Services() {
  const [open, setOpen] = useState<string>(services[0].id);
  const go = useSectionNav();

  return (
    <section id="services" className="scroll-mt-24 bg-bone py-28 text-ink md:py-40" aria-labelledby="services-title">
      <div className="mx-auto max-w-site px-5 md:px-10">
        <div className="mb-16 grid gap-8 md:mb-24 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="02" light>
            Services
          </Eyebrow>
          <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h2 id="services-title" className="text-huge font-semibold">
              <SplitText text="Everything your brand needs to grow." italicWords={['grow']} />
            </h2>
            <Reveal as="p" className="max-w-md text-lg leading-relaxed text-ink/70">
              Seven disciplines under one roof, so your website, brand, content and marketing finally speak with one voice.
            </Reveal>
          </div>
        </div>

        <ul className="border-t border-ink/15">
          {services.map((s, i) => {
            const isOpen = open === s.id;
            return (
              <li key={s.id} className="border-b border-ink/15">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`svc-${s.id}`}
                    onClick={() => setOpen(isOpen ? '' : s.id)}
                    className="group flex w-full items-center gap-5 py-6 text-left md:gap-10 md:py-8"
                  >
                    <span className="w-8 text-sm text-ink/45 md:w-12">{String(i + 1).padStart(2, '0')}</span>
                    <span
                      className={`flex-1 text-[clamp(1.5rem,3.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em] transition-[transform,color] duration-700 ease-expo group-hover:translate-x-3 ${
                        isOpen ? 'text-ember-deep' : ''
                      }`}
                    >
                      {s.title}
                    </span>
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/20 transition-all duration-500 ease-expo md:h-14 md:w-14 ${
                        isOpen ? 'rotate-45 border-ink bg-ink text-bone' : 'group-hover:border-ink'
                      }`}
                    >
                      <PlusIcon />
                    </span>
                  </button>
                </h3>
                <div
                  id={`svc-${s.id}`}
                  role="region"
                  className={`grid transition-[grid-template-rows] duration-700 ease-expo ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-8 pb-10 pl-[3.25rem] md:grid-cols-[1.2fr_1fr_auto] md:pl-[5.5rem]">
                      <p className="max-w-lg text-lg leading-relaxed text-ink/75">{s.text}</p>
                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {s.points.map((p) => (
                          <li key={p} className="flex items-center gap-2 text-[15px] text-ink/80">
                            <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                            {p}
                          </li>
                        ))}
                      </ul>
                      <a
                        href={`${import.meta.env.BASE_URL}#contact`}
                        onClick={go('contact')}
                        className="group/l inline-flex items-center gap-2 self-start text-[15px] font-medium"
                        tabIndex={isOpen ? 0 : -1}
                      >
                        <span className="link-underline">Enquire</span>
                        <ArrowIcon className="h-4 w-4 transition-transform group-hover/l:translate-x-1" />
                      </a>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
