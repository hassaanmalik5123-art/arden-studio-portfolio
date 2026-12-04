import { useMemo, useState, type ReactNode } from 'react';
import { Reveal } from '../../components/primitives';
import {
  atTime,
  DayPicker,
  DemoNotice,
  downloadIcs,
  emailOk,
  Field,
  fmtDate,
  Modal,
  nextDays,
  phoneOk,
  scrollToId,
  SlotPicker,
  slotsFor,
  Stepper,
  useScrolled,
} from '../shared/ui';

type Service = { id: string; cat: string; name: string; desc: string; mins: number; from: number };

const cats = ['Hair', 'Colour', 'Beauty', 'Bridal'] as const;
const services: Service[] = [
  { id: 'cut', cat: 'Hair', name: 'Signature Cut & Finish', desc: 'Consultation, wash, precision cut and blow-dry.', mins: 60, from: 85 },
  { id: 'blow', cat: 'Hair', name: 'Blow-dry & Style', desc: 'Smooth, volume or soft waves — finished to last.', mins: 45, from: 45 },
  { id: 'ritual', cat: 'Hair', name: 'Restorative Hair Ritual', desc: 'Deep treatment with scalp massage.', mins: 40, from: 55 },
  { id: 'gloss', cat: 'Colour', name: 'Gloss & Tone', desc: 'Refresh shine and tone between colour visits.', mins: 45, from: 60 },
  { id: 'balayage', cat: 'Colour', name: 'Hand-painted Balayage', desc: 'Soft, lived-in brightness painted by hand.', mins: 180, from: 220 },
  { id: 'colour', cat: 'Colour', name: 'Full Colour', desc: 'Rich, even colour from roots to ends.', mins: 120, from: 140 },
  { id: 'brows', cat: 'Beauty', name: 'Brow Sculpt & Tint', desc: 'Shape, tint and finish for natural definition.', mins: 30, from: 35 },
  { id: 'lash', cat: 'Beauty', name: 'Lash Lift', desc: 'Lifted, curled lashes that last for weeks.', mins: 50, from: 65 },
  { id: 'facial', cat: 'Beauty', name: 'Radiance Facial', desc: 'Cleanse, exfoliate, mask and massage.', mins: 60, from: 90 },
  { id: 'trial', cat: 'Bridal', name: 'Bridal Trial', desc: 'Design your wedding look in a relaxed session.', mins: 90, from: 120 },
  { id: 'bride', cat: 'Bridal', name: 'Wedding Morning Styling', desc: 'Hair styling on the day, in salon.', mins: 90, from: 180 },
];

const stylists = [
  { id: 'any', name: 'No preference', role: 'First available', tone: ['#E8D5C4', '#D9B8A0'] },
  { id: 'elise', name: 'Elise', role: 'Creative Director · Cutting', tone: ['#D9B8A0', '#B4664A'] },
  { id: 'margaux', name: 'Margaux', role: 'Senior Colourist · Balayage', tone: ['#E6C9A8', '#A8714F'] },
  { id: 'noor', name: 'Noor', role: 'Stylist · Bridal & Event', tone: ['#EAD9CC', '#C08A75'] },
  { id: 'ines', name: 'Inès', role: 'Beauty Therapist · Brows & Skin', tone: ['#F0E1D4', '#C9A08A'] },
];

const looks = [
  { name: 'Soft Copper Balayage', c: ['#C98A5E', '#E8C4A0'] },
  { name: 'Glass Bob', c: ['#3B2A22', '#7A5A48'] },
  { name: 'Champagne Gloss', c: ['#E9D6B8', '#CDB088'] },
  { name: 'Undone Waves', c: ['#8A5A3C', '#C49A78'] },
  { name: 'Bridal Chignon', c: ['#D8C2AE', '#F4EEE6'] },
  { name: 'Espresso Shine', c: ['#2A211C', '#5A4234'] },
];

const hours = [
  ['Monday', null],
  ['Tuesday', [9, 19]],
  ['Wednesday', [9, 19]],
  ['Thursday', [9, 20]],
  ['Friday', [9, 20]],
  ['Saturday', [9, 17]],
  ['Sunday', null],
] as const;

const isClosed = (d: Date) => d.getDay() === 0 || d.getDay() === 1;

function Arch({ c, className = '', children }: { c: readonly string[]; className?: string; children?: ReactNode }) {
  return (
    <div className={`relative overflow-hidden rounded-t-full ${className}`} style={{ background: `linear-gradient(180deg, ${c[0]}, ${c[1]})` }}>
      <svg viewBox="0 0 200 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M0 ${150 + i * 34} C 50 ${120 + i * 34}, 90 ${190 + i * 34}, 140 ${150 + i * 34} S 190 ${125 + i * 34}, 200 ${140 + i * 34}`} fill="none" stroke="#FFF8F0" strokeOpacity={0.5 - i * 0.08} strokeWidth="1.5" />
        ))}
      </svg>
      {children}
    </div>
  );
}

function Booking({ open, onClose, preset }: { open: boolean; onClose: () => void; preset: { service?: string; stylist?: string } }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>(preset.service ? [preset.service] : []);
  const [stylist, setStylist] = useState(preset.stylist ?? 'any');
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState('');
  const [d, setD] = useState({ name: '', phone: '', email: '', notes: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const days = useMemo(() => nextDays(21), []);
  const chosen = services.filter((s) => picked.includes(s.id));
  const mins = chosen.reduce((a, s) => a + s.mins, 0);
  const from = chosen.reduce((a, s) => a + s.from, 0);
  const slots = useMemo(() => (day ? slotsFor(day, 9, day.getDay() >= 4 && day.getDay() <= 5 ? 20 : day.getDay() === 6 ? 17 : 19, 30, `ondine-${stylist}`) : []), [day, stylist]);
  const steps = ['Services', 'Stylist', 'Date & time', 'Details'];

  const canNext = [picked.length > 0, !!stylist, !!day && !!time, true][step];
  const next = () => {
    if (step === 3) {
      const e: Record<string, string> = {};
      if (!d.name.trim()) e.name = 'Please add your name';
      if (!phoneOk(d.phone)) e.phone = 'Please add a valid phone number';
      if (!emailOk(d.email)) e.email = 'Please add a valid email';
      setErr(e);
      if (Object.keys(e).length) return;
    }
    setStep((s) => s + 1);
  };
  const st = stylists.find((s) => s.id === stylist)!;

  return (
    <Modal open={open} onClose={onClose} label="Book an appointment">
      <div className="p-6 sm:p-8">
        <p className="font-d-display text-3xl italic">Book your visit</p>
        {step < 4 && (
          <div className="mt-4">
            <Stepper steps={steps} current={step} />
          </div>
        )}

        <div className="mt-6 min-h-[300px]">
          {step === 0 && (
            <div className="space-y-6">
              {cats.map((c) => (
                <fieldset key={c}>
                  <legend className="mb-2 text-[12px] uppercase tracking-[0.2em] text-d-muted">{c}</legend>
                  <div className="space-y-2">
                    {services
                      .filter((s) => s.cat === c)
                      .map((s) => {
                        const on = picked.includes(s.id);
                        return (
                          <label key={s.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${on ? 'border-d-accent bg-d-card' : 'border-d-line hover:border-d-muted'}`}>
                            <input type="checkbox" checked={on} onChange={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))} className="h-4 w-4 accent-[#B4664A]" />
                            <span className="flex-1 text-[15px]">{s.name}</span>
                            <span className="text-[13px] text-d-muted">{s.mins} min · from ${s.from}</span>
                          </label>
                        );
                      })}
                  </div>
                </fieldset>
              ))}
            </div>
          )}

          {step === 1 && (
            <div role="radiogroup" aria-label="Choose a stylist" className="grid gap-3 sm:grid-cols-2">
              {stylists.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={stylist === s.id}
                  onClick={() => setStylist(s.id)}
                  className={`flex items-center gap-4 rounded-xl border p-3 text-left transition-colors ${stylist === s.id ? 'border-d-accent bg-d-card' : 'border-d-line hover:border-d-muted'}`}
                >
                  <Arch c={s.tone} className="h-16 w-12 shrink-0" />
                  <span>
                    <span className="block font-d-display text-xl">{s.name}</span>
                    <span className="block text-[12px] text-d-muted">{s.role}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <DayPicker
                days={days}
                value={day}
                isClosed={isClosed}
                onChange={(v) => {
                  setDay(v);
                  setTime('');
                }}
              />
              {day ? <SlotPicker slots={slots} value={time} onChange={setTime} /> : <p className="text-sm text-d-muted">Select a day to see available times. We are closed Sundays and Mondays.</p>}
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="on-name" label="Full name" value={d.name} error={err.name} autoComplete="name" onChange={(e) => setD({ ...d, name: e.target.value })} />
              <Field id="on-phone" label="Phone" type="tel" value={d.phone} error={err.phone} autoComplete="tel" onChange={(e) => setD({ ...d, phone: e.target.value })} />
              <div className="sm:col-span-2">
                <Field id="on-email" label="Email" type="email" value={d.email} error={err.email} autoComplete="email" onChange={(e) => setD({ ...d, email: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="on-notes" className="mb-1.5 block text-[13px] text-d-muted">Anything we should know? (optional)</label>
                <textarea id="on-notes" rows={3} value={d.notes} onChange={(e) => setD({ ...d, notes: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px] focus:border-d-accent focus:outline-none" />
              </div>
            </div>
          )}

          {step === 4 && day && (
            <div className="text-center" role="status">
              <Arch c={['#D9B8A0', '#B4664A']} className="mx-auto h-28 w-20" />
              <p className="mt-6 font-d-display text-4xl italic">See you soon, {d.name.split(' ')[0]}.</p>
              <p className="mt-3 text-d-muted">
                {chosen.map((s) => s.name).join(' + ')} with {st.id === 'any' ? 'the first available stylist' : st.name}
                <br />
                {fmtDate(day)} at {time} · about {mins} minutes
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadIcs({ title: 'Ondine — concept booking', start: atTime(day, time), minutes: mins, description: chosen.map((s) => s.name).join(', ') })}
                  className="rounded-full border border-d-fg px-5 py-2.5 text-sm"
                >
                  Add to calendar
                </button>
                <button type="button" onClick={onClose} className="rounded-full bg-d-fg px-5 py-2.5 text-sm text-d-bg">
                  Done
                </button>
              </div>
              <DemoNotice className="mt-6" />
            </div>
          )}
        </div>

        {step < 4 && (
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-d-line pt-5">
            <div className="text-[13px] text-d-muted">
              {chosen.length ? (
                <>
                  {chosen.length} service{chosen.length > 1 ? 's' : ''} · {mins} min · from <strong className="text-d-fg">${from}</strong>
                </>
              ) : (
                'Choose at least one service'
              )}
            </div>
            <div className="flex gap-2">
              {step > 0 && (
                <button type="button" onClick={() => setStep((s) => s - 1)} className="rounded-full border border-d-line px-5 py-2.5 text-sm">
                  Back
                </button>
              )}
              <button type="button" disabled={!canNext} onClick={next} className="rounded-full bg-d-accent px-6 py-2.5 text-sm font-medium text-d-onaccent disabled:opacity-40">
                {step === 3 ? 'Confirm booking' : 'Continue'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function Ondine() {
  const [cat, setCat] = useState<(typeof cats)[number]>('Hair');
  const [book, setBook] = useState<{ open: boolean; service?: string; stylist?: string; key: number }>({ open: false, key: 0 });
  const [menu, setMenu] = useState(false);
  const scrolled = useScrolled();
  const openBook = (p: { service?: string; stylist?: string } = {}) => setBook((b) => ({ open: true, ...p, key: b.key + 1 }));
  const today = new Date().getDay();
  const todayIdx = (today + 6) % 7;
  const links = [
    ['services', 'Services'],
    ['stylists', 'Stylists'],
    ['lookbook', 'Lookbook'],
    ['visit', 'Visit'],
  ];

  return (
    <div className="font-d-body">
      <header className={`sticky top-0 z-40 transition-colors duration-500 ${scrolled ? 'bg-d-bg/90 shadow-[0_1px_0_rgb(var(--d-line))] backdrop-blur' : ''}`} style={{ top: 'var(--bar, 0px)' }}>
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="font-d-display text-3xl italic">
            Ondine
          </a>
          <ul className="hidden gap-8 text-[14px] tracking-wide md:flex">
            {links.map(([id, l]) => (
              <li key={id}>
                <button type="button" onClick={() => scrollToId(id)} className="hover:text-d-accent">
                  {l}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => openBook()} className="rounded-full bg-d-fg px-5 py-2.5 text-[13px] tracking-wide text-d-bg transition-colors hover:bg-d-accent">
              Book now
            </button>
            <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menu" className="flex h-10 w-10 items-center justify-center rounded-full border border-d-line md:hidden">
              {menu ? '✕' : '☰'}
            </button>
          </div>
        </nav>
        {menu && (
          <ul className="border-t border-d-line bg-d-bg px-5 py-3 md:hidden">
            {links.map(([id, l]) => (
              <li key={id}>
                <button type="button" onClick={() => { setMenu(false); scrollToId(id); }} className="block w-full py-3 text-left font-d-display text-2xl">
                  {l}
                </button>
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:px-8 md:pt-16">
        <div>
          <p className="mb-6 text-[12px] uppercase tracking-[0.3em] text-d-muted">Hair · Colour · Beauty</p>
          <h1 className="font-d-display text-[clamp(3.2rem,8vw,6.5rem)] font-light leading-[0.92]">
            The art of <em className="text-d-accent">quiet</em> luxury.
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-d-muted">
            An unhurried salon experience — considered cuts, luminous colour and rituals that leave you feeling entirely yourself.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => openBook()} className="rounded-full bg-d-accent px-7 py-3.5 text-[14px] tracking-wide text-d-onaccent hover:opacity-90">
              Book an appointment
            </button>
            <button type="button" onClick={() => scrollToId('services')} className="rounded-full border border-d-fg/30 px-7 py-3.5 text-[14px] tracking-wide hover:border-d-fg">
              View services
            </button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <Arch c={['#EBD3C1', '#C99A80']} className="aspect-[3/4] w-full">
            <div className="absolute left-1/2 top-[30%] h-28 w-28 -translate-x-1/2 rounded-full bg-d-accent/90" />
          </Arch>
          <div className="absolute -bottom-6 -left-4 rounded-xl bg-d-card px-5 py-4 shadow-xl sm:-left-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-d-muted">Open</p>
            <p className="font-d-display text-xl">Tue – Sat · from 9:00</p>
          </div>
        </div>
      </section>

      <section className="border-y border-d-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3 md:px-8">
          {[
            ['Bespoke consultations', 'Every visit begins with a conversation about you.'],
            ['Considered products', 'Gentle, high-performance formulas chosen with care.'],
            ['Unhurried time', 'Appointments planned with space to breathe.'],
          ].map(([k, v]) => (
            <Reveal key={k}>
              <p className="font-d-display text-2xl italic">{k}</p>
              <p className="mt-2 text-[15px] text-d-muted">{v}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl px-5 py-24 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="font-d-display text-[clamp(2.6rem,5vw,4rem)] font-light leading-none">Service menu</h2>
          <div role="tablist" aria-label="Service categories" className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={cat === c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-full px-5 py-2 text-[14px] transition-colors ${cat === c ? 'bg-d-fg text-d-bg' : 'border border-d-line hover:border-d-fg'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <ul role="tabpanel" aria-label={cat} className="mt-10 divide-y divide-d-line border-y border-d-line">
          {services
            .filter((s) => s.cat === cat)
            .map((s) => (
              <li key={s.id} className="grid items-center gap-3 py-6 sm:grid-cols-[1fr_auto_auto] sm:gap-8 animate-[fadeUp_0.6s_cubic-bezier(0.16,1,0.3,1)_backwards]">
                <div>
                  <p className="font-d-display text-2xl">{s.name}</p>
                  <p className="mt-1 text-[15px] text-d-muted">{s.desc}</p>
                </div>
                <p className="text-[14px] text-d-muted">
                  {s.mins} min · <span className="text-d-fg">from ${s.from}</span>
                </p>
                <button type="button" onClick={() => openBook({ service: s.id })} className="justify-self-start rounded-full border border-d-fg/30 px-5 py-2 text-[13px] hover:border-d-accent hover:text-d-accent sm:justify-self-end">
                  Book
                </button>
              </li>
            ))}
        </ul>
        <p className="mt-4 text-[12px] text-d-muted">Sample prices for this concept. Final price confirmed at consultation.</p>
      </section>

      {/* Stylists */}
      <section id="stylists" className="bg-d-card py-24">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-d-display text-[clamp(2.6rem,5vw,4rem)] font-light leading-none">Meet the artists</h2>
          <p className="mt-4 max-w-md text-d-muted">A small team of specialists — so you always see someone who truly knows your hair.</p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stylists.slice(1).map((s, i) => (
              <Reveal key={s.id} delay={i * 90} className="group">
                <Arch c={s.tone} className="aspect-[3/4] w-full transition-transform duration-700 group-hover:-translate-y-1">
                  <span className="absolute inset-x-0 bottom-6 text-center font-d-display text-6xl italic text-[#FFF8F0]/80">{s.name[0]}</span>
                </Arch>
                <p className="mt-4 font-d-display text-2xl">{s.name}</p>
                <p className="text-[13px] text-d-muted">{s.role}</p>
                <button type="button" onClick={() => openBook({ stylist: s.id })} className="mt-3 text-[13px] text-d-accent underline-offset-4 hover:underline">
                  Book with {s.name} →
                </button>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-[12px] text-d-muted">Team members are fictional characters for this concept.</p>
        </div>
      </section>

      {/* Lookbook */}
      <section id="lookbook" className="py-24">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-d-display text-[clamp(2.6rem,5vw,4rem)] font-light leading-none">Seasonal lookbook</h2>
        </div>
        <div className="no-scrollbar mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 md:px-8" tabIndex={0} aria-label="Lookbook, scroll horizontally">
          {looks.map((l) => (
            <figure key={l.name} className="w-56 shrink-0 snap-start sm:w-64">
              <Arch c={l.c} className="aspect-[3/4] w-full" />
              <figcaption className="mt-3 font-d-display text-xl italic">{l.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Visit */}
      <section id="visit" className="border-t border-d-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2 md:px-8">
          <div>
            <h2 className="font-d-display text-[clamp(2.6rem,5vw,4rem)] font-light leading-none">Visit the atelier</h2>
            <p className="mt-6 text-d-muted">Concept location — this salon is fictional and has no real address.</p>
            <button type="button" onClick={() => openBook()} className="mt-8 rounded-full bg-d-accent px-7 py-3.5 text-[14px] text-d-onaccent">
              Book your visit
            </button>
          </div>
          <table className="w-full text-[15px]">
            <caption className="mb-3 text-left text-[12px] uppercase tracking-[0.2em] text-d-muted">Opening hours</caption>
            <tbody>
              {hours.map(([dName, h], i) => (
                <tr key={dName} className={`border-b border-d-line ${i === todayIdx ? 'font-semibold text-d-accent' : ''}`}>
                  <td className="py-3">
                    {dName}
                    {i === todayIdx && <span className="ml-2 text-[11px] uppercase tracking-wider">Today</span>}
                  </td>
                  <td className="py-3 text-right tabular-nums">{h ? `${h[0]}:00 – ${h[1]}:00` : 'Closed'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="bg-d-fg py-12 text-d-bg">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 md:flex-row md:items-center md:px-8">
          <p className="font-d-display text-4xl italic">Ondine</p>
          <p className="text-[13px] opacity-60">A concept website by Arden Studio. Ondine is not a real business.</p>
        </div>
      </footer>

      <Booking key={book.key} open={book.open} onClose={() => setBook((b) => ({ ...b, open: false }))} preset={{ service: book.service, stylist: book.stylist }} />
    </div>
  );
}
