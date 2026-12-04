import { Link } from 'react-router-dom';
import { hasEmail, hasWhatsApp, mailtoLink, site, whatsappLink } from '../config/site';
import { caseStudyPath, projects } from '../data/projects';
import { useSmooth } from '../lib/smooth';
import ContactButtons from './ContactButtons';
import { LogoMark } from './Logo';
import { navLinks, useSectionNav } from './Nav';
import { ArrowIcon, SplitText } from './primitives';

export default function Footer() {
  const go = useSectionNav();
  const { scrollTo } = useSmooth();
  const socials = Object.entries(site.socials).filter(([, url]) => url);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-bone/10 bg-ink">
      <div className="mx-auto max-w-site px-5 pb-10 pt-24 md:px-10 md:pt-32">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="mb-6 text-[12px] uppercase tracking-[0.22em] text-mute">Have a project in mind?</p>
            <h2 className="text-huge font-semibold">
              <SplitText text="Let’s make it remarkable." italicWords={['remarkable']} />
            </h2>
          </div>
          <div className="lg:justify-self-end">
            <ContactButtons />
          </div>
        </div>

        <div className="mt-24 grid gap-10 border-t border-bone/10 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <LogoMark className="h-10 w-10" />
            <p className="mt-5 max-w-[16rem] text-sm leading-relaxed text-mute">
              {site.name} — {site.tagline}
            </p>
            {site.contact.location && <p className="mt-3 text-sm text-bone/70">{site.contact.location}</p>}
          </div>

          <div>
            <h3 className="mb-4 text-[12px] uppercase tracking-[0.22em] text-mute">Studio</h3>
            <ul className="space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a href={`${import.meta.env.BASE_URL}#${l.id}`} onClick={go(l.id)} className="link-underline text-bone/85 hover:text-bone">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={`${import.meta.env.BASE_URL}#contact`} onClick={go('contact')} className="link-underline text-bone/85 hover:text-bone">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[12px] uppercase tracking-[0.22em] text-mute">Concept work</h3>
            <ul className="space-y-2.5">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link to={caseStudyPath(p.slug)} className="link-underline text-bone/85 hover:text-bone">
                    {p.fullName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[12px] uppercase tracking-[0.22em] text-mute">Connect</h3>
            <ul className="space-y-2.5">
              {hasEmail() && (
                <li>
                  <a href={mailtoLink()} className="link-underline text-bone/85 hover:text-bone">
                    {site.contact.email}
                  </a>
                </li>
              )}
              {hasWhatsApp() && (
                <li>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link-underline text-bone/85 hover:text-bone">
                    WhatsApp
                  </a>
                </li>
              )}
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="link-underline capitalize text-bone/85 hover:text-bone">
                    {name}
                  </a>
                </li>
              ))}
              {!hasEmail() && !hasWhatsApp() && socials.length === 0 && (
                <li>
                  <a href={`${import.meta.env.BASE_URL}#contact`} onClick={go('contact')} className="link-underline text-bone/85 hover:text-bone">
                    Project inquiry form
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden px-3">
        <div className="translate-y-[18%] whitespace-nowrap text-center text-[21vw] font-semibold leading-[0.8] tracking-[-0.06em] text-bone/[0.06]">
          Arden <span className="font-serif font-normal italic">Studio</span>
        </div>
      </div>

      <div className="relative border-t border-bone/10">
        <div className="mx-auto flex max-w-site flex-col gap-4 px-5 py-6 text-[13px] text-mute md:flex-row md:items-center md:justify-between md:px-10">
          <p>© {year} {site.name}. All portfolio projects shown are concepts created by the studio.</p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex items-center gap-2 self-start text-bone/80 hover:text-bone md:self-auto"
          >
            Back to top
            <ArrowIcon className="h-3.5 w-3.5 -rotate-90 transition-transform duration-500 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>
    </footer>
  );
}
