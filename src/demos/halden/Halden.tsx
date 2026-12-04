import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Villa } from '../../components/covers';
import { DemoNotice, emailOk, Field, Modal, phoneOk, scrollToId, useScrolled } from '../shared/ui';

type Mode = 'buy' | 'rent';
type Home = {
  id: string;
  name: string;
  district: string;
  type: 'House' | 'Apartment' | 'Penthouse' | 'Villa';
  mode: Mode;
  price: number;
  beds: number;
  baths: number;
  sqm: number;
  v: number;
  x: number;
  y: number;
  tint: string;
  features: string[];
  isNew?: boolean;
};

const homes: Home[] = [
  { id: 'linden', name: 'The Linden House', district: 'Parkside', type: 'House', mode: 'buy', price: 2450000, beds: 5, baths: 4, sqm: 410, v: 0, x: 22, y: 30, tint: '#E9E4D8', features: ['Walled garden', 'Home office', 'Two-car garage'], isNew: true },
  { id: 'meridian', name: 'Meridian Penthouse', district: 'Harbour', type: 'Penthouse', mode: 'buy', price: 3150000, beds: 3, baths: 3, sqm: 240, v: 3, x: 78, y: 62, tint: '#E1E6E0', features: ['Wraparound terrace', 'Harbour views', 'Concierge'] },
  { id: 'ashcombe', name: 'Ashcombe Villa', district: 'The Heights', type: 'Villa', mode: 'buy', price: 4800000, beds: 6, baths: 6, sqm: 620, v: 1, x: 70, y: 18, tint: '#ECE5D6', features: ['Infinity pool', 'Guest annex', 'Wine cellar'] },
  { id: 'quill', name: 'Quill Street Residence', district: 'Old Town', type: 'Apartment', mode: 'buy', price: 1180000, beds: 2, baths: 2, sqm: 128, v: 2, x: 44, y: 46, tint: '#E6E2DA', features: ['Original features', 'Private balcony', 'Lift access'], isNew: true },
  { id: 'saltmarsh', name: 'Saltmarsh House', district: 'Riverside', type: 'House', mode: 'buy', price: 1890000, beds: 4, baths: 3, sqm: 300, v: 3, x: 30, y: 66, tint: '#E4E8E3', features: ['River frontage', 'Boathouse', 'Open-plan kitchen'] },
  { id: 'orchard', name: 'Orchard Lodge', district: 'Parkside', type: 'House', mode: 'buy', price: 1560000, beds: 4, baths: 2, sqm: 260, v: 1, x: 14, y: 46, tint: '#EAE6DB', features: ['Mature orchard', 'Studio outbuilding', 'Solar roof'] },
  { id: 'atrium', name: 'The Atrium Loft', district: 'Old Town', type: 'Apartment', mode: 'rent', price: 4800, beds: 2, baths: 2, sqm: 140, v: 2, x: 52, y: 38, tint: '#E7E3DC', features: ['Double-height ceilings', 'Furnished', 'Roof garden'] },
  { id: 'pier', name: 'Pier Nine Apartment', district: 'Harbour', type: 'Apartment', mode: 'rent', price: 3600, beds: 1, baths: 1, sqm: 82, v: 0, x: 86, y: 52, tint: '#E0E6E3', features: ['Marina views', 'Gym access', 'Underfloor heating'], isNew: true },
  { id: 'crest', name: 'Crest Penthouse', district: 'The Heights', type: 'Penthouse', mode: 'rent', price: 9500, beds: 3, baths: 3, sqm: 210, v: 3, x: 60, y: 12, tint: '#EBE6DA', features: ['Panoramic views', 'Private lift', 'Hot tub terrace'] },
  { id: 'willow', name: 'Willow Mews', district: 'Riverside', type: 'House', mode: 'rent', price: 5900, beds: 3, baths: 2, sqm: 175, v: 1, x: 40, y: 72, tint: '#E5E9E4', features: ['Courtyard garden', 'Pet friendly', 'Parking'] },
  { id: 'belvedere', name: 'Belvedere Villa', district: 'The Heights', type: 'Villa', mode: 'rent', price: 14500, beds: 5, baths: 5, sqm: 480, v: 0, x: 80, y: 28, tint: '#EDE6D8', features: ['Pool & pool house', 'Staff quarters', 'Tennis court'] },
  { id: 'garnet', name: 'Garnet Court', district: 'Parkside', type: 'Apartment', mode: 'rent', price: 2900, beds: 2, baths: 1, sqm: 95, v: 2, x: 26, y: 18, tint: '#E8E4DB', features: ['Park views', 'Bike storage', 'Newly renovated'] },
];

const districts = ['All districts', 'Old Town', 'Parkside', 'Riverside', 'Harbour', 'The Heights'];
const kinds = ['Any type', 'House', 'Apartment', 'Penthouse', 'Villa'];
const money = (n: number) => n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const STORE = 'halden-concept-saved';

function Mortgage({ price }: { price: number }) {
  const [dep, setDep] = useState(20);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const loan = price * (1 - dep / 100);
  const r = rate / 100 / 12;
  const n = years * 12;
  const monthly = r === 0 ? loan / n : (loan * r) / (1 - Math.pow(1 + r, -n));
  return (
    <div className="rounded-xl border border-d-line p-5">
      <p className="text-[12px] uppercase tracking-[0.2em] text-d-muted">Mortgage estimate</p>
      <p className="mt-2 font-d-display text-4xl text-d-accent">
        {money(Math.round(monthly))}
        <span className="font-d-body text-base text-d-muted"> / month</span>
      </p>
      <div className="mt-5 space-y-4 text-[14px]">
        {(
          [
            ['Deposit', dep, setDep, 5, 60, 1, `${dep}% · ${money(price * (dep / 100))}`],
            ['Interest rate', rate, setRate, 0.5, 10, 0.1, `${rate.toFixed(1)}%`],
            ['Term', years, setYears, 5, 35, 1, `${years} years`],
          ] as const
        ).map(([label, val, set, min, max, step, shown]) => (
          <label key={label} className="block">
            <span className="flex justify-between">
              <span>{label}</span>
              <span className="tabular-nums text-d-muted">{shown}</span>
            </span>
            <input type="range" className="range mt-2 text-d-accent" min={min} max={max} step={step} value={val} onChange={(e) => (set as (n: number) => void)(Number(e.target.value))} />
          </label>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-d-muted">Illustrative calculation only — not financial advice.</p>
    </div>
  );
}

function Detail({ home, saved, onSave, onClose }: { home: Home | null; saved: boolean; onSave: () => void; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  if (!home) return null;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!form.name.trim()) x.name = 'Required';
    if (!emailOk(form.email)) x.email = 'Enter a valid email';
    if (!phoneOk(form.phone)) x.phone = 'Enter a valid phone';
    if (!form.date) x.date = 'Choose a preferred date';
    setErr(x);
    if (!Object.keys(x).length) setSent(true);
  };
  return (
    <Modal open={!!home} onClose={onClose} label={home.name} className="sm:max-w-4xl">
      <div className="grid md:grid-cols-[1.1fr_1fr]">
        <div className="p-6 sm:p-8" style={{ background: home.tint }}>
          <Villa variant={home.v} className="w-full" />
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[
              [home.beds, 'Bedrooms'],
              [home.baths, 'Bathrooms'],
              [`${home.sqm} m²`, 'Interior'],
            ].map(([v, l]) => (
              <div key={l as string} className="rounded-lg bg-d-card/70 py-3">
                <div className="font-d-display text-2xl">{v}</div>
                <div className="text-[11px] uppercase tracking-wider text-d-muted">{l}</div>
              </div>
            ))}
          </div>
          <ul className="mt-6 space-y-2 text-[14px]">
            {home.features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="h-1 w-4 bg-d-accent2" /> {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-5 p-6 sm:p-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] text-d-accent2">{home.district} · {home.type}</p>
            <h3 className="mt-1 pr-10 font-d-display text-4xl leading-tight">{home.name}</h3>
            <p className="mt-2 text-2xl">
              {money(home.price)}
              {home.mode === 'rent' && <span className="text-base text-d-muted"> / month</span>}
            </p>
            <button type="button" onClick={onSave} aria-pressed={saved} className="mt-3 text-[14px] text-d-accent underline-offset-4 hover:underline">
              {saved ? '♥ Saved to shortlist' : '♡ Save to shortlist'}
            </button>
          </div>
          {home.mode === 'buy' && <Mortgage price={home.price} />}
          {sent ? (
            <div role="status" className="rounded-xl bg-d-accent p-5 text-d-onaccent">
              <p className="font-d-display text-2xl">Viewing requested</p>
              <p className="mt-1 text-[14px] opacity-80">For {new Date(form.date).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}. A concierge would confirm within one working day.</p>
              <DemoNotice className="mt-4" />
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-3 rounded-xl border border-d-line p-5">
              <p className="font-d-display text-xl">Request a private viewing</p>
              <Field id="hd-name" label="Full name" value={form.name} error={err.name} autoComplete="name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="hd-email" label="Email" type="email" value={form.email} error={err.email} autoComplete="email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Field id="hd-phone" label="Phone" type="tel" value={form.phone} error={err.phone} autoComplete="tel" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <Field id="hd-date" label="Preferred date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} error={err.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <button type="submit" className="w-full bg-d-accent py-3.5 text-[13px] font-semibold uppercase tracking-[0.18em] text-d-onaccent">
                Request viewing
              </button>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}

function DistrictMap({ list, hover, setHover, onOpen }: { list: Home[]; hover: string; setHover: (id: string) => void; onOpen: (h: Home) => void }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-d-line bg-d-card">
      <svg viewBox="0 0 100 80" className="h-full w-full" role="img" aria-label="Stylised map of districts with property pins">
        <rect width="100" height="80" fill="rgb(var(--d-bg))" />
        <path d="M0 58 C 20 50, 30 70, 50 62 S 80 70, 100 56 L 100 80 L 0 80 Z" fill="#DCE3DD" />
        <path d="M0 58 C 20 50, 30 70, 50 62 S 80 70, 100 56" fill="none" stroke="#B9C7BD" strokeWidth=".6" />
        {[
          ['Parkside', 4, 8, 34, 42],
          ['Old Town', 38, 28, 26, 26],
          ['The Heights', 54, 4, 42, 30],
          ['Riverside', 18, 56, 34, 22],
          ['Harbour', 66, 40, 32, 30],
        ].map(([n, x, y, w, h]) => (
          <g key={n as string}>
            <rect x={x as number} y={y as number} width={w as number} height={h as number} rx="2" fill="none" stroke="rgb(var(--d-line))" strokeWidth=".4" strokeDasharray="1 1" />
            <text x={(x as number) + 1.5} y={(y as number) + 4} fontSize="2.6" fill="rgb(var(--d-muted))" fontFamily="var(--d-body)">
              {n}
            </text>
          </g>
        ))}
        <path d="M0 40 H100 M48 0 V80" stroke="rgb(var(--d-line))" strokeWidth=".8" />
      </svg>
      {list.map((h) => (
        <button
          key={h.id}
          type="button"
          onMouseEnter={() => setHover(h.id)}
          onMouseLeave={() => setHover('')}
          onFocus={() => setHover(h.id)}
          onBlur={() => setHover('')}
          onClick={() => onOpen(h)}
          aria-label={`${h.name}, ${money(h.price)}`}
          className={`absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold shadow transition-all duration-300 ${
            hover === h.id ? 'z-10 scale-110 bg-d-accent2 text-white' : 'bg-d-accent text-d-onaccent'
          }`}
          style={{ left: `${h.x}%`, top: `${(h.y / 80) * 100 + 6}%` }}
        >
          {h.mode === 'rent' ? `${money(h.price)}/mo` : `$${(h.price / 1e6).toFixed(1)}M`}
        </button>
      ))}
    </div>
  );
}

export default function Halden() {
  const [mode, setMode] = useState<Mode>('buy');
  const [kind, setKind] = useState('Any type');
  const [district, setDistrict] = useState('All districts');
  const [beds, setBeds] = useState(0);
  const maxFor = mode === 'buy' ? 5000000 : 15000;
  const [maxPrice, setMaxPrice] = useState(maxFor);
  const [sort, setSort] = useState('featured');
  const [hover, setHover] = useState('');
  const [open, setOpen] = useState<Home | null>(null);
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORE) || '[]');
    } catch {
      return [];
    }
  });
  const [shortlist, setShortlist] = useState(false);
  const scrolled = useScrolled();

  useEffect(() => setMaxPrice(maxFor), [maxFor]);
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(saved));
    } catch {
      /* ignore */
    }
  }, [saved]);

  const list = useMemo(() => {
    const l = homes.filter(
      (h) =>
        h.mode === mode &&
        (kind === 'Any type' || h.type === kind) &&
        (district === 'All districts' || h.district === district) &&
        h.beds >= beds &&
        h.price <= maxPrice,
    );
    if (sort === 'price-asc') l.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') l.sort((a, b) => b.price - a.price);
    if (sort === 'size') l.sort((a, b) => b.sqm - a.sqm);
    return l;
  }, [mode, kind, district, beds, maxPrice, sort]);

  const toggleSave = (id: string) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const reset = () => {
    setKind('Any type');
    setDistrict('All districts');
    setBeds(0);
    setMaxPrice(maxFor);
  };
  const sel = 'w-full appearance-none border-b border-d-line bg-transparent py-2.5 text-[15px] focus:border-d-accent focus:outline-none';

  return (
    <div className="font-d-body">
      <header className={`sticky z-40 transition-colors ${scrolled ? 'bg-d-bg/95 shadow-[0_1px_0_rgb(var(--d-line))] backdrop-blur' : ''}`} style={{ top: 'var(--bar, 0px)' }}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-left leading-none">
            <span className="block font-d-display text-2xl">Halden</span>
            <span className="text-[9px] uppercase tracking-[0.5em] text-d-accent2">Estates</span>
          </button>
          <div className="hidden gap-8 text-[13px] uppercase tracking-[0.16em] md:flex">
            <button type="button" onClick={() => { setMode('buy'); scrollToId('search'); }} className="hover:text-d-accent2">Buy</button>
            <button type="button" onClick={() => { setMode('rent'); scrollToId('search'); }} className="hover:text-d-accent2">Rent</button>
            <button type="button" onClick={() => scrollToId('advisory')} className="hover:text-d-accent2">Advisory</button>
          </div>
          <button type="button" onClick={() => setShortlist(true)} className="border border-d-fg/25 px-4 py-2 text-[12px] uppercase tracking-[0.16em] hover:border-d-fg">
            Shortlist ({saved.length})
          </button>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-end gap-10 px-5 pb-16 pt-10 md:grid-cols-[1.2fr_1fr] md:px-8 md:pt-16">
        <div>
          <p className="text-[12px] uppercase tracking-[0.4em] text-d-accent2">Private property advisory</p>
          <h1 className="mt-6 font-d-display text-[clamp(3rem,7.5vw,6.5rem)] leading-[0.98]">
            Homes of <em>rare</em> character.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-d-muted">
            A discreet collection of exceptional residences, represented with care by advisors who know every street.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => scrollToId('search')} className="bg-d-accent px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.2em] text-d-onaccent">
              Explore properties
            </button>
            <button type="button" onClick={() => scrollToId('advisory')} className="border border-d-fg/30 px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.2em] hover:border-d-fg">
              Request a valuation
            </button>
          </div>
        </div>
        <div className="bg-[#E9E4D8] p-6">
          <Villa variant={1} className="w-full" />
        </div>
      </section>

      {/* Search */}
      <section id="search" className="border-t border-d-line">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-d-display text-[clamp(2.4rem,5vw,4rem)] leading-none">The collection</h2>
            <div role="tablist" aria-label="Buy or rent" className="flex border border-d-line">
              {(['buy', 'rent'] as Mode[]).map((m) => (
                <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)} className={`px-6 py-2.5 text-[12px] uppercase tracking-[0.2em] ${mode === m ? 'bg-d-accent text-d-onaccent' : ''}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 border-y border-d-line py-6 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_1.4fr_1fr]">
            <label className="block text-[11px] uppercase tracking-[0.2em] text-d-muted">
              Type
              <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel}>
                {kinds.map((k) => <option key={k}>{k}</option>)}
              </select>
            </label>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-d-muted">
              District
              <select value={district} onChange={(e) => setDistrict(e.target.value)} className={sel}>
                {districts.map((k) => <option key={k}>{k}</option>)}
              </select>
            </label>
            <fieldset>
              <legend className="text-[11px] uppercase tracking-[0.2em] text-d-muted">Bedrooms</legend>
              <div className="mt-2 flex gap-1">
                {[0, 2, 3, 4, 5].map((b) => (
                  <button key={b} type="button" aria-pressed={beds === b} onClick={() => setBeds(b)} className={`flex-1 border py-2 text-[13px] ${beds === b ? 'border-d-accent bg-d-accent text-d-onaccent' : 'border-d-line'}`}>
                    {b === 0 ? 'Any' : `${b}+`}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-d-muted">
              <span className="flex justify-between">
                Max price <span className="normal-case tracking-normal text-d-fg">{money(maxPrice)}{mode === 'rent' ? '/mo' : ''}</span>
              </span>
              <input type="range" className="range mt-4 text-d-accent" min={mode === 'buy' ? 1000000 : 2500} max={maxFor} step={mode === 'buy' ? 50000 : 250} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
            </label>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-d-muted">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)} className={sel}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="size">Largest first</option>
              </select>
            </label>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="mb-4 text-[14px] text-d-muted" aria-live="polite">
                {list.length} {list.length === 1 ? 'residence' : 'residences'} {mode === 'buy' ? 'for sale' : 'to rent'}
              </p>
              {list.length === 0 ? (
                <div className="border border-dashed border-d-line p-10 text-center">
                  <p className="font-d-display text-2xl">No matches — yet.</p>
                  <button type="button" onClick={reset} className="mt-4 text-[14px] text-d-accent underline">Reset filters</button>
                </div>
              ) : (
                <ul className="grid gap-6 sm:grid-cols-2">
                  {list.map((h) => (
                    <li
                      key={h.id}
                      onMouseEnter={() => setHover(h.id)}
                      onMouseLeave={() => setHover('')}
                      className={`group bg-d-card transition-shadow duration-500 animate-[fadeUp_0.6s_cubic-bezier(0.16,1,0.3,1)_backwards] ${hover === h.id ? 'shadow-[0_0_0_1px_rgb(var(--d-accent2))]' : 'shadow-[0_0_0_1px_rgb(var(--d-line))]'}`}
                    >
                      <div className="relative overflow-hidden p-5" style={{ background: h.tint }}>
                        <button type="button" onClick={() => setOpen(h)} className="block w-full" aria-label={`View ${h.name}`}>
                          <Villa variant={h.v} className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                        </button>
                        {h.isNew && <span className="absolute left-4 top-4 bg-d-accent px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-d-onaccent">New</span>}
                        <button type="button" onClick={() => toggleSave(h.id)} aria-pressed={saved.includes(h.id)} aria-label={saved.includes(h.id) ? `Remove ${h.name} from shortlist` : `Save ${h.name}`} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-d-card text-lg text-d-accent2 shadow">
                          {saved.includes(h.id) ? '♥' : '♡'}
                        </button>
                      </div>
                      <button type="button" onClick={() => setOpen(h)} className="block w-full p-5 text-left">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-d-accent2">{h.district}</p>
                        <p className="mt-1 font-d-display text-2xl">{h.name}</p>
                        <p className="mt-1 text-lg">
                          {money(h.price)}
                          {h.mode === 'rent' && <span className="text-sm text-d-muted"> / month</span>}
                        </p>
                        <p className="mt-3 border-t border-d-line pt-3 text-[13px] text-d-muted">
                          {h.beds} bed · {h.baths} bath · {h.sqm} m² · {h.type}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <DistrictMap list={list} hover={hover} setHover={setHover} onOpen={setOpen} />
              <p className="mt-2 text-[12px] text-d-muted">Stylised map of a fictional city. Hover a pin or card to link them.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Advisory */}
      <section id="advisory" className="bg-d-accent text-d-onaccent">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-2 md:px-8">
          <h2 className="font-d-display text-[clamp(2.4rem,5vw,4rem)] leading-tight">
            Considering a sale? Begin with a <em>private</em> valuation.
          </h2>
          <div className="space-y-6">
            <p className="text-lg opacity-80">Our advisors assess your home in person, discuss timing and strategy, and present a clear marketing plan — in complete confidence.</p>
            <ol className="space-y-3">
              {['Private consultation at your home', 'Valuation and marketing strategy', 'Discreet or open-market launch'].map((s, i) => (
                <li key={s} className="flex gap-4 border-t border-white/15 pt-3">
                  <span className="font-d-display text-d-accent2">0{i + 1}</span> {s}
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => homes[0] && setOpen(homes[0])} className="border border-white/40 px-6 py-3 text-[12px] uppercase tracking-[0.2em] hover:bg-white/10">
              See a featured residence
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-d-line">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-12 md:flex-row md:items-center md:px-8">
          <p className="font-d-display text-3xl">Halden <span className="text-[12px] uppercase tracking-[0.5em] text-d-accent2">Estates</span></p>
          <p className="text-[13px] text-d-muted">A concept website by Arden Studio. Halden Estates and all listings are fictional.</p>
        </div>
      </footer>

      <Detail key={open?.id ?? 'none'} home={open} saved={!!open && saved.includes(open.id)} onSave={() => open && toggleSave(open.id)} onClose={() => setOpen(null)} />

      <Modal open={shortlist} onClose={() => setShortlist(false)} label="Your shortlist">
        <div className="p-6 sm:p-8">
          <p className="font-d-display text-3xl">Your shortlist</p>
          {saved.length === 0 ? (
            <p className="mt-4 text-d-muted">Tap ♡ on any property to save it here.</p>
          ) : (
            <ul className="mt-6 divide-y divide-d-line">
              {homes
                .filter((h) => saved.includes(h.id))
                .map((h) => (
                  <li key={h.id} className="flex items-center gap-4 py-4">
                    <div className="w-24 shrink-0 p-2" style={{ background: h.tint }}>
                      <Villa variant={h.v} className="w-full" />
                    </div>
                    <button type="button" onClick={() => { setShortlist(false); setOpen(h); }} className="flex-1 text-left">
                      <p className="font-d-display text-xl">{h.name}</p>
                      <p className="text-[13px] text-d-muted">{money(h.price)}{h.mode === 'rent' ? ' / month' : ''} · {h.district}</p>
                    </button>
                    <button type="button" onClick={() => toggleSave(h.id)} className="text-[13px] text-d-muted underline">Remove</button>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </Modal>
    </div>
  );
}
