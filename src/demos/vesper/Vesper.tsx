import { useMemo, useState, type FormEvent } from 'react';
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

type Diet = 'V' | 'VG' | 'GF';
type Dish = { course: string; name: string; desc: string; price: number; diet: Diet[] };
const courses = ['Snacks', 'Starters', 'Mains', 'Desserts'];
const menu: Dish[] = [
  { course: 'Snacks', name: 'Smoked butter brioche', desc: 'Cultured butter, sea salt, chive oil', price: 9, diet: ['V'] },
  { course: 'Snacks', name: 'Oyster, green apple', desc: 'Dill, shallot vinegar, frozen cucumber', price: 6, diet: ['GF'] },
  { course: 'Snacks', name: 'Heritage beetroot tartlet', desc: 'Whipped cashew, horseradish, rye crumb', price: 8, diet: ['V', 'VG'] },
  { course: 'Starters', name: 'Hand-dived scallop', desc: 'Cauliflower, brown butter, golden raisin', price: 21, diet: ['GF'] },
  { course: 'Starters', name: 'Charred leek', desc: 'Hazelnut, aged parmesan, truffle emulsion', price: 16, diet: ['V', 'GF'] },
  { course: 'Starters', name: 'Celeriac carpaccio', desc: 'Pickled walnut, apple, mustard leaf', price: 15, diet: ['V', 'VG', 'GF'] },
  { course: 'Starters', name: 'Duck liver parfait', desc: 'Madeira jelly, toasted brioche', price: 18, diet: [] },
  { course: 'Mains', name: 'Aged beef sirloin', desc: 'Smoked bone marrow, onion, red wine jus', price: 46, diet: ['GF'] },
  { course: 'Mains', name: 'Turbot on the bone', desc: 'Mussels, sea herbs, champagne sauce', price: 48, diet: ['GF'] },
  { course: 'Mains', name: 'Wild mushroom risotto', desc: 'Ceps, aged parmesan, thyme', price: 32, diet: ['V', 'GF'] },
  { course: 'Mains', name: 'Roast squash, miso glaze', desc: 'Black garlic, toasted seeds, pickled shallot', price: 29, diet: ['V', 'VG', 'GF'] },
  { course: 'Desserts', name: 'Dark chocolate crémeux', desc: 'Salted caramel, cocoa nib tuile', price: 14, diet: ['V'] },
  { course: 'Desserts', name: 'Poached pear', desc: 'Spiced red wine, vanilla oat cream', price: 13, diet: ['V', 'VG', 'GF'] },
  { course: 'Desserts', name: 'Burnt honey tart', desc: 'Crème fraîche, bee pollen', price: 13, diet: ['V'] },
];
const tasting = [
  ['Amuse', 'Oyster, green apple, dill'],
  ['Bread', 'Smoked butter brioche'],
  ['First', 'Celeriac, pickled walnut'],
  ['Sea', 'Hand-dived scallop, brown butter'],
  ['Land', 'Aged beef, bone marrow, onion'],
  ['Pre-dessert', 'Buttermilk, rhubarb, rose'],
  ['Dessert', 'Dark chocolate, salted caramel'],
];
const dietLabel: Record<Diet, string> = { V: 'Vegetarian', VG: 'Vegan', GF: 'Gluten-free' };
const closed = (d: Date) => d.getDay() === 1 || d.getDay() === 2; // Mon & Tue

function Reserve({ open, onClose, toPrivate }: { open: boolean; onClose: () => void; toPrivate: () => void }) {
  const [step, setStep] = useState(0);
  const [party, setParty] = useState(2);
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState('');
  const [f, setF] = useState({ name: '', email: '', phone: '', occasion: '', notes: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const days = useMemo(() => nextDays(28), []);
  const slots = useMemo(() => (day ? slotsFor(day, 18, 22, 15, `vesper-${party}`, 0.3 + party * 0.06) : []), [day, party]);
  const next = () => {
    if (step === 1) {
      const x: Record<string, string> = {};
      if (!f.name.trim()) x.name = 'Required';
      if (!emailOk(f.email)) x.email = 'Enter a valid email';
      if (!phoneOk(f.phone)) x.phone = 'Enter a valid phone';
      setErr(x);
      if (Object.keys(x).length) return;
    }
    setStep(step + 1);
  };
  return (
    <Modal open={open} onClose={onClose} label="Reserve a table">
      <div className="p-6 sm:p-8">
        <p className="font-d-display text-3xl italic">Reserve a table</p>
        {step < 2 && <div className="mt-4"><Stepper steps={['Table', 'Your details']} current={step} /></div>}
        <div className="mt-6 min-h-[300px]">
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <p className="mb-2 text-[12px] uppercase tracking-[0.2em] text-d-muted">Guests</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Party size">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={party === n} onClick={() => { setParty(n); setTime(''); }} className={`h-11 w-11 rounded-full border text-[15px] ${party === n ? 'border-d-accent bg-d-accent text-d-onaccent' : 'border-d-line hover:border-d-fg'}`}>
                      {n}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[13px] text-d-muted">
                  Nine or more?{' '}
                  <button type="button" onClick={toPrivate} className="text-d-accent underline">Enquire about private dining</button>
                </p>
              </div>
              <div>
                <p className="mb-2 text-[12px] uppercase tracking-[0.2em] text-d-muted">Date</p>
                <DayPicker days={days} value={day} isClosed={closed} onChange={(d) => { setDay(d); setTime(''); }} />
              </div>
              {day ? <SlotPicker slots={slots} value={time} onChange={setTime} /> : <p className="text-sm text-d-muted">Dinner Wednesday to Sunday, from 18:00.</p>}
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <Field id="ve-name" label="Name" value={f.name} error={err.name} autoComplete="name" onChange={(e) => setF({ ...f, name: e.target.value })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="ve-email" label="Email" type="email" value={f.email} error={err.email} autoComplete="email" onChange={(e) => setF({ ...f, email: e.target.value })} />
                <Field id="ve-phone" label="Phone" type="tel" value={f.phone} error={err.phone} autoComplete="tel" onChange={(e) => setF({ ...f, phone: e.target.value })} />
              </div>
              <div>
                <label htmlFor="ve-occ" className="mb-1.5 block text-[13px] text-d-muted">Occasion (optional)</label>
                <select id="ve-occ" value={f.occasion} onChange={(e) => setF({ ...f, occasion: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px]">
                  <option value="">None</option>
                  {['Birthday', 'Anniversary', 'Date night', 'Business dinner', 'Celebration'].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="ve-notes" className="mb-1.5 block text-[13px] text-d-muted">Dietary requirements or requests</label>
                <textarea id="ve-notes" rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px] focus:border-d-accent focus:outline-none" />
              </div>
            </div>
          )}
          {step === 2 && day && (
            <div className="text-center" role="status">
              <p className="font-d-display text-5xl italic text-d-accent">Until then.</p>
              <p className="mt-4 text-d-muted">
                A table for {party} on {fmtDate(day)} at {time}
                {f.occasion && <> · {f.occasion}</>}
                <br />
                in the name of {f.name}.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => downloadIcs({ title: `Dinner at Vesper (concept) — ${party} guests`, start: atTime(day, time), minutes: 150, description: f.occasion || 'Dinner' })} className="rounded-full border border-d-line px-5 py-2.5 text-sm">Add to calendar</button>
                <button type="button" onClick={onClose} className="rounded-full bg-d-accent px-5 py-2.5 text-sm text-d-onaccent">Done</button>
              </div>
              <DemoNotice className="mt-6" />
            </div>
          )}
        </div>
        {step < 2 && (
          <div className="mt-6 flex items-center justify-between border-t border-d-line pt-5">
            <span className="text-[13px] text-d-muted">{day && time ? `${party} guests · ${day.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · ${time}` : `${party} guests`}</span>
            <div className="flex gap-2">
              {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="rounded-full border border-d-line px-5 py-2.5 text-sm">Back</button>}
              <button type="button" disabled={step === 0 && !(day && time)} onClick={next} className="rounded-full bg-d-accent px-6 py-2.5 text-sm text-d-onaccent disabled:opacity-40">
                {step === 1 ? 'Confirm reservation' : 'Continue'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function PrivateDining() {
  const [f, setF] = useState({ name: '', email: '', date: '', guests: '12', message: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = 'Required';
    if (!emailOk(f.email)) x.email = 'Enter a valid email';
    if (!f.date) x.date = 'Choose a date';
    setErr(x);
    if (!Object.keys(x).length) setSent(true);
  };
  if (sent)
    return (
      <div role="status" className="rounded-2xl border border-d-accent/40 p-8">
        <p className="font-d-display text-3xl italic text-d-accent">Thank you, {f.name.split(' ')[0]}.</p>
        <p className="mt-2 text-d-muted">Your private dining enquiry for {f.guests} guests has been noted.</p>
        <DemoNotice className="mt-5" />
      </div>
    );
  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-d-line bg-d-card p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pd-name" label="Name" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Field id="pd-email" label="Email" type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field id="pd-date" label="Preferred date" type="date" min={new Date().toISOString().slice(0, 10)} value={f.date} error={err.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        <div>
          <label htmlFor="pd-guests" className="mb-1.5 block text-[13px] text-d-muted">Guests</label>
          <select id="pd-guests" value={f.guests} onChange={(e) => setF({ ...f, guests: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px]">
            {['9–12', '12', '13–18', '19–24', 'Full buyout'].map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="pd-msg" className="mb-1.5 block text-[13px] text-d-muted">Tell us about the occasion</label>
        <textarea id="pd-msg" rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px] focus:border-d-accent focus:outline-none" />
      </div>
      <button type="submit" className="w-full rounded-full bg-d-accent py-3.5 text-[13px] uppercase tracking-[0.2em] text-d-onaccent">Send enquiry</button>
    </form>
  );
}

export default function Vesper() {
  const [course, setCourse] = useState('Starters');
  const [diet, setDiet] = useState<Diet[]>([]);
  const [q, setQ] = useState('');
  const [pairing, setPairing] = useState(false);
  const [guests, setGuests] = useState(2);
  const [res, setRes] = useState({ open: false, key: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrolled();
  const openRes = () => setRes((r) => ({ open: true, key: r.key + 1 }));

  const dishes = menu.filter(
    (d) =>
      (q ? true : d.course === course) &&
      diet.every((x) => d.diet.includes(x)) &&
      (!q || `${d.name} ${d.desc}`.toLowerCase().includes(q.toLowerCase())),
  );
  const perHead = 125 + (pairing ? 85 : 0);
  const links = [['menu', 'Menu'], ['tasting', 'Tasting'], ['private', 'Private dining'], ['visit', 'Visit']];

  return (
    <div className="font-d-body">
      <header className={`sticky z-40 transition-colors duration-500 ${scrolled ? 'bg-d-bg/90 backdrop-blur' : ''}`} style={{ top: 'var(--bar, 0px)' }}>
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-d-display text-3xl italic">Vesper</button>
          <ul className="hidden gap-8 text-[13px] uppercase tracking-[0.2em] text-d-muted md:flex">
            {links.map(([id, l]) => <li key={id}><button type="button" onClick={() => scrollToId(id)} className="hover:text-d-accent">{l}</button></li>)}
          </ul>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openRes} className="rounded-full border border-d-accent px-5 py-2.5 text-[12px] uppercase tracking-[0.2em] text-d-accent transition-colors hover:bg-d-accent hover:text-d-onaccent">Reserve</button>
            <button type="button" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center rounded-full border border-d-line md:hidden">{menuOpen ? '✕' : '☰'}</button>
          </div>
        </nav>
        {menuOpen && (
          <ul className="border-t border-d-line bg-d-bg px-5 py-2 md:hidden">
            {links.map(([id, l]) => <li key={id}><button type="button" onClick={() => { setMenuOpen(false); scrollToId(id); }} className="block w-full py-3 text-left font-d-display text-2xl italic">{l}</button></li>)}
          </ul>
        )}
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 animate-[pulse2_6s_ease-in-out_infinite] rounded-full" style={{ background: 'radial-gradient(circle, rgb(var(--d-accent) / 0.22), transparent 60%)' }} aria-hidden="true" />
        <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col items-center justify-center px-5 py-20 text-center md:px-8">
          <p className="text-[12px] uppercase tracking-[0.5em] text-d-accent">Seasonal · Wood-fired · Intimate</p>
          <h1 className="mt-8 font-d-display text-[clamp(3.4rem,10vw,8.5rem)] font-light italic leading-[0.95]">
            An evening,
            <br />
            composed.
          </h1>
          <p className="mx-auto mt-8 max-w-md text-lg text-d-muted">A twenty-eight seat dining room where every plate follows the season and every evening unfolds at its own pace.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={openRes} className="rounded-full bg-d-accent px-8 py-4 text-[12px] uppercase tracking-[0.25em] text-d-onaccent">Reserve a table</button>
            <button type="button" onClick={() => scrollToId('menu')} className="rounded-full border border-d-line px-8 py-4 text-[12px] uppercase tracking-[0.25em] hover:border-d-fg">View the menu</button>
          </div>
          <p className="mt-10 text-[13px] text-d-muted">Wednesday – Sunday · Dinner from 18:00</p>
        </div>
      </section>

      <section id="menu" className="border-t border-d-line">
        <div className="mx-auto max-w-5xl px-5 py-24 md:px-8">
          <div className="text-center">
            <p className="text-[12px] uppercase tracking-[0.4em] text-d-accent">À la carte</p>
            <h2 className="mt-4 font-d-display text-[clamp(2.6rem,6vw,4.5rem)] italic">The menu</h2>
          </div>
          <div className="mt-10 flex flex-col items-center gap-5">
            <div role="tablist" aria-label="Courses" className="flex flex-wrap justify-center gap-1 border-b border-d-line">
              {courses.map((c) => (
                <button key={c} role="tab" aria-selected={!q && course === c} type="button" onClick={() => { setCourse(c); setQ(''); }} className={`-mb-px border-b-2 px-5 py-3 font-d-display text-xl italic transition-colors ${!q && course === c ? 'border-d-accent text-d-accent' : 'border-transparent text-d-muted hover:text-d-fg'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <div role="group" aria-label="Dietary filters" className="flex gap-2">
                {(Object.keys(dietLabel) as Diet[]).map((d) => (
                  <button key={d} type="button" aria-pressed={diet.includes(d)} onClick={() => setDiet((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))} className={`rounded-full border px-3.5 py-1.5 text-[12px] ${diet.includes(d) ? 'border-d-accent bg-d-accent text-d-onaccent' : 'border-d-line text-d-muted hover:text-d-fg'}`}>
                    {dietLabel[d]}
                  </button>
                ))}
              </div>
              <label className="relative w-full sm:w-56">
                <span className="sr-only">Search the menu</span>
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes…" className="w-full rounded-full border border-d-line bg-transparent px-4 py-2 text-[14px] placeholder:text-d-muted focus:border-d-accent focus:outline-none" />
              </label>
            </div>
          </div>
          <ul className="mx-auto mt-12 max-w-3xl space-y-7" aria-live="polite">
            {dishes.length === 0 && <li className="py-8 text-center text-d-muted">No dishes match — try removing a filter.</li>}
            {dishes.map((d) => (
              <li key={d.name} className="animate-[fadeUp_0.6s_cubic-bezier(0.16,1,0.3,1)_backwards]">
                <div className="flex items-baseline gap-4">
                  <span className="font-d-display text-2xl">{d.name}</span>
                  <span className="flex-1 border-b border-dotted border-d-line" />
                  <span className="font-d-display text-xl text-d-accent tabular-nums">{d.price}</span>
                </div>
                <p className="mt-1 text-[14px] text-d-muted">
                  {d.desc}
                  {d.diet.length > 0 && <span className="ml-2 text-[11px] tracking-wider text-d-accent">{d.diet.join(' · ')}</span>}
                  {q && <span className="ml-2 text-[11px] uppercase tracking-wider">— {d.course}</span>}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center text-[12px] text-d-muted">Sample menu and prices for this concept. V vegetarian · VG vegan · GF gluten-free.</p>
        </div>
      </section>

      <section id="tasting" className="bg-d-card">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1.2fr_1fr] md:px-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.4em] text-d-accent">Seven courses</p>
            <h2 className="mt-4 font-d-display text-[clamp(2.6rem,6vw,4.5rem)] italic leading-none">The tasting menu</h2>
            <ol className="mt-10 space-y-4">
              {tasting.map(([k, v], i) => (
                <li key={k} className="flex gap-6 border-b border-d-line pb-4">
                  <span className="w-6 font-d-display text-d-accent">{i + 1}</span>
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.25em] text-d-muted">{k}</span>
                    <span className="font-d-display text-xl">{v}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-start rounded-2xl border border-d-line p-6 md:sticky md:top-28 md:p-8">
            <p className="font-d-display text-2xl italic">Plan your evening</p>
            <label className="mt-6 flex cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block">Wine pairing</span>
                <span className="text-[13px] text-d-muted">Seven glasses chosen by our sommelier</span>
              </span>
              <input type="checkbox" checked={pairing} onChange={(e) => setPairing(e.target.checked)} className="peer sr-only" />
              <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-d-accent ${pairing ? 'bg-d-accent' : 'bg-d-line'}`}>
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-d-fg transition-all ${pairing ? 'left-6' : 'left-1'}`} />
              </span>
            </label>
            <div className="mt-6 flex items-center justify-between">
              <span>Guests</span>
              <span className="flex items-center gap-3">
                <button type="button" aria-label="Fewer guests" onClick={() => setGuests(Math.max(1, guests - 1))} className="h-9 w-9 rounded-full border border-d-line">−</button>
                <span className="w-6 text-center tabular-nums" aria-live="polite">{guests}</span>
                <button type="button" aria-label="More guests" onClick={() => setGuests(Math.min(8, guests + 1))} className="h-9 w-9 rounded-full border border-d-line">+</button>
              </span>
            </div>
            <div className="mt-6 border-t border-d-line pt-6">
              <p className="text-[13px] text-d-muted">{perHead} per guest{pairing ? ' incl. pairing' : ''}</p>
              <p className="font-d-display text-5xl text-d-accent tabular-nums">{perHead * guests}</p>
            </div>
            <button type="button" onClick={openRes} className="mt-6 w-full rounded-full bg-d-accent py-3.5 text-[12px] uppercase tracking-[0.25em] text-d-onaccent">Reserve the tasting</button>
            <p className="mt-3 text-[11px] text-d-muted">Sample pricing for this concept.</p>
          </div>
        </div>
      </section>

      <section id="private" className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2 md:px-8">
        <div>
          <p className="text-[12px] uppercase tracking-[0.4em] text-d-accent">Gatherings</p>
          <h2 className="mt-4 font-d-display text-[clamp(2.6rem,6vw,4.5rem)] italic leading-none">Private dining</h2>
          <p className="mt-6 max-w-md text-d-muted">The cellar room seats up to eighteen beneath vaulted brick — for birthdays, rehearsal dinners and long, unhurried business lunches. Menus are written with you.</p>
        </div>
        <PrivateDining />
      </section>

      <section id="visit" className="border-t border-d-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-3 md:px-8">
          {[
            ['Dinner', 'Wednesday – Sunday\n18:00 – 23:00'],
            ['Closed', 'Monday & Tuesday'],
            ['Find us', 'Concept restaurant —\nfictional location'],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-[12px] uppercase tracking-[0.3em] text-d-accent">{k}</p>
              <p className="mt-3 whitespace-pre-line font-d-display text-2xl italic">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-d-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-14 text-center">
          <p className="font-d-display text-6xl italic">Vesper</p>
          <p className="text-[13px] text-d-muted">A concept website by Arden Studio. Vesper is not a real restaurant.</p>
        </div>
      </footer>

      <Reserve key={res.key} open={res.open} onClose={() => setRes((r) => ({ ...r, open: false }))} toPrivate={() => { setRes((r) => ({ ...r, open: false })); window.setTimeout(() => scrollToId('private'), 50); }} />
    </div>
  );
}
