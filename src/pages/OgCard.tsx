import { useParams } from 'react-router-dom';
import ProjectCover from '../components/covers';
import { LogoMark } from '../components/Logo';
import { getProject } from '../data/projects';

/**
 * Development-only route (/__og/:slug) used by scripts/og-images.mjs to render
 * 1200×630 social preview images and app icons. Not included in production builds.
 */
export default function OgCard() {
  const { slug = 'default' } = useParams();
  if (slug === 'icon') {
    return (
      <div id="og" className="flex h-[512px] w-[512px] items-center justify-center rounded-[112px] bg-ink text-bone">
        <LogoMark className="h-[340px] w-[340px]" />
      </div>
    );
  }
  const p = getProject(slug);
  return (
    <div id="og" className="relative flex h-[630px] w-[1200px] overflow-hidden bg-ink text-bone">
      <div className="flex w-[520px] shrink-0 flex-col justify-between p-14">
        <div className="flex items-center gap-3 text-[22px] font-semibold tracking-tight">
          <LogoMark className="h-9 w-9" /> Arden <span className="-ml-1.5 font-serif font-normal italic">Studio</span>
        </div>
        <div>
          {p ? (
            <>
              <div className="mb-5 inline-flex rounded-full border border-bone/30 px-4 py-1.5 text-[15px] uppercase tracking-[0.18em] text-bone/70">Concept project</div>
              <div className="text-[64px] font-semibold leading-[0.95] tracking-[-0.04em]">{p.fullName}</div>
              <div className="mt-4 text-[24px] text-ember">{p.industry}</div>
            </>
          ) : (
            <>
              <div className="text-[70px] font-semibold leading-[0.92] tracking-[-0.045em]">
                Design that inspires. Digital that <span className="font-serif font-normal italic">delivers.</span>
              </div>
            </>
          )}
        </div>
        <div className="text-[18px] text-bone/55">Websites · Branding · Growth · AI Automation</div>
      </div>
      <div className="relative flex-1 overflow-hidden">
        {p ? (
          <ProjectCover slug={p.slug} />
        ) : (
          <div className="grid h-full grid-cols-2 grid-rows-2 gap-3 p-3">
            {['ondine-salon', 'ironwell-gym', 'halden-estates', 'vesper-dining'].map((s) => (
              <div key={s} className="overflow-hidden rounded-2xl">
                <ProjectCover slug={s} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
