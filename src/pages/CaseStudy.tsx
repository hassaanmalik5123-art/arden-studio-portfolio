import { m, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProjectCover, { isLight } from '../components/covers';
import { DesktopPreview, MobilePreview } from '../components/DeviceFrames';
import { ArrowIcon, Button, ConceptBadge, Eyebrow, Reveal, SplitText } from '../components/primitives';
import { absoluteUrl, site } from '../config/site';
import { caseStudyPath, demoPath, getProject, projects } from '../data/projects';
import { copyText, useHead } from '../lib/hooks';
import { useSmooth } from '../lib/smooth';
import NotFound from './NotFound';

function CopyRow({ label, url }: { label: string; url: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col gap-3 border-b border-bone/10 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="text-[12px] uppercase tracking-[0.18em] text-mute">{label}</div>
        <div className="truncate font-mono text-[13px] text-bone/80">{url}</div>
      </div>
      <button
        type="button"
        onClick={async () => {
          setDone(await copyText(url));
          window.setTimeout(() => setDone(false), 1800);
        }}
        className="shrink-0 rounded-full border border-bone/20 px-4 py-2 text-[13px] transition-colors hover:border-ember hover:text-ember"
      >
        <span aria-live="polite">{done ? 'Copied ✓' : 'Copy link'}</span>
      </button>
    </div>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const p = getProject(slug);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollTo } = useSmooth();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  useHead({
    title: p ? `${p.fullName} — ${p.industry} concept | ${site.name}` : `Project not found | ${site.name}`,
    description: p ? `${p.summary} A concept project by ${site.name}.` : site.description,
    path: p ? caseStudyPath(p.slug) : '/404',
    image: p ? `/og/${p.slug}.png` : undefined,
    noindex: !p,
  });

  if (!p) return <NotFound />;

  const t = p.theme;
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];
  const demoSrc = `${import.meta.env.BASE_URL}demo/${p.slug}/`;

  return (
    <article>
      {/* Header */}
      <header className="mx-auto max-w-site px-5 pb-14 pt-32 md:px-10 md:pt-44">
        <div className="reveal is-in mb-10 flex flex-wrap items-center gap-4 text-[13px] text-mute">
          <Link to="/" className="link-underline hover:text-bone">
            Home
          </Link>
          <span>/</span>
          <Link to="/#work" className="link-underline hover:text-bone">
            Work
          </Link>
          <span>/</span>
          <span className="text-bone/80">{p.fullName}</span>
          <ConceptBadge className="ml-1 text-ember" />
        </div>
        <h1 className="text-mega" style={{ fontFamily: t.display }}>
          <SplitText text={p.fullName} />
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
          <Reveal as="p" className="max-w-2xl text-xl leading-relaxed text-bone/75 md:text-2xl" delay={200}>
            {p.summary}
          </Reveal>
          <Reveal className="flex flex-wrap gap-3 md:justify-end" delay={300}>
            <Button to={demoPath(p.slug)} cursor="Try it" icon={<ArrowIcon diag />}>
              Open live demo
            </Button>
            <Button onClick={() => scrollTo('#previews')} variant="ghost" icon={null}>
              Previews
            </Button>
          </Reveal>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-6 border-t border-bone/10 pt-8 md:grid-cols-4">
          {[
            ['Industry', p.industry],
            ['Project type', 'Concept — not a real client'],
            ['Services', p.tags.join(', ')],
            ['Deliverables', p.deliverables.join(', ')],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="mb-2 text-[12px] uppercase tracking-[0.2em] text-mute">{k}</dt>
              <dd className="text-[15px] leading-snug text-bone/85">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Hero visual with parallax */}
      <div ref={heroRef} className="relative mx-auto max-w-site px-3 md:px-6">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] md:aspect-[16/8] md:rounded-[2.5rem]" style={{ background: t.bg }}>
          <m.div style={{ y }} className="absolute inset-[-8%_0]">
            <ProjectCover slug={p.slug} title={`${p.fullName} key visual`} />
          </m.div>
        </div>
      </div>

      {/* Overview */}
      <section className="mx-auto grid max-w-site gap-10 px-5 py-28 md:px-10 md:py-36 lg:grid-cols-[220px_1fr]">
        <Eyebrow index="01">Overview</Eyebrow>
        <div className="grid gap-12 md:grid-cols-2">
          <Reveal as="p" className="text-2xl leading-snug tracking-tight md:text-3xl">
            {p.overview}
          </Reveal>
          <Reveal className="space-y-4 text-[17px] leading-relaxed text-bone/70" delay={150}>
            <p>{p.brief}</p>
            <p className="text-[14px] text-mute">
              This is a self-initiated studio concept. The business, people and content are fictional, and no results or
              statistics are claimed.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Objectives */}
      <section className="border-y border-bone/10 bg-ink-2">
        <div className="mx-auto grid max-w-site gap-10 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="02">Business objectives</Eyebrow>
          <ol className="grid gap-px overflow-hidden rounded-2xl bg-bone/10 sm:grid-cols-2">
            {p.objectives.map((o, i) => (
              <Reveal as="li" key={o} delay={i * 90} className="flex gap-5 bg-ink-2 p-7 md:p-9">
                <span className="font-serif text-3xl italic leading-none" style={{ color: isLight(t.accent) ? t.accent : t.accent2 }}>
                  0{i + 1}
                </span>
                <span className="text-lg leading-snug">{o}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Strategy */}
      <section className="mx-auto grid max-w-site gap-10 px-5 py-28 md:px-10 md:py-36 lg:grid-cols-[220px_1fr]">
        <Eyebrow index="03">Design strategy</Eyebrow>
        <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
          {p.strategy.map((s, i) => (
            <Reveal key={s.title} delay={(i % 2) * 120}>
              <h3 className="mb-4 text-3xl font-semibold tracking-[-0.03em]">{s.title}</h3>
              <p className="text-[17px] leading-relaxed text-bone/70">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Live previews */}
      <section id="previews" className="scroll-mt-24 py-24 md:py-32" style={{ background: t.bg, color: t.fg }}>
        <div className="mx-auto max-w-site px-5 md:px-10">
          <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-5 text-[12px] uppercase tracking-[0.22em] opacity-60" style={{ fontFamily: t.body }}>
                04 — Desktop & mobile
              </div>
              <h2 className="text-big" style={{ fontFamily: t.display }}>
                Try it right here.
              </h2>
            </div>
            <p className="max-w-md opacity-75" style={{ fontFamily: t.body }}>
              These previews are the real, working website — scroll, tap and book inside them, or open the full-screen demo.
            </p>
          </div>
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px]">
            <DesktopPreview src={demoSrc} title={p.fullName} />
            <MobilePreview src={demoSrc} title={p.fullName} />
          </div>
          <div className="mt-10 flex justify-center">
            <Link
              to={demoPath(p.slug)}
              className="inline-flex items-center gap-2 rounded-full px-7 py-4 text-[15px] font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: t.accent, color: t.onaccent, fontFamily: t.body }}
            >
              Open full-screen demo <ArrowIcon diag />
            </Link>
          </div>
        </div>
      </section>

      {/* Identity */}
      <section className="mx-auto grid max-w-site gap-10 px-5 py-28 md:px-10 md:py-36 lg:grid-cols-[220px_1fr]">
        <Eyebrow index="05">Brand identity</Eyebrow>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {p.palette.map((s, i) => (
              <Reveal
                key={s.hex}
                delay={i * 80}
                className="flex aspect-[3/4] flex-col justify-between rounded-2xl p-5"
                style={{ background: s.hex, color: isLight(s.hex) ? '#111' : '#fff' }}
              >
                <span className="text-[12px] uppercase tracking-[0.18em] opacity-70">0{i + 1}</span>
                <span>
                  <span className="block text-lg font-medium">{s.name}</span>
                  <span className="font-mono text-[12px] opacity-75">{s.hex}</span>
                </span>
              </Reveal>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
            <Reveal className="rounded-2xl p-8 md:p-10" style={{ background: t.card, color: t.fg }}>
              <div className="text-[12px] uppercase tracking-[0.18em] opacity-60" style={{ fontFamily: t.body }}>
                Display — {p.type.display}
              </div>
              <div className="mt-6 text-[clamp(3rem,7vw,6rem)] leading-[0.95]" style={{ fontFamily: t.display }}>
                {p.tagline}
              </div>
            </Reveal>
            <Reveal className="flex flex-col justify-between gap-8 rounded-2xl border border-bone/10 p-8 md:p-10" delay={120}>
              <div>
                <div className="text-[12px] uppercase tracking-[0.18em] text-mute">Body — {p.type.body}</div>
                <p className="mt-6 text-lg leading-relaxed text-bone/80" style={{ fontFamily: t.body }}>
                  {p.type.note}
                </p>
              </div>
              <div className="text-[13px] text-mute" style={{ fontFamily: t.body }}>
                ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-bone/10">
        <div className="mx-auto grid max-w-site gap-10 px-5 py-28 md:px-10 md:py-36 lg:grid-cols-[220px_1fr]">
          <Eyebrow index="06">Key features</Eyebrow>
          <div className="grid gap-5 sm:grid-cols-2">
            {p.features.map((f, i) => (
              <Reveal key={f.title} delay={i * 80} className="rounded-2xl border border-bone/10 p-7 transition-colors hover:border-bone/30">
                <div className="mb-8 h-2 w-2 rounded-full bg-ember" />
                <h3 className="mb-2 text-xl font-semibold tracking-tight">{f.title}</h3>
                <p className="text-bone/65">{f.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Share */}
      <section className="mx-auto max-w-site px-5 pb-28 md:px-10">
        <Reveal className="rounded-[1.75rem] border border-bone/10 bg-ink-2 p-7 md:p-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">Share this project</h2>
            <span className="text-[13px] text-mute">Permanent links — safe to use in emails and proposals</span>
          </div>
          <CopyRow label="Case study" url={absoluteUrl(caseStudyPath(p.slug))} />
          <CopyRow label="Live demo" url={absoluteUrl(demoPath(p.slug))} />
        </Reveal>
      </section>

      {/* Next project */}
      <Link
        to={caseStudyPath(next.slug)}
        className="group relative block overflow-hidden border-t border-bone/10"
        data-cursor="Next"
        style={{ background: next.theme.bg, color: next.theme.fg }}
      >
        <div className="mx-auto flex max-w-site flex-col gap-6 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-10 md:py-28">
          <div>
            <div className="mb-4 text-[12px] uppercase tracking-[0.22em] opacity-60" style={{ fontFamily: next.theme.body }}>
              Next concept
            </div>
            <div className="text-huge transition-transform duration-700 ease-expo group-hover:translate-x-4" style={{ fontFamily: next.theme.display }}>
              {next.fullName}
            </div>
          </div>
          <span
            className="flex h-20 w-20 items-center justify-center rounded-full transition-transform duration-700 ease-expo group-hover:rotate-[-45deg]"
            style={{ background: next.theme.accent, color: next.theme.onaccent }}
          >
            <ArrowIcon className="h-6 w-6" />
          </span>
        </div>
      </Link>
    </article>
  );
}
