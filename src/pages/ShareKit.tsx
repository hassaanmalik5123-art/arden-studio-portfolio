import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectCover from '../components/covers';
import { ConceptBadge } from '../components/primitives';
import { absoluteUrl, site } from '../config/site';
import { caseStudyPath, demoPath, projects } from '../data/projects';
import { copyText, useHead } from '../lib/hooks';

function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        setDone(await copyText(text));
        window.setTimeout(() => setDone(false), 1600);
      }}
      className="shrink-0 rounded-full border border-bone/20 px-3.5 py-1.5 text-[12px] transition-colors hover:border-ember hover:text-ember"
    >
      <span aria-live="polite">{done ? 'Copied ✓' : label}</span>
    </button>
  );
}

/**
 * Share kit — a utility page (not indexed by search engines) listing the permanent
 * URL of every concept project, ready to paste into LocalLead AI or outreach emails.
 */
export default function ShareKit() {
  useHead({
    title: `Share kit — project links | ${site.name}`,
    description: 'Permanent links to every Arden Studio concept project, ready for outreach.',
    path: '/links/',
    noindex: true,
  });

  const home = absoluteUrl('/');
  const all = projects
    .map((p) => `${p.fullName} (${p.industry}): ${absoluteUrl(caseStudyPath(p.slug))}`)
    .join('\n');
  const json = JSON.stringify(
    {
      portfolio: home,
      projects: projects.map((p) => ({
        slug: p.slug,
        name: p.fullName,
        industry: p.industry,
        niche: p.niche,
        caseStudy: absoluteUrl(caseStudyPath(p.slug)),
        liveDemo: absoluteUrl(demoPath(p.slug)),
      })),
    },
    null,
    2,
  );

  return (
    <section className="mx-auto max-w-site px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <p className="mb-4 text-[12px] uppercase tracking-[0.22em] text-mute">Utility page · not indexed</p>
      <h1 className="text-huge font-semibold">
        Share <span className="font-serif font-normal italic">kit</span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-bone/70">
        Permanent, shareable links for every concept project. Paste the portfolio URL into LocalLead AI, and use the matching
        project link in outreach to each type of business. Every project is clearly labelled as a concept.
      </p>

      <div className="mt-12 flex flex-col gap-3 rounded-2xl border border-ember/40 bg-ember/5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="text-[12px] uppercase tracking-[0.18em] text-ember">Portfolio URL</div>
          <div className="truncate font-mono text-[15px]">{home}</div>
        </div>
        <Copy text={home} label="Copy portfolio URL" />
      </div>

      <ul className="mt-8 space-y-4">
        {projects.map((p) => {
          const cs = absoluteUrl(caseStudyPath(p.slug));
          const demo = absoluteUrl(demoPath(p.slug));
          const snippet = `I put together a concept website for a ${p.industry.toLowerCase()} to show what's possible — you can try the live version here: ${demo}`;
          return (
            <li key={p.slug} className="grid gap-5 rounded-2xl border border-bone/10 bg-ink-2 p-5 md:grid-cols-[180px_1fr] md:p-6">
              <Link to={caseStudyPath(p.slug)} className="block aspect-[4/3] overflow-hidden rounded-xl">
                <ProjectCover slug={p.slug} />
              </Link>
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold">{p.fullName}</h2>
                  <ConceptBadge className="text-mute" />
                </div>
                <p className="text-[14px] text-mute">Best for outreach to: {p.outreach}</p>
                {[
                  ['Case study', cs],
                  ['Live demo', demo],
                ].map(([k, url]) => (
                  <div key={k} className="flex items-center justify-between gap-3 border-t border-bone/10 pt-3">
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-[0.18em] text-mute">{k}</div>
                      <div className="truncate font-mono text-[13px] text-bone/85">{url}</div>
                    </div>
                    <Copy text={url} />
                  </div>
                ))}
                <div className="flex items-start justify-between gap-3 border-t border-bone/10 pt-3">
                  <p className="text-[13px] italic text-bone/65">“{snippet}”</p>
                  <Copy text={snippet} label="Copy line" />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-bone/10 p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">All case study links</h2>
            <Copy text={all} label="Copy all" />
          </div>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-mono text-[12px] text-bone/70" data-lenis-prevent>
            {all}
          </pre>
        </div>
        <div className="rounded-2xl border border-bone/10 p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">JSON (for integrations)</h2>
            <Copy text={json} label="Copy JSON" />
          </div>
          <pre className="max-h-64 overflow-auto font-mono text-[12px] text-bone/70" data-lenis-prevent>
            {json}
          </pre>
          <p className="mt-3 text-[12px] text-mute">
            Also published at <span className="font-mono">{absoluteUrl('/projects.json')}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
