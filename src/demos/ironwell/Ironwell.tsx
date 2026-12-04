import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DemoNotice, emailOk, Field, Modal, phoneOk, scrollToId, seeded, useScrolled } from '../shared/ui';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const types = ['All', 'Strength', 'HIIT', 'Boxing', 'Mobility', 'Cycle'] as const;
type CType = Exclude<(typeof types)[number], 'All'>;

type Klass = { id: string; day: number; time: string; name: string; type: CType; coach: string; mins: number; level: 1 | 2 | 3; cap: number; booked: number };

const template: { time: string; name: string; type: CType; coach: string; mins: number; level: 1 | 2 | 3; days: number[] }[] = [
  { time: '06:00', name: 'Engine HIIT', type: 'HIIT', coach: 'Dara', mins: 45, level: 3, days: [0, 2, 4] },
  { time: '06:30', name: 'Power Cycle', type: 'Cycle', coach: 'Leo', mins: 45, level: 2, days: [1, 3] },
  { time: '07:30', name: 'Barbell Strength', type: 'Strength', coach: 'Sam', mins: 60, level: 2, days: [0, 1, 3, 4] },
  { time: '09:00', name: 'Mobility Flow', type: 'Mobility', coach: 'Mira', mins: 50, level: 1, days: [0, 2, 4, 5, 6] },
  { time: '12:15', name: 'Lunch Express HIIT', type: 'HIIT', coach: 'Dara', mins: 30, level: 2, days: [0, 1, 2, 3, 4] },
  { time: '17:30', name: 'Fight Club Boxing', type: 'Boxing', coach: 'Kofi', mins: 60, level: 3, days: [0, 2, 4] },
  { time: '18:00', name: 'Strength Foundations', type: 'Strength', coach: 'Sam', mins: 60, level: 1, days: [1, 3] },
  { time: '18:30', name: 'Rhythm Ride', type: 'Cycle', coach: 'Leo', mins: 45, level: 2, days: [0, 2, 4] },
  { time: '19:30', name: 'Recovery & Stretch', type: 'Mobility', coach: 'Mira', mins: 40, level: 1, days: [0, 1, 2, 3] },
  { time: '10:00', name: 'Saturday Smash', type: 'HIIT', coach: 'Dara', mins: 60, level: 3, days: [5] },
  { time: '11:15', name: 'Boxing Technique', type: 'Boxing', coach: 'Kofi', mins: 60, level: 2, days: [5, 6] },
  { time: '10:30', name: 'Sunday Strength', type: 'Strength', coach: 'Sam', mins: 60, level: 2, days: [6] },
];

const schedule: Klass[] = template
  .flatMap((t) =>
    t.days.map((d) => {
      const r = seeded(`${t.name}-${d}`);
      const cap = t.type === 'Cycle' ? 20 : t.type === 'Boxing' ? 14 : 16;
      return { ...t, id: `${t.name}-${d}`, day: d, cap, booked: Math.min(cap, Math.floor(r() * (cap + 3))) };
    }),
  )
  .sort((a, b) => a.time.localeCompare(b.time));

const coaches = [
  { name: 'Sam', role: 'Head of Strength', spec: 'Barbell technique, powerlifting' },
  { name: 'Dara', role: 'Conditioning Coach', spec: 'HIIT, metabolic conditioning' },
  { name: 'Kofi', role: 'Boxing Coach', spec: 'Pad work, footwork, fight fitness' },
  { name: 'Mira', role: 'Mobility Coach', spec: 'Yoga-based mobility, recovery' },
];

const plans = [
  { id: 'essential', name: 'Essential', m: 49, perks: ['Open gym access', '4 classes per month', 'Locker & towel service', 'Induction session'] },
  { id: 'performance', name: 'Performance', m: 89, perks: ['Unlimited open gym', 'Unlimited classes', 'Quarterly progress check-in', 'Recovery zone access'], hot: true },
  { id: 'elite', name: 'Elite', m: 159, perks: ['Everything in Performance', '2 PT sessions per month', 'Personal programme', 'Guest passes'] },
];

const STORE = 'ironwell-concept-reservations';
const loadRes = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '[]');
  } catch {
    return [];
  }
};

function Intensity({ level }: { level: number }) {
  return (
    <span className="flex items-end gap-0.5" aria-label={`Intensity ${level} of 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`w-1.5 ${i <= level ? 'bg-d-accent' : 'bg-d-line'}`} style={{ height: 5 + i * 4 }} />
      ))}
    </span>
  );
}

function Finder({ onPick }: { onPick: (plan: string) => void }) {
  const qs = [
    { q: 'What’s your main goal?', a: ['Build strength', 'Get fitter & leaner', 'Learn to box', 'Move better'] },
    { q: 'How often can you train?', a: ['1–2× a week', '3–4× a week', '5+ times a week'] },
    { q: 'Do you want coaching?', a: ['I train alone', 'Classes are enough', 'I want a personal plan'] },
  ];
  const [ans, setAns] = useState<number[]>([]);
  const step = ans.length;
  const rec = useMemo(() => {
    if (ans.length < 3) return null;
    if (ans[2] === 2) return plans[2];
    if (ans[1] === 0 && ans[2] === 0) return plans[0];
    return plans[1];
  }, [ans]);

  return (
    <div className="rounded-2xl border border-d-line bg-d-card p-6 md:p-8">
      <div className="flex items-center justify-between">
        <p className="font-d-display text-2xl uppercase">Plan finder</p>
        <span className="text-[12px] text-d-muted">{Math.min(step + 1, 3)} / 3</span>
      </div>
      <div className="mt-3 h-1 bg-d-line">
        <div className="h-1 bg-d-accent transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }} />
      </div>
      {!rec ? (
        <div key={step} className="mt-6 animate-[fadeUp_0.5s_ease_backwards]">
          <p className="text-lg font-semibold">{qs[step].q}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {qs[step].a.map((a, i) => (
              <button key={a} type="button" onClick={() => setAns([...ans, i])} className="rounded-lg border border-d-line px-4 py-3 text-left text-[15px] transition-colors hover:border-d-accent hover:text-d-accent">
                {a}
              </button>
            ))}
          </div>
          {step > 0 && (
            <button type="button" onClick={() => setAns(ans.slice(0, -1))} className="mt-4 text-[13px] text-d-muted underline">
              Back
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 animate-[fadeUp_0.5s_ease_backwards]" role="status">
          <p className="text-[13px] uppercase tracking-[0.2em] text-d-muted">We recommend</p>
          <p className="mt-1 font-d-display text-5xl uppercase text-d-accent">{rec.name}</p>
          <p className="mt-2 text-d-muted">{rec.perks.slice(0, 2).join(' · ')}</p>
          <div className="mt-5 flex gap-3">
            <button type="button" onClick={() => onPick(rec.id)} className="rounded-full bg-d-accent px-5 py-2.5 text-sm font-bold uppercase text-d-onaccent">
              Start with {rec.name}
            </button>
            <button type="button" onClick={() => setAns([])} className="rounded-full border border-d-line px-5 py-2.5 text-sm">
              Retake
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Join({ open, onClose, plan }: { open: boolean; onClose: () => void; plan: string }) {
  const [f, setF] = useState({ name: '', email: '', phone: '', plan, start: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = 'Required';
    if (!emailOk(f.email)) x.email = 'Enter a valid email';
    if (!phoneOk(f.phone)) x.phone = 'Enter a valid phone';
    if (!f.start) x.start = 'Pick a start date';
    setErr(x);
    if (!Object.keys(x).length) setDone(true);
  };
  const minDate = new Date().toISOString().slice(0, 10);
  return (
    <Modal open={open} onClose={onClose} label="Start your free trial">
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="py-6 text-center" role="status">
            <p className="font-d-display text-5xl uppercase text-d-accent">You’re in.</p>
            <p className="mt-3 text-d-muted">
              Trial requested for {f.name.split(' ')[0]} on the {plans.find((p) => p.id === f.plan)?.name} plan, starting {new Date(f.start).toLocaleDateString()}.
            </p>
            <DemoNotice className="mt-6 text-left" />
            <button type="button" onClick={onClose} className="mt-6 rounded-full bg-d-accent px-6 py-3 text-sm font-bold uppercase text-d-onaccent">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <p className="font-d-display text-4xl uppercase">Free 3-day trial</p>
            <p className="text-[14px] text-d-muted">Try the club before you commit. No payment needed.</p>
            <Field id="iw-name" label="Full name" value={f.name} error={err.name} autoComplete="name" onChange={(e) => setF({ ...f, name: e.target.value })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="iw-email" label="Email" type="email" value={f.email} error={err.email} autoComplete="email" onChange={(e) => setF({ ...f, email: e.target.value })} />
              <Field id="iw-phone" label="Phone" type="tel" value={f.phone} error={err.phone} autoComplete="tel" onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="iw-plan" className="mb-1.5 block text-[13px] text-d-muted">Membership</label>
                <select id="iw-plan" value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px]">
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <Field id="iw-start" label="Start date" type="date" min={minDate} value={f.start} error={err.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
            </div>
            <button type="submit" className="w-full rounded-full bg-d-accent py-3.5 text-sm font-bold uppercase tracking-wider text-d-onaccent">
              Claim free trial
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}

export default function Ironwell() {
  const todayIdx = (new Date().getDay() + 6) % 7;
  const [day, setDay] = useState(todayIdx);
  const [type, setType] = useState<(typeof types)[number]>('All');
  const [res, setRes] = useState<string[]>(loadRes);
  const [annual, setAnnual] = useState(false);
  const [join, setJoin] = useState({ open: false, plan: 'performance', key: 0 });
  const [mine, setMine] = useState(false);
  const [menu, setMenu] = useState(false);
  const scrolled = useScrolled();

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(res));
    } catch {
      /* storage unavailable — reservations stay in memory */
    }
  }, [res]);

  const list = schedule.filter((k) => k.day === day && (type === 'All' || k.type === type));
  const toggle = (id: string) => setRes((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));
  const openJoin = (plan = 'performance') => setJoin((j) => ({ open: true, plan, key: j.key + 1 }));
  const myClasses = schedule.filter((k) => res.includes(k.id));
  const links = [['timetable', 'Timetable'], ['plans', 'Memberships'], ['coaches', 'Coaches']];

  return (
    <div className="font-d-body">
      <header className={`sticky z-40 border-b transition-colors ${scrolled ? 'border-d-line bg-d-bg/90 backdrop-blur' : 'border-transparent'}`} style={{ top: 'var(--bar, 0px)' }}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-d-display text-2xl tracking-wide">
            IRON<span className="text-d-accent">WELL</span>
          </button>
          <ul className="hidden gap-8 text-[13px] font-semibold uppercase tracking-[0.14em] md:flex">
            {links.map(([id, l]) => (
              <li key={id}>
                <button type="button" onClick={() => scrollToId(id)} className="hover:text-d-accent">{l}</button>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMine(true)} className="hidden rounded-full border border-d-line px-4 py-2 text-[13px] font-semibold sm:block">
              My classes <span className="ml-1 rounded-full bg-d-accent px-2 text-d-onaccent">{res.length}</span>
            </button>
            <button type="button" onClick={() => openJoin()} className="rounded-full bg-d-accent px-5 py-2.5 text-[13px] font-bold uppercase tracking-wider text-d-onaccent">
              Free trial
            </button>
            <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="flex h-10 w-10 items-center justify-center rounded-full border border-d-line md:hidden">
              {menu ? '✕' : '☰'}
            </button>
          </div>
        </nav>
        {menu && (
          <ul className="border-t border-d-line bg-d-bg px-5 py-2 md:hidden">
            {[...links, ['mine', 'My classes']].map(([id, l]) => (
              <li key={id}>
                <button type="button" onClick={() => { setMenu(false); if (id === 'mine') setMine(true); else scrollToId(id); }} className="block w-full py-3 text-left font-d-display text-3xl uppercase">
                  {l}
                </button>
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(rgb(var(--d-fg)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--d-fg)) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-12 md:px-8 md:pb-24 md:pt-20">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-d-line px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.2em]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-d-accent" /> Premium performance club
          </p>
          <h1 className="font-d-display text-[clamp(4rem,15vw,13rem)] uppercase leading-[0.85]">
            Train
            <br />
            with <span className="inline-block bg-d-accent px-3 pt-[0.06em] leading-[0.92] text-d-onaccent">intent.</span>
          </h1>
          <div className="mt-12 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <p className="max-w-lg text-lg text-d-muted">
              Coached classes, serious equipment and a community that shows up. Built for people who want results — not just a membership card.
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => openJoin()} className="rounded-full bg-d-accent px-7 py-4 text-sm font-bold uppercase tracking-wider text-d-onaccent">
                Book a free trial
              </button>
              <button type="button" onClick={() => scrollToId('timetable')} className="rounded-full border border-d-fg/30 px-7 py-4 text-sm font-bold uppercase tracking-wider hover:border-d-fg">
                View timetable
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden bg-d-accent py-4 text-d-onaccent" aria-hidden="true">
        <div className="flex w-max animate-marquee font-d-display text-3xl uppercase tracking-wide">
          {[0, 1].map((k) => (
            <span key={k} className="flex">
              {['Strength', 'Conditioning', 'Boxing', 'Mobility', 'Cycle', 'Recovery', 'Strength', 'Conditioning', 'Boxing', 'Mobility'].map((w, i) => (
                <span key={i} className="px-6">{w} ✦</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Timetable */}
      <section id="timetable" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-d-display text-[clamp(3rem,7vw,5.5rem)] uppercase leading-none">Timetable</h2>
            <p className="mt-3 text-d-muted">Reserve your spot — reservations are saved on this device for the demo.</p>
          </div>
          <div role="tablist" aria-label="Day" className="no-scrollbar flex gap-1 overflow-x-auto">
            {days.map((d, i) => (
              <button
                key={d}
                role="tab"
                aria-selected={day === i}
                type="button"
                onClick={() => setDay(i)}
                className={`min-w-[52px] rounded-lg px-3 py-2.5 text-[13px] font-bold uppercase ${day === i ? 'bg-d-fg text-d-bg' : 'text-d-muted hover:text-d-fg'}`}
              >
                {d}
                {i === todayIdx && <span className="block text-[9px] font-normal tracking-wider">Today</span>}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Filter by discipline" className="mt-8 flex flex-wrap gap-2">
          {types.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`rounded-full border px-4 py-1.5 text-[13px] ${type === t ? 'border-d-accent text-d-accent' : 'border-d-line text-d-muted hover:text-d-fg'}`}>
              {t}
            </button>
          ))}
        </div>

        <ul className="mt-8 divide-y divide-d-line border-y border-d-line">
          {list.length === 0 && <li className="py-10 text-center text-d-muted">No {type.toLowerCase()} classes on {days[day]}. Try another day.</li>}
          {list.map((k) => {
            const mineOn = res.includes(k.id);
            const taken = k.booked + (mineOn ? 1 : 0);
            const full = taken >= k.cap && !mineOn;
            return (
              <li key={k.id} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 py-5 md:grid-cols-[90px_1.5fr_1fr_120px_140px] md:gap-6">
                <span className="font-d-display text-2xl tabular-nums md:text-3xl">{k.time}</span>
                <div>
                  <p className="font-semibold uppercase tracking-wide">{k.name}</p>
                  <p className="text-[13px] text-d-muted">
                    {k.type} · {k.mins} min · Coach {k.coach}
                  </p>
                </div>
                <div className="hidden items-center gap-3 md:flex">
                  <Intensity level={k.level} />
                  <span className="text-[12px] uppercase tracking-wider text-d-muted">{['', 'All levels', 'Intermediate', 'Advanced'][k.level]}</span>
                </div>
                <span className={`hidden text-[13px] md:block ${full ? 'text-d-muted' : ''}`}>
                  {Math.max(0, k.cap - taken)} / {k.cap} spots
                </span>
                <button
                  type="button"
                  disabled={full}
                  onClick={() => toggle(k.id)}
                  aria-pressed={mineOn}
                  className={`rounded-full px-4 py-2.5 text-[12px] font-bold uppercase tracking-wider transition-colors ${
                    mineOn ? 'bg-d-accent text-d-onaccent' : full ? 'cursor-not-allowed border border-d-line text-d-muted' : 'border border-d-fg/40 hover:border-d-accent hover:text-d-accent'
                  }`}
                >
                  {mineOn ? 'Reserved ✓' : full ? 'Full' : 'Reserve'}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Plans */}
      <section id="plans" className="border-t border-d-line bg-d-card">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="font-d-display text-[clamp(3rem,7vw,5.5rem)] uppercase leading-none">Memberships</h2>
              <p className="mt-3 max-w-md text-d-muted">Not sure which fits? Answer three quick questions.</p>
              <div className="mt-8">
                <Finder onPick={(p) => openJoin(p)} />
              </div>
            </div>
            <div>
              <div className="mb-6 flex items-center gap-3" role="group" aria-label="Billing period">
                <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)} className={`rounded-full px-4 py-2 text-[13px] font-bold uppercase ${!annual ? 'bg-d-fg text-d-bg' : 'text-d-muted'}`}>
                  Monthly
                </button>
                <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)} className={`rounded-full px-4 py-2 text-[13px] font-bold uppercase ${annual ? 'bg-d-fg text-d-bg' : 'text-d-muted'}`}>
                  Annual <span className="ml-1 text-d-accent">−2 months</span>
                </button>
              </div>
              <div className="grid gap-4">
                {plans.map((p) => (
                  <div key={p.id} className={`relative rounded-2xl border p-6 ${p.hot ? 'border-d-accent' : 'border-d-line'}`}>
                    {p.hot && <span className="absolute -top-3 right-6 rounded-full bg-d-accent px-3 py-1 text-[11px] font-bold uppercase text-d-onaccent">Most popular</span>}
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="font-d-display text-3xl uppercase">{p.name}</p>
                        <ul className="mt-3 grid gap-x-6 gap-y-1 text-[14px] text-d-muted sm:grid-cols-2">
                          {p.perks.map((x) => (
                            <li key={x}>
                              <span className="text-d-accent">✓</span> {x}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="text-right">
                        <p className="font-d-display text-5xl tabular-nums">${annual ? p.m * 10 : p.m}</p>
                        <p className="text-[12px] uppercase text-d-muted">{annual ? 'per year' : 'per month'}</p>
                        <button type="button" onClick={() => openJoin(p.id)} className="mt-3 rounded-full bg-d-fg px-5 py-2 text-[12px] font-bold uppercase text-d-bg hover:bg-d-accent">
                          Choose
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] text-d-muted">Sample pricing for this concept.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Coaches */}
      <section id="coaches" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <h2 className="font-d-display text-[clamp(3rem,7vw,5.5rem)] uppercase leading-none">Coaches</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {coaches.map((c) => (
            <article key={c.name} className="group relative overflow-hidden rounded-2xl border border-d-line p-6 transition-colors hover:border-d-accent">
              <div className="font-d-display text-[7rem] leading-none text-d-line transition-colors group-hover:text-d-accent">{c.name[0]}</div>
              <p className="mt-6 font-d-display text-3xl uppercase">{c.name}</p>
              <p className="text-[13px] font-semibold uppercase tracking-wider text-d-accent">{c.role}</p>
              <p className="mt-2 text-[14px] text-d-muted">{c.spec}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-[12px] text-d-muted">Coaches are fictional characters for this concept.</p>
      </section>

      <footer className="border-t border-d-line">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-14 md:flex-row md:items-end md:px-8">
          <p className="font-d-display text-[clamp(3rem,10vw,8rem)] uppercase leading-none">
            Iron<span className="text-d-accent">well</span>
          </p>
          <p className="max-w-xs text-[13px] text-d-muted">A concept website by Arden Studio. Ironwell is not a real business.</p>
        </div>
      </footer>

      <Join key={join.key} open={join.open} plan={join.plan} onClose={() => setJoin((j) => ({ ...j, open: false }))} />

      <Modal open={mine} onClose={() => setMine(false)} label="My reserved classes">
        <div className="p-6 sm:p-8">
          <p className="font-d-display text-4xl uppercase">My classes</p>
          {myClasses.length === 0 ? (
            <p className="mt-4 text-d-muted">No reservations yet. Pick a class from the timetable.</p>
          ) : (
            <ul className="mt-6 divide-y divide-d-line">
              {myClasses.map((k) => (
                <li key={k.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-semibold uppercase">{k.name}</p>
                    <p className="text-[13px] text-d-muted">{days[k.day]} · {k.time} · {k.mins} min</p>
                  </div>
                  <button type="button" onClick={() => toggle(k.id)} className="rounded-full border border-d-line px-4 py-2 text-[12px] font-bold uppercase hover:border-d-accent">
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
          <DemoNotice className="mt-6" />
        </div>
      </Modal>
    </div>
  );
}
