import { Button } from '../components/primitives';
import { site } from '../config/site';
import { useHead } from '../lib/hooks';

export default function NotFound() {
  useHead({
    title: `Page not found | ${site.name}`,
    description: 'The page you are looking for does not exist.',
    path: '/404',
    noindex: true,
  });
  return (
    <section className="mx-auto flex min-h-[80vh] max-w-site flex-col justify-center px-5 pt-32 md:px-10">
      <p className="mb-6 text-[12px] uppercase tracking-[0.22em] text-mute">Error 404</p>
      <h1 className="text-mega font-semibold">
        Lost the <span className="font-serif font-normal italic text-ember">thread.</span>
      </h1>
      <p className="mt-8 max-w-md text-lg text-bone/70">This page doesn’t exist — but plenty of good work does.</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Button to="/">Back to home</Button>
        <Button to="/#work" variant="ghost">
          See the work
        </Button>
      </div>
    </section>
  );
}
