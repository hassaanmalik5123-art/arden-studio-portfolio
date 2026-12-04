import { useMemo, useState } from 'react';
import { useNow } from '../../components/primitives';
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

// [open, close] in hours, index 0 = Sunday
const hours: ([number, number] | null)[] = [null, [8, 18], [8, 18], [8, 18], [8, 20], [8, 17], [9, 14]];
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type Treatment = { id: string; cat: string; name: string; mins: number; from: number; blurb: string; steps: string[]; icon: string };
const treatments: Treatment[] = [
  { id: 'checkup', cat: 'General', name: 'Check-up & clean', mins: 45, from: 95, icon: '◎', blurb: 'A thorough, gentle examination and professional clean.', steps: ['Relaxed chat about any concerns', 'Full examination and gum health check', 'Scale, polish and personalised advice'] },
  { id: 'hygiene', cat: 'General', name: 'Hygiene visit', mins: 30, from: 70, icon: '✧', blurb: 'Remove build-up and keep gums healthy between check-ups.', steps: ['Gentle removal of plaque and tartar', 'Airflow polish for stains', 'Home-care tips that actually fit your routine'] },
  { id: 'filling', cat: 'General', name: 'White fillings', mins: 40, from: 120, icon: '◐', blurb: 'Tooth-coloured fillings that blend in naturally.', steps: ['Numbing so you feel comfortable', 'Decay removed carefully', 'Shade-matched filling, shaped and polished'] },
  { id: 'whitening', cat: 'Cosmetic', name: 'Teeth whitening', mins: 60, from: 350, icon: '☀', blurb: 'Professionally supervised whitening for a brighter smile.', steps: ['Suitability check and shade record', 'Custom-fitted trays made for you', 'Guided home whitening with follow-up'] },
  { id: 'bonding', cat: 'Cosmetic', name: 'Composite bonding', mins: 90, from: 280, icon: '◇', blurb: 'Reshape chips and gaps without drilling healthy tooth.', steps: ['Smile design consultation', 'Layered composite sculpted by hand', 'Polished to a natural finish'] },
  { id: 'aligners', cat: 'Orthodontics', name: 'Clear aligners', mins: 45, from: 150, icon: '≋', blurb: 'Discreet straightening with removable aligners.', steps: ['Digital scan — no messy impressions', 'Preview your planned result', 'Regular check-ins until complete'] },
  { id: 'emergency', cat: 'Urgent care', name: 'Emergency appointment', mins: 30, from: 85, icon: '✚', blurb: 'Same-day help for pain, swelling or a broken tooth.', steps: ['Call or book online for the earliest slot', 'Assessment and pain relief first', 'Clear plan for any follow-up'] },
];
const cats = ['All', ...Array.from(new Set(treatments.map((t) => t.cat)))];

function useOpenStatus() {
  const now = useNow(30000);
  const h = hours[now.getDay()];
  const t = now.getHours() + now.getMinutes() / 60;
  const open = !!h && t >= h[0] && t < h[1];
  let label = '';
  if (open) label = `Open now · until ${h![1]}:00`;
  else {
    for (let i = 0; i < 8; i++) {
      const d = (now.getDay() + i) % 7;
      const hh = hours[d];
      if (hh && (i > 0 || t < hh[0])) {
        label = `Closed · opens ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : dayNames[d]} at ${hh[0]}:00`;
        break;
      }
    }
  }
  return { open, label, today: now.getDay() };
}

function Booking({ open, onClose, preset }: { open: boolean; onClose: () => void; preset?: string }) {
  const [step, setStep] = useState(preset ? 1 : 0);
  const [tid, setTid] = useState(preset ?? '');
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState('');
  const [patient, setPatient] = useState<'new' | 'existing'>('new');
  const [f, setF] = useState({ name: '', phone: '', email: '', notes: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const days = useMemo(() => nextDays(14), []);
  const t = treatments.find((x) => x.id === tid);
  const slots = useMemo(() => {
    if (!day) return [];
    const h = hours[day.getDay()];
    return h ? slotsFor(day, h[0], h[1], 30, `lumen-${tid}`, 0.45) : [];
  }, [day, tid]);

  const next = () => {
    if (step === 2) {
      const x: Record<string, string> = {};
      if (!f.name.trim()) x.name = 'Please add your name';
      if (!phoneOk(f.phone)) x.phone = 'Please add a valid phone number';
      if (!emailOk(f.email)) x.email = 'Please add a valid email';
      setErr(x);
      if (Object.keys(x).length) return;
    }
    setStep(step + 1);
  };
  const can = [!!tid, !!day && !!time, true][step];

  return (
    <Modal open={open} onClose={onClose} label="Book an appointment">
      <div className="p-6 sm:p-8">
        <p className="text-2xl font-extrabold tracking-tight">Book an appointment</p>
        {step < 3 && (
          <div className="mt-4">
            <Stepper steps={['Treatment', 'Date & time', 'Your details']} current={step} />
          </div>
        )}
        <div className="mt-6 min-h-[280px]">
          {step === 0 && (
            <div role="radiogroup" aria-label="Treatment" className="grid gap-2 sm:grid-cols-2">
              {treatments.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={tid === x.id} onClick={() => setTid(x.id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${tid === x.id ? 'border-d-accent bg-d-accent/5' : 'border-d-line hover:border-d-accent/50'}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-d-accent2/40 text-lg text-d-accent">{x.icon}</span>
                  <span>
                    <span className="block font-semibold">{x.name}</span>
                    <span className="text-[12px] text-d-muted">{x.mins} min · from ${x.from}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="space-y-5">
              <DayPicker days={days} value={day} isClosed={(d) => !hours[d.getDay()]} onChange={(d) => { setDay(d); setTime(''); }} />
              {day ? <SlotPicker slots={slots} value={time} onChange={setTime} /> : <p className="text-sm text-d-muted">Choose a day to see open times. Closed on Sundays.</p>}
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <div role="radiogroup" aria-label="Patient type" className="flex gap-2">
                {(['new', 'existing'] as const).map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={patient === p} onClick={() => setPatient(p)} className={`flex-1 rounded-xl border py-3 text-[14px] font-semibold ${patient === p ? 'border-d-accent bg-d-accent text-d-onaccent' : 'border-d-line'}`}>
                    {p === 'new' ? 'New patient' : 'Existing patient'}
                  </button>
                ))}
              </div>
              <Field id="lu-name" label="Full name" value={f.name} error={err.name} autoComplete="name" onChange={(e) => setF({ ...f, name: e.target.value })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="lu-phone" label="Mobile" type="tel" value={f.phone} error={err.phone} autoComplete="tel" onChange={(e) => setF({ ...f, phone: e.target.value })} />
                <Field id="lu-email" label="Email" type="email" value={f.email} error={err.email} autoComplete="email" onChange={(e) => setF({ ...f, email: e.target.value })} />
              </div>
              <div>
                <label htmlFor="lu-notes" className="mb-1.5 block text-[13px] text-d-muted">Anything that would help us make you comfortable? (optional)</label>
                <textarea id="lu-notes" rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px] focus:border-d-accent focus:outline-none" />
              </div>
            </div>
          )}
          {step === 3 && t && day && (
            <div className="text-center" role="status">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-d-accent2 text-2xl text-d-fg">✓</div>
              <p className="mt-5 text-3xl font-extrabold tracking-tight">You’re booked in, {f.name.split(' ')[0]}.</p>
              <p className="mt-2 text-d-muted">
                {t.name} · {fmtDate(day)} at {time}
                <br />
                {patient === 'new' ? 'We’ll send a short new-patient form before your visit.' : 'Welcome back — see you soon.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => downloadIcs({ title: `Lumen Dental — ${t.name} (concept)`, start: atTime(day, time), minutes: t.mins, description: 'Concept demo booking' })} className="rounded-full border border-d-line px-5 py-2.5 text-sm font-semibold">
                  Add to calendar
                </button>
                <button type="button" onClick={onClose} className="rounded-full bg-d-accent px-5 py-2.5 text-sm font-semibold text-d-onaccent">Done</button>
              </div>
              <DemoNotice className="mt-6" />
            </div>
          )}
        </div>
        {step < 3 && (
          <div className="mt-6 flex items-center justify-between border-t border-d-line pt-5">
            <span className="text-[13px] text-d-muted">{t ? `${t.name} · ${t.mins} min` : 'Choose a treatment'}</span>
            <div className="flex gap-2">
              {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="rounded-full border border-d-line px-5 py-2.5 text-sm">Back</button>}
              <button type="button" disabled={!can} onClick={next} className="rounded-full bg-d-accent px-6 py-2.5 text-sm font-semibold text-d-onaccent disabled:opacity-40">
                {step === 2 ? 'Confirm' : 'Continue'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function ShadeGuide() {
  const [v, setV] = useState(40);
  const shade = `hsl(42, ${38 - v * 0.3}%, ${80 + v * 0.17}%)`;
  return (
    <div className="rounded-3xl bg-d-card p-6 shadow-[0_20px_60px_-30px_rgba(15,42,61,0.35)] md:p-8">
      <p className="text-lg font-bold">Whitening shade preview</p>
      <p className="mt-1 text-[13px] text-d-muted">Illustrative only — real results depend on your teeth and are discussed at consultation.</p>
      <svg viewBox="0 0 240 90" className="mx-auto mt-6 w-full max-w-sm" aria-hidden="true">
        <path d="M10 30 Q120 -5 230 30 Q120 100 10 30Z" fill="#E9A3A3" />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={30 + i * 23} y={i === 0 || i === 7 ? 28 : 24} width="20" height={i === 0 || i === 7 ? 22 : 28} rx="7" fill={shade} stroke="#d9cbb5" strokeWidth=".6" />
        ))}
      </svg>
      <label className="mt-6 block text-[13px] font-semibold">
        <span className="flex justify-between">
          <span>Natural</span>
          <span>Brighter</span>
        </span>
        <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} className="range mt-2 text-d-accent" aria-label="Shade preview" />
      </label>
    </div>
  );
}

export default function Lumen() {
  const status = useOpenStatus();
  const [cat, setCat] = useState('All');
  const [expanded, setExpanded] = useState<string>('');
  const [book, setBook] = useState<{ open: boolean; preset?: string; key: number }>({ open: false, key: 0 });
  const [faq, setFaq] = useState(0);
  const [menu, setMenu] = useState(false);
  const scrolled = useScrolled();
  const openBook = (preset?: string) => setBook((b) => ({ open: true, preset, key: b.key + 1 }));
  const nextSlot = useMemo(() => {
    for (const d of nextDays(7)) {
      const h = hours[d.getDay()];
      if (!h) continue;
      const s = slotsFor(d, h[0], h[1], 30, 'lumen-checkup', 0.45).find((x) => x.available);
      if (s) return `${d.toLocaleDateString(undefined, { weekday: 'short' })} · ${s.label}`;
    }
    return '';
  }, []);
  const links = [['treatments', 'Treatments'], ['new-patients', 'New patients'], ['hours', 'Hours'], ['faq', 'FAQ']];

  return (
    <div className="font-d-body">
      <header className={`sticky z-40 transition-all ${scrolled ? 'bg-d-bg/85 shadow-sm backdrop-blur' : ''}`} style={{ top: 'var(--bar, 0px)' }}>
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-2xl font-extrabold tracking-[-0.05em]">
            lumen<span className="text-d-accent">.</span>
          </button>
          <ul className="hidden gap-7 text-[14px] font-medium text-d-muted md:flex">
            {links.map(([id, l]) => (
              <li key={id}><button type="button" onClick={() => scrollToId(id)} className="hover:text-d-fg">{l}</button></li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => openBook()} className="rounded-full bg-d-accent px-5 py-2.5 text-[14px] font-semibold text-d-onaccent shadow-lg shadow-d-accent/25">Book online</button>
            <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="flex h-10 w-10 items-center justify-center rounded-full bg-d-card shadow-sm md:hidden">{menu ? '✕' : '☰'}</button>
          </div>
        </nav>
        {menu && (
          <ul className="mx-4 mb-3 rounded-2xl bg-d-card p-2 shadow-lg md:hidden">
            {links.map(([id, l]) => (
              <li key={id}><button type="button" onClick={() => { setMenu(false); scrollToId(id); }} className="block w-full rounded-xl px-4 py-3 text-left font-semibold hover:bg-d-bg">{l}</button></li>
            ))}
          </ul>
        )}
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:px-8 md:pt-16">
        <div>
          <span className={`inline-flex items-center gap-2 rounded-full bg-d-card px-4 py-2 text-[13px] font-semibold shadow-sm`} role="status">
            <span className={`h-2.5 w-2.5 rounded-full ${status.open ? 'bg-green-500' : 'bg-amber-500'}`} />
            {status.label}
          </span>
          <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5.2rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">
            Gentle, modern <span className="text-d-accent">dentistry.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-d-muted">
            Calm appointments, honest advice and clear prices — with online booking that takes less than a minute.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => openBook()} className="rounded-full bg-d-fg px-7 py-4 text-[15px] font-semibold text-d-bg">Book an appointment</button>
            <button type="button" onClick={() => scrollToId('treatments')} className="rounded-full bg-d-card px-7 py-4 text-[15px] font-semibold shadow-sm">Explore treatments</button>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-0 rounded-full" style={{ background: 'linear-gradient(135deg, rgb(var(--d-accent2)), rgb(var(--d-accent)))' }} />
          <svg viewBox="0 0 200 200" className="absolute inset-0" aria-hidden="true">
            <circle cx="100" cy="100" r="58" fill="#fff" opacity=".2" />
            <path d="M66 112 Q100 146 134 112" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
            <circle cx="80" cy="86" r="5" fill="#fff" />
            <circle cx="120" cy="86" r="5" fill="#fff" />
          </svg>
          <div className="absolute -left-2 bottom-8 rounded-2xl bg-d-card p-4 shadow-xl sm:-left-8">
            <p className="text-[12px] text-d-muted">Next available check-up</p>
            <p className="text-xl font-bold">{nextSlot || 'See booking'}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid gap-4 rounded-3xl bg-d-card p-6 shadow-sm sm:grid-cols-3 md:p-8">
          {[
            ['Unhurried appointments', 'Time to talk, ask questions and feel at ease.'],
            ['Clear prices first', 'You know the cost before any treatment begins.'],
            ['Evenings & Saturdays', 'Late Thursdays and Saturday mornings.'],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="font-bold">{k}</p>
              <p className="mt-1 text-[14px] text-d-muted">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="treatments" className="mx-auto max-w-6xl px-5 py-24 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="text-[clamp(2.2rem,4.5vw,3.4rem)] font-extrabold tracking-[-0.04em]">Treatments, explained</h2>
            <p className="mt-2 text-d-muted">Tap any treatment to see exactly what happens.</p>
          </div>
          <div role="group" aria-label="Filter treatments" className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-[13px] font-semibold ${cat === c ? 'bg-d-fg text-d-bg' : 'bg-d-card shadow-sm'}`}>{c}</button>
            ))}
          </div>
        </div>
        <div className="mt-10 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {treatments.filter((t) => cat === 'All' || t.cat === cat).map((t) => {
            const on = expanded === t.id;
            return (
              <article key={t.id} className="rounded-3xl bg-d-card p-6 shadow-sm transition-shadow hover:shadow-lg animate-[fadeUp_0.5s_ease_backwards]">
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-d-accent2/40 text-xl text-d-accent">{t.icon}</span>
                  <span className="rounded-full bg-d-bg px-3 py-1 text-[11px] font-semibold text-d-muted">{t.cat}</span>
                </div>
                <h3 className="mt-5 text-xl font-bold">{t.name}</h3>
                <p className="mt-1 text-[14px] text-d-muted">{t.blurb}</p>
                <p className="mt-3 text-[13px] font-semibold">{t.mins} min · from ${t.from}</p>
                <div className={`grid transition-[grid-template-rows] duration-500 ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <ol className="overflow-hidden" id={`tr-${t.id}`}>
                    {t.steps.map((s, i) => (
                      <li key={s} className="mt-3 flex gap-3 text-[14px]">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-d-accent text-[11px] font-bold text-d-onaccent">{i + 1}</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="mt-5 flex gap-2">
                  <button type="button" aria-expanded={on} aria-controls={`tr-${t.id}`} onClick={() => setExpanded(on ? '' : t.id)} className="flex-1 rounded-full border border-d-line py-2.5 text-[13px] font-semibold">
                    {on ? 'Hide steps' : 'What happens?'}
                  </button>
                  <button type="button" onClick={() => openBook(t.id)} className="flex-1 rounded-full bg-d-accent py-2.5 text-[13px] font-semibold text-d-onaccent">Book</button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-4 text-[12px] text-d-muted">Sample prices for this concept.</p>
      </section>

      <section id="new-patients" className="bg-d-fg text-d-bg">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1fr_1fr] md:px-8">
          <div>
            <h2 className="text-[clamp(2.2rem,4.5vw,3.4rem)] font-extrabold tracking-[-0.04em]">Your first visit</h2>
            <p className="mt-3 max-w-md opacity-70">Nervous about the dentist? You are not alone. Here is exactly what to expect — no surprises.</p>
            <ol className="mt-10 space-y-6">
              {[
                ['Book online', 'Choose a time that suits you and tell us anything that would help you feel comfortable.'],
                ['A relaxed welcome', 'We start with a conversation, not a drill. You are always in control and can pause at any time.'],
                ['A clear plan', 'If you need treatment, you get options, timings and prices in writing before anything happens.'],
              ].map(([k, v], i) => (
                <li key={k} className="flex gap-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-d-accent2 font-bold text-d-fg">{i + 1}</span>
                  <span>
                    <span className="block text-lg font-bold">{k}</span>
                    <span className="text-[15px] opacity-70">{v}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="text-d-fg">
            <ShadeGuide />
          </div>
        </div>
      </section>

      <section id="hours" className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-2 md:px-8">
        <div>
          <h2 className="text-[clamp(2.2rem,4.5vw,3.4rem)] font-extrabold tracking-[-0.04em]">Opening hours</h2>
          <p className={`mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold ${status.open ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
            <span className={`h-2 w-2 rounded-full ${status.open ? 'bg-green-500' : 'bg-amber-500'}`} /> {status.label}
          </p>
          <p className="mt-4 text-[14px] text-d-muted">Status updates live from your device’s clock. Concept clinic — fictional location.</p>
        </div>
        <table className="w-full overflow-hidden rounded-3xl bg-d-card text-[15px] shadow-sm">
          <tbody>
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <tr key={d} className={`border-b border-d-line last:border-0 ${d === status.today ? 'bg-d-accent/5 font-bold text-d-accent' : ''}`}>
                <td className="px-6 py-3.5">{dayNames[d]}</td>
                <td className="px-6 py-3.5 text-right tabular-nums">{hours[d] ? `${hours[d]![0]}:00 – ${hours[d]![1]}:00` : 'Closed'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 pb-24 md:px-8">
        <h2 className="text-center text-[clamp(2.2rem,4.5vw,3.4rem)] font-extrabold tracking-[-0.04em]">Good questions</h2>
        <div className="mt-10 space-y-3">
          {[
            ['Do you see nervous patients?', 'Yes. Tell us when you book and we will plan a longer, slower appointment with plenty of breaks.'],
            ['How do I know what treatment will cost?', 'You always receive a written plan with prices before any treatment begins.'],
            ['Can I book for my children?', 'Of course — choose “Check-up & clean” and add their name in the notes.'],
            ['What if I need to cancel?', 'Just let us know as early as you can so we can offer the slot to someone else.'],
          ].map(([q, a], i) => (
            <div key={q} className="rounded-2xl bg-d-card shadow-sm">
              <button type="button" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-bold">
                {q}
                <span className={`text-xl text-d-accent transition-transform ${faq === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              {faq === i && <p className="px-6 pb-5 text-d-muted">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-d-line bg-d-card">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-5 py-10 md:flex-row md:items-center md:px-8">
          <p className="text-2xl font-extrabold tracking-[-0.05em]">lumen<span className="text-d-accent">.</span> <span className="text-[14px] font-medium text-d-muted">Dental Studio</span></p>
          <p className="text-[13px] text-d-muted">A concept website by Arden Studio. Lumen Dental Studio is not a real clinic and gives no medical advice.</p>
        </div>
      </footer>

      <Booking key={book.key} open={book.open} preset={book.preset} onClose={() => setBook((b) => ({ ...b, open: false }))} />
    </div>
  );
}
