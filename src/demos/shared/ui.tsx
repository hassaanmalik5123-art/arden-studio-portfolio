import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { caseStudyPath } from '../../data/projects';
import { isEmbedded } from '../../lib/hooks';

export const embedded = () => typeof window !== 'undefined' && isEmbedded();

/** Scroll within the demo's own window (never the parent page when embedded). */
export function scrollToId(id: string, offset = 72) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const top = el.getBoundingClientRect().top + window.scrollY - offset - barHeight();
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}

export const barHeight = () => (embedded() ? 0 : 36);

/** Slim, always-visible label so nobody mistakes a concept for a real business. */
export function ConceptBar({ slug, name }: { slug: string; name: string }) {
  if (embedded()) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[80] flex h-9 items-center justify-between gap-3 bg-[#0A0A0B] px-3 text-[12px] text-[#ECE8E1] sm:px-5" style={{ fontFamily: '"Inter Tight Variable", system-ui, sans-serif' }}>
      <Link to="/" className="flex shrink-0 items-center gap-2 opacity-80 hover:opacity-100">
        <span aria-hidden="true">←</span> <span className="hidden sm:inline">Arden Studio</span>
        <span className="sm:hidden">Back</span>
      </Link>
      <p className="truncate text-center opacity-75">
        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#FF5A36] align-middle" />
        Concept project — {name} is a fictional business designed by Arden Studio
      </p>
      <Link to={caseStudyPath(slug)} className="shrink-0 rounded-full bg-[#FF5A36] px-3 py-1 font-medium text-[#0A0A0B] hover:bg-[#ECE8E1]">
        Case study
      </Link>
    </div>
  );
}

export function DemoNotice({ className = '' }: { className?: string }) {
  return (
    <p className={`rounded-lg border border-d-line bg-d-card px-4 py-3 text-[13px] text-d-muted ${className}`}>
      This is a concept demo: nothing was booked and no information was sent anywhere.
    </p>
  );
}

/* ───────── dates & slots ───────── */
export const DAY = 24 * 60 * 60 * 1000;
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const nextDays = (n: number, from = new Date()) => Array.from({ length: n }, (_, i) => new Date(startOfDay(from).getTime() + i * DAY));
export const fmtDay = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'short' });
export const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
export const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();

/** Deterministic pseudo-random so availability looks realistic but stable. */
export function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
}

export function slotsFor(date: Date, open: number, close: number, stepMin: number, seed: string, takenRatio = 0.35) {
  const rnd = seeded(`${seed}-${date.toDateString()}`);
  const now = new Date();
  const out: { label: string; available: boolean }[] = [];
  for (let m = open * 60; m + stepMin <= close * 60; m += stepMin) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    const label = `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    const slotTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, mm);
    const past = slotTime.getTime() < now.getTime() + 60 * 60 * 1000;
    out.push({ label, available: !past && rnd() > takenRatio });
  }
  return out;
}

export function DayPicker({
  days,
  value,
  onChange,
  isClosed,
  label = 'Choose a date',
}: {
  days: Date[];
  value: Date | null;
  onChange: (d: Date) => void;
  isClosed: (d: Date) => boolean;
  label?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
      {days.map((d) => {
        const closed = isClosed(d);
        const active = value && sameDay(value, d);
        return (
          <button
            key={d.toISOString()}
            type="button"
            role="radio"
            aria-checked={!!active}
            disabled={closed}
            onClick={() => onChange(d)}
            aria-label={`${fmtDate(d)}${closed ? ' — closed' : ''}`}
            className={`flex w-16 shrink-0 flex-col items-center rounded-xl border py-3 transition-colors ${
              active
                ? 'border-d-accent bg-d-accent text-d-onaccent'
                : closed
                  ? 'cursor-not-allowed border-d-line opacity-35'
                  : 'border-d-line hover:border-d-fg'
            }`}
          >
            <span className="text-[11px] uppercase tracking-wider opacity-70">{fmtDay(d)}</span>
            <span className="text-xl font-semibold leading-tight">{d.getDate()}</span>
            <span className="text-[10px] opacity-60">{closed ? 'Closed' : d.toLocaleDateString(undefined, { month: 'short' })}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SlotPicker({
  slots,
  value,
  onChange,
}: {
  slots: { label: string; available: boolean }[];
  value: string;
  onChange: (s: string) => void;
}) {
  const free = slots.filter((s) => s.available).length;
  if (!free) return <p className="text-sm text-d-muted">No times left on this day — please choose another date.</p>;
  return (
    <div role="radiogroup" aria-label="Choose a time" className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
      {slots.map((s) => (
        <button
          key={s.label}
          type="button"
          role="radio"
          aria-checked={value === s.label}
          disabled={!s.available}
          onClick={() => onChange(s.label)}
          className={`rounded-lg border py-2.5 text-[14px] tabular-nums transition-colors ${
            value === s.label
              ? 'border-d-accent bg-d-accent text-d-onaccent'
              : s.available
                ? 'border-d-line hover:border-d-fg'
                : 'cursor-not-allowed border-transparent text-d-muted line-through opacity-40'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

/* ───────── modal ───────── */
export function Modal({ open, onClose, label, children, className = '' }: { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm animate-[fadeIn_0.3s_ease_backwards] sm:items-center sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-d-bg text-d-fg shadow-2xl animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_backwards] focus:outline-none sm:max-w-2xl sm:rounded-2xl ${className}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-d-line bg-d-bg hover:border-d-fg"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

/* ───────── form fields ───────── */
export function Field({
  label,
  id,
  error,
  ...rest
}: { label: string; id: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] text-d-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className="w-full rounded-lg border border-d-line bg-d-card px-4 py-3 text-[15px] text-d-fg placeholder:text-d-muted/60 focus:border-d-accent focus:outline-none"
        {...rest}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 text-[12px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const phoneOk = (s: string) => s.replace(/\D/g, '').length >= 7;

/** The demo's sticky nav turns solid after scrolling. */
export function useScrolled(threshold = 30) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return scrolled;
}

/** Generates a real .ics calendar file client-side (no server needed). */
export function downloadIcs({ title, start, minutes, description }: { title: string; start: Date; minutes: number; description: string }) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(start.getTime() + minutes * 60000);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Arden Studio//Concept Demo//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@concept-demo`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'concept-booking.ics';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const atTime = (day: Date, hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
};

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Booking progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === current ? 'step' : undefined}>
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
              i <= current ? 'bg-d-accent text-d-onaccent' : 'border border-d-line text-d-muted'
            }`}
          >
            {i < current ? '✓' : i + 1}
          </span>
          <span className={`hidden text-[12px] sm:inline ${i === current ? '' : 'text-d-muted'}`}>{s}</span>
          {i < steps.length - 1 && <span className="h-px w-4 bg-d-line sm:w-6" />}
        </li>
      ))}
    </ol>
  );
}
