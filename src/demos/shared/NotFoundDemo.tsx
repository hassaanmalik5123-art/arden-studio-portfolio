import { Link } from 'react-router-dom';

export default function NotFoundDemo() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink px-6 text-center text-bone">
      <p className="text-[12px] uppercase tracking-[0.22em] text-mute">Demo not found</p>
      <h1 className="text-4xl font-semibold">This demo doesn’t exist.</h1>
      <Link to="/#work" className="rounded-full bg-ember px-6 py-3 font-medium text-ink">
        See all concept projects
      </Link>
    </main>
  );
}
