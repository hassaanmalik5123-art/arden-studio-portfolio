import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { useParams } from 'react-router-dom';
import { isLight } from '../components/covers';
import { site } from '../config/site';
import { demoPath, getProject, themeVars } from '../data/projects';
import { useHead } from '../lib/hooks';
import NotFoundDemo from './shared/NotFoundDemo';
import { ConceptBar, embedded } from './shared/ui';

const demos: Record<string, ComponentType> = {
  'ondine-salon': lazy(() => import('./ondine/Ondine')),
  'ironwell-gym': lazy(() => import('./ironwell/Ironwell')),
  'halden-estates': lazy(() => import('./halden/Halden')),
  'lumen-dental': lazy(() => import('./lumen/Lumen')),
  'vesper-dining': lazy(() => import('./vesper/Vesper')),
};

export default function DemoRouter() {
  const { slug = '' } = useParams();
  const p = getProject(slug);
  const Demo = demos[slug];

  useHead({
    title: p ? `${p.fullName} — live concept demo | ${site.name}` : `Demo not found | ${site.name}`,
    description: p ? `Interactive concept website for a ${p.industry.toLowerCase()}, designed and built by ${site.name}. ${p.tagline}` : site.description,
    path: p ? demoPath(p.slug) : '/404',
    image: p ? `/og/${p.slug}.png` : undefined,
    noindex: !p,
  });

  useEffect(() => {
    if (!p) return;
    const prev = document.body.style.background;
    document.body.style.background = p.theme.bg;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.theme.bg);
    document.documentElement.style.colorScheme = isLight(p.theme.bg) ? 'light' : 'dark';
    window.scrollTo(0, 0);
    return () => {
      document.body.style.background = prev;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0A0A0B');
      document.documentElement.style.colorScheme = '';
    };
  }, [p]);

  if (!p || !Demo) return <NotFoundDemo />;

  return (
    <div style={{ ...themeVars(p.theme), ['--bar' as string]: embedded() ? '0px' : '36px' }} className="min-h-screen bg-d-bg font-d-body text-d-fg antialiased">
      <ConceptBar slug={p.slug} name={p.fullName} />
      <div style={{ paddingTop: embedded() ? 0 : 36 }}>
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <Demo />
        </Suspense>
      </div>
    </div>
  );
}
