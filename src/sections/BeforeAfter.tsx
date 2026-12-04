import { useCallback, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowIcon, Eyebrow, Reveal, SplitText } from '../components/primitives';
import { caseStudyPath, demoPath } from '../data/projects';

function BrowserChrome({ url, children, dark = false }: { url: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className={`flex h-full w-full flex-col ${dark ? 'bg-[#e9e9e9]' : 'bg-[#eef1f4]'}`}>
      <div className="flex items-center gap-3 border-b border-black/10 px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto w-full max-w-sm truncate rounded-md bg-white/80 px-3 py-1 text-center text-[11px] text-black/50">{url}</span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

/** A deliberately dated website — the kind many local businesses still have. */
function BeforeSite() {
  return (
    <BrowserChrome url="old-clinic-website.example/index.html" dark>
      <div
        className="h-full w-full overflow-hidden text-[#333]"
        style={{ fontFamily: 'Times New Roman, Times, serif', background: 'repeating-linear-gradient(45deg,#f4f1e8,#f4f1e8 6px,#efe9da 6px,#efe9da 12px)' }}
      >
        <div className="border-b-4 border-[#003399] px-4 py-3 text-white" style={{ background: 'linear-gradient(#3366cc,#003399)' }}>
          <div className="text-[clamp(16px,2.4vw,28px)] font-bold" style={{ textShadow: '2px 2px 0 #000' }}>
            Welcome To Our Dental Practice!!!
          </div>
          <div className="text-[12px] italic">Quality Dental Care For The Whole Family Since Forever</div>
        </div>
        <div className="flex flex-wrap gap-x-3 bg-[#c0c0c0] px-4 py-1.5 text-[13px]">
          {['Home', 'About Us', 'Our Services', 'Prices', 'Contact Us', 'Links'].map((l) => (
            <span key={l} className="text-[#0000ee] underline">
              {l}
            </span>
          ))}
        </div>
        <div className="bg-[#ffff00] py-1 text-center text-[13px] font-bold text-[#cc0000]">
          *** CALL NOW TO BOOK AN APPOINTMENT *** NEW PATIENTS WELCOME *** CALL NOW ***
        </div>
        <div className="flex gap-3 p-3">
          <aside className="hidden w-[28%] shrink-0 border-2 border-[#999] bg-white p-2 text-[12px] sm:block">
            <div className="mb-1 bg-[#003399] px-1 font-bold text-white">Latest News</div>
            <p className="mb-2">Our website has been updated!! Please check back soon for more information.</p>
            <div className="mb-1 bg-[#003399] px-1 font-bold text-white">Opening Hours</div>
            <p>Please call for opening times.</p>
            <div className="mt-3 border border-black bg-black px-1 py-0.5 text-center font-mono text-[11px] text-[#00ff00]">Visitors: 000123</div>
          </aside>
          <div className="flex-1 border-2 border-[#999] bg-white p-3 text-[13px] leading-snug">
            <div className="mb-2 text-[18px] font-bold text-[#003399] underline">About Our Practice</div>
            <div className="float-right mb-1 ml-2 flex h-20 w-24 items-center justify-center border border-[#999] bg-[#ddd] text-[10px] text-[#777]">
              [image not found]
            </div>
            <p className="mb-2">
              We are a dental practice. We offer many dental services to our patients. Please click on the links on the left to
              find out more about us. We look forward to seeing you!!
            </p>
            <p className="mb-2 text-[#888]">
              Services: Check ups, Cleaning, Fillings, Crowns, Bridges, Whitening, Implants, Braces, Emergency, Kids, Seniors,
              Dentures, Root Canal, Extractions, and much more...
            </p>
            <p className="text-[#0000ee] underline">Click here to download our brochure (PDF, 12MB)</p>
            <div className="mt-3 inline-block border-2 border-outset border-[#999] bg-[#ddd] px-3 py-1 text-[12px]">Send Email</div>
          </div>
        </div>
        <div className="px-3 text-center text-[11px] text-[#666]">Best viewed in 800x600 · Last updated: a long time ago</div>
      </div>
    </BrowserChrome>
  );
}

/** The redesigned direction — mirrors the Lumen Dental concept. */
function AfterSite() {
  const f = '"Plus Jakarta Sans Variable", system-ui, sans-serif';
  return (
    <BrowserChrome url="lumen-dental · concept redesign">
      <div className="relative h-full w-full overflow-hidden bg-[#F7FAFC] text-[#0F2A3D]" style={{ fontFamily: f }}>
        <div className="flex items-center justify-between px-[5%] py-4">
          <span className="text-[20px] font-extrabold tracking-[-0.04em]">lumen</span>
          <span className="hidden gap-6 text-[13px] text-[#5E7487] md:flex">
            <span>Treatments</span>
            <span>New patients</span>
            <span>Our studio</span>
          </span>
          <span className="rounded-full bg-[#2F7F9E] px-4 py-2 text-[12px] font-semibold text-white">Book a visit</span>
        </div>
        <div className="grid h-[calc(100%-64px)] grid-cols-1 items-center gap-10 px-[5%] md:grid-cols-[1fr_1.1fr]">
          <div className="relative hidden aspect-square max-h-[85%] justify-self-center md:block">
            <div className="h-full w-full rounded-full" style={{ background: 'linear-gradient(135deg,#9EE3D0,#2F7F9E)' }} />
            <div className="absolute -right-4 bottom-6 rounded-2xl bg-white p-4 shadow-xl">
              <div className="text-[11px] text-[#5E7487]">Next available</div>
              <div className="text-[18px] font-bold">Tue · 10:30</div>
            </div>
          </div>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" /> Open today until 18:00
            </span>
            <h3 className="mt-4 text-[clamp(26px,4.4vw,56px)] font-extrabold leading-[1.02] tracking-[-0.04em]">
              Gentle, modern <span className="text-[#2F7F9E]">dentistry.</span>
            </h3>
            <p className="mt-3 max-w-sm text-[clamp(12px,1.2vw,15px)] leading-relaxed text-[#5E7487]">
              Calm care, clear prices and appointments that fit your life — book online in under a minute.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#0F2A3D] px-5 py-2.5 text-[13px] font-semibold text-white">Book appointment</span>
              <span className="rounded-full border border-[#DCE6EE] bg-white px-5 py-2.5 text-[13px] font-semibold">Treatments</span>
            </div>
          </div>
        </div>
      </div>
    </BrowserChrome>
  );
}

export default function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromX = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const down = (e: RPointerEvent) => {
    dragging.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setFromX(e.clientX);
  };
  const move = (e: RPointerEvent) => dragging.current && setFromX(e.clientX);
  const up = () => (dragging.current = false);

  return (
    <section id="redesign" className="scroll-mt-24 bg-ink-2 py-28 md:py-40" aria-labelledby="redesign-title">
      <div className="mx-auto max-w-site px-5 md:px-10">
        <div className="mb-14 grid gap-8 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="05">Website redesign</Eyebrow>
          <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h2 id="redesign-title" className="text-huge font-semibold">
              <SplitText text="From dated to distinctive." italicWords={['distinctive']} />
            </h2>
            <Reveal as="p" className="max-w-md text-lg leading-relaxed text-bone/70">
              Drag the handle to compare. On the left, a typical outdated clinic website; on the right, our Lumen Dental concept
              redesign. Both are illustrative — this is not a real business.
            </Reveal>
          </div>
        </div>

        <Reveal>
          <div
            ref={box}
            className="relative aspect-[4/5] w-full select-none overflow-hidden rounded-2xl border border-bone/10 sm:aspect-[16/11] md:aspect-[16/9]"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            data-cursor="Drag"
          >
            <div className="absolute inset-0">
              <AfterSite />
            </div>
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <BeforeSite />
            </div>

            <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-black/75 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white">
              Before
            </span>
            <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-ember px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-ink">
              After
            </span>

            <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
              <div className="absolute inset-y-0 -left-px w-0.5 bg-ember" />
              <div className="absolute left-0 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ember text-ink shadow-2xl">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="m9 6-6 6 6 6M15 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <label className="sr-only" htmlFor="ba-range">
              Comparison position: before versus after
            </label>
            <input
              id="ba-range"
              type="range"
              min={0}
              max={100}
              value={Math.round(pos)}
              onChange={(e) => setPos(Number(e.target.value))}
              className="peer sr-only"
            />
            <div className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-ember ring-offset-2 ring-offset-ink-2 opacity-0 peer-focus-visible:opacity-100" />
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {[
            ['Clarity', 'One clear message and one main action per screen.'],
            ['Trust', 'Opening hours, availability and real information up front.'],
            ['Mobile-first', 'Designed for thumbs first, then scaled up to desktop.'],
            ['Conversion', 'Online booking replaces “call for opening times”.'],
          ].map(([k, v], i) => (
            <Reveal key={k} delay={i * 90} className="border-t border-bone/15 pt-5">
              <h3 className="mb-2 font-semibold">{k}</h3>
              <p className="text-[15px] leading-relaxed text-bone/65">{v}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link to={caseStudyPath('lumen-dental')} className="group inline-flex items-center gap-2 text-[15px] font-medium">
            <span className="link-underline">Read the Lumen case study</span>
            <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to={demoPath('lumen-dental')} className="group inline-flex items-center gap-2 text-[15px] font-medium text-bone/70 hover:text-bone">
            <span className="link-underline">Try the live demo</span>
            <ArrowIcon diag className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
