import { useMemo, useState, type FormEvent } from 'react';
import {
  consultationLink,
  hasBooking,
  hasEmail,
  hasFormEndpoint,
  hasWhatsApp,
  mailtoLink,
  site,
  whatsappLink,
} from '../config/site';
import { Button, Eyebrow, MailIcon, Reveal, SplitText, WhatsAppIcon } from '../components/primitives';
import { services } from '../data/content';
import { copyText } from '../lib/hooks';

const timelines = ['As soon as possible', 'Within 1–3 months', 'In 3+ months', 'Flexible'];

type Status = { kind: 'idle' | 'sending' | 'sent' | 'error' | 'handoff' | 'copied'; message?: string };

const field =
  'w-full border-b border-bone/20 bg-transparent py-3.5 text-[17px] text-bone placeholder:text-bone/35 transition-colors focus:border-ember focus:outline-none';

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2.5 text-[14px] transition-all duration-300 ${
        active ? 'border-ember bg-ember text-ink' : 'border-bone/20 text-bone/80 hover:border-bone/60 hover:text-bone'
      }`}
    >
      {children}
    </button>
  );
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', company: '', website: '', message: '', timeline: '' });
  const [picked, setPicked] = useState<string[]>([]);
  const [budget, setBudget] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [honey, setHoney] = useState('');

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const summary = useMemo(() => {
    const lines = [`Name: ${form.name}`, `Email: ${form.email}`];
    if (form.company) lines.push(`Company: ${form.company}`);
    if (form.website) lines.push(`Current website: ${form.website}`);
    lines.push(
      `Services: ${picked.join(', ') || 'Not specified'}`,
      `Budget: ${budget || 'Not specified'}`,
      `Timeline: ${form.timeline || 'Not specified'}`,
      '',
      form.message,
    );
    return lines.join('\n');
  }, [form, picked, budget]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Please tell us your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address.';
    if (form.message.trim().length < 10) e.message = 'A sentence or two about your project helps us a lot.';
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return false;
    }
    return true;
  };

  type Channel = 'endpoint' | 'email' | 'whatsapp' | 'copy';
  const primary: Channel = hasFormEndpoint() ? 'endpoint' : hasEmail() ? 'email' : hasWhatsApp() ? 'whatsapp' : 'copy';

  const sendEmail = () => {
    window.location.href = mailtoLink(`Project inquiry — ${form.name}`, summary);
    setStatus({
      kind: 'handoff',
      message: `Your email app should now be open with your inquiry addressed to ${site.contact.email} — just press send. Nothing is sent until you do.`,
    });
  };
  const sendWhatsApp = () => {
    window.open(whatsappLink(`Hi Arden Studio!\n\n${summary}`), '_blank', 'noopener');
    setStatus({ kind: 'handoff', message: 'WhatsApp should now be open with your inquiry ready — just press send. Nothing is sent until you do.' });
  };

  const send = async (channel: Channel) => {
    if (honey) return; // spam trap
    if (!validate()) return;
    if (channel === 'email') return sendEmail();
    if (channel === 'whatsapp') return sendWhatsApp();
    if (channel === 'endpoint') {
      setStatus({ kind: 'sending' });
      try {
        const res = await fetch(site.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            ...site.formExtraFields,
            ...form,
            services: picked.join(', '),
            budget,
            subject: `New project inquiry — ${form.name}`,
          }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setStatus({ kind: 'sent' });
      } catch {
        setStatus({
          kind: 'error',
          message: 'Your inquiry could not be sent right now. Please try again, or use one of the other contact options.',
        });
      }
      return;
    }
    const ok = await copyText(summary);
    setStatus({
      kind: 'copied',
      message: ok
        ? 'Online submissions are not connected yet, so nothing was sent. Your inquiry has been copied to your clipboard.'
        : 'Online submissions are not connected yet, so nothing was sent.',
    });
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    void send(primary);
  };

  const submitLabel = { endpoint: 'Send inquiry', email: 'Send via email', whatsapp: 'Send via WhatsApp', copy: 'Prepare inquiry' }[primary];
  const submitIcon = primary === 'email' ? <MailIcon /> : primary === 'whatsapp' ? <WhatsAppIcon /> : undefined;
  const altWhatsApp = primary !== 'whatsapp' && hasWhatsApp();
  const book = consultationLink();
  const noChannels = !hasFormEndpoint() && !hasEmail() && !hasWhatsApp();

  if (status.kind === 'sent') {
    return (
      <section id="contact" className="scroll-mt-24 py-28 md:py-40">
        <div className="mx-auto max-w-3xl px-5 text-center" role="status">
          <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-ember text-2xl text-ink">✓</div>
          <h2 className="text-big font-semibold">Thank you, {form.name.split(' ')[0]}.</h2>
          <p className="mt-6 text-lg text-bone/70">Your inquiry has been sent. We will reply to {form.email} as soon as we can.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="scroll-mt-24 border-t border-bone/10 py-28 md:py-40" aria-labelledby="contact-title">
      <div className="mx-auto grid max-w-site gap-16 px-5 md:px-10 lg:grid-cols-[1fr_1.35fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Eyebrow index="08">Start a project</Eyebrow>
          <h2 id="contact-title" className="mt-8 text-huge font-semibold">
            <SplitText text="Tell us what you’re building." italicWords={['building']} />
          </h2>
          <Reveal as="p" className="mt-6 max-w-md text-lg leading-relaxed text-bone/70">
            Share a few details and we will come back with honest thoughts, next steps and a clear proposal. No pressure, no jargon.
          </Reveal>

          <Reveal className="mt-10 space-y-3" delay={150}>
            {book && (
              <Button href={book} cursor="Book" icon={hasBooking() ? undefined : <WhatsAppIcon />} className="w-full sm:w-auto">
                Book a consultation
              </Button>
            )}
            {book && !hasBooking() && (
              <p className="text-[13px] text-bone/55">Consultations are booked over WhatsApp — send a message and we will agree a time.</p>
            )}
            <div className="flex flex-wrap gap-3">
              {hasWhatsApp() && (
                <Button href={whatsappLink()} variant="ghost" icon={<WhatsAppIcon />}>
                  Chat on WhatsApp
                </Button>
              )}
              {hasEmail() && (
                <Button href={mailtoLink()} variant="ghost" icon={<MailIcon />}>
                  {site.contact.email}
                </Button>
              )}
            </div>
          </Reveal>

          <Reveal className="mt-12 rounded-2xl border border-bone/10 p-6" delay={250}>
            <h3 className="mb-4 text-[12px] uppercase tracking-[0.22em] text-mute">What happens next</h3>
            <ol className="space-y-3 text-[15px] text-bone/80">
              <li className="flex gap-3"><span className="text-ember">1.</span> We read your inquiry carefully.</li>
              <li className="flex gap-3"><span className="text-ember">2.</span> We reply with questions or a time for a short call.</li>
              <li className="flex gap-3"><span className="text-ember">3.</span> You receive a clear proposal with scope and timeline.</li>
            </ol>
          </Reveal>
        </div>

        <Reveal>
          <form onSubmit={submit} noValidate className="space-y-12" aria-describedby={noChannels ? 'form-config-note' : undefined}>
            <fieldset>
              <legend className="mb-5 text-[12px] uppercase tracking-[0.22em] text-mute">I’m interested in</legend>
              <div className="flex flex-wrap gap-2.5">
                {services.map((s) => (
                  <Chip key={s.id} active={picked.includes(s.title)} onClick={() => toggle(s.title)}>
                    {s.title}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {(
                [
                  ['name', 'Your name *', 'text', 'name'],
                  ['email', 'Email address *', 'email', 'email'],
                  ['company', 'Company / brand', 'text', 'organization'],
                  ['website', 'Current website (if any)', 'url', 'url'],
                ] as const
              ).map(([k, label, type, ac]) => (
                <div key={k}>
                  <label htmlFor={`f-${k}`} className="text-[13px] text-bone/60">
                    {label}
                  </label>
                  <input
                    id={`f-${k}`}
                    type={type}
                    autoComplete={ac}
                    value={form[k]}
                    onChange={set(k)}
                    aria-invalid={!!errors[k]}
                    aria-describedby={errors[k] ? `e-${k}` : undefined}
                    className={field}
                  />
                  {errors[k] && (
                    <p id={`e-${k}`} className="mt-2 text-[13px] text-ember-soft">
                      {errors[k]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <fieldset>
              <legend className="mb-5 text-[12px] uppercase tracking-[0.22em] text-mute">Estimated budget</legend>
              <div className="flex flex-wrap gap-2.5">
                {site.budgets.map((b) => (
                  <Chip key={b} active={budget === b} onClick={() => setBudget(budget === b ? '' : b)}>
                    {b}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="f-timeline" className="text-[13px] text-bone/60">
                Ideal timeline
              </label>
              <select id="f-timeline" value={form.timeline} onChange={set('timeline')} className={`${field} appearance-none`}>
                <option value="" className="bg-ink">Select…</option>
                {timelines.map((t) => (
                  <option key={t} value={t} className="bg-ink">
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-message" className="text-[13px] text-bone/60">
                Tell us about your project *
              </label>
              <textarea
                id="f-message"
                rows={5}
                value={form.message}
                onChange={set('message')}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'e-message' : undefined}
                placeholder="Goals, audience, what you have today, what success looks like…"
                className={`${field} resize-y`}
              />
              {errors.message && (
                <p id="e-message" className="mt-2 text-[13px] text-ember-soft">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="hidden" aria-hidden="true">
              <label>
                Leave this empty
                <input tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
              </label>
            </div>

            {noChannels && (
              <p id="form-config-note" className="rounded-xl border border-bone/15 bg-ink-2 p-4 text-[14px] leading-relaxed text-bone/70">
                <strong className="text-bone">Note:</strong> online submission is not connected yet, so this form will not send
                anything. It will prepare your inquiry and copy it to your clipboard.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-5">
              <Button type="submit" disabled={status.kind === 'sending'} cursor="Send" icon={submitIcon}>
                {status.kind === 'sending' ? 'Sending…' : submitLabel}
              </Button>
              {altWhatsApp && (
                <Button type="button" variant="ghost" icon={<WhatsAppIcon />} onClick={() => void send('whatsapp')} data-testid="send-whatsapp">
                  Send via WhatsApp
                </Button>
              )}
            </div>
            {!hasFormEndpoint() && (hasEmail() || hasWhatsApp()) && (
              <p className="-mt-6 text-[13px] leading-relaxed text-bone/55">
                Your inquiry opens pre-filled in your {hasEmail() && hasWhatsApp() ? 'email app or WhatsApp' : hasEmail() ? 'email app' : 'WhatsApp'}, so you can review it and press send yourself.
              </p>
            )}

            <div aria-live="polite" className="min-h-[1.5rem]">
              {status.message && (
                <div className={`rounded-xl p-4 text-[15px] ${status.kind === 'error' ? 'bg-ember/15 text-ember-soft' : 'bg-bone/5 text-bone/85'}`}>
                  {status.message}
                  {(status.kind === 'handoff' || status.kind === 'copied') && (
                    <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-ink p-3 font-mono text-[12px] text-bone/70" data-lenis-prevent>
                      {summary}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
