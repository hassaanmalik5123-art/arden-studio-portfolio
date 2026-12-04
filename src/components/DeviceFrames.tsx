import { useEffect, useRef, useState } from 'react';
import { useInView } from '../lib/hooks';

function useScaledFrame(baseWidth: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / baseWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [baseWidth]);
  return [ref, scale] as const;
}

/** Live desktop preview: the real demo rendered at 1440px and scaled to fit. */
export function DesktopPreview({ src, title }: { src: string; title: string }) {
  const W = 1440;
  const H = 900;
  const [ref, scale] = useScaledFrame(W);
  const [viewRef, inView] = useInView<HTMLDivElement>({ rootMargin: '400px 0px' });
  const [loaded, setLoaded] = useState(false);

  return (
    <div ref={viewRef} className="overflow-hidden rounded-xl border border-bone/10 bg-[#1b1b1e] shadow-2xl md:rounded-2xl">
      <div className="flex items-center gap-3 border-b border-white/5 px-4 py-3">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </span>
        <span className="mx-auto truncate rounded-md bg-white/5 px-4 py-1 text-[11px] text-bone/50">Desktop · live demo</span>
      </div>
      <div ref={ref} className="relative w-full overflow-hidden" style={{ height: H * scale }}>
        {!loaded && <div className="absolute inset-0 animate-pulse bg-ink-3" />}
        {inView && (
          <iframe
            src={src}
            title={`${title} — desktop live demo`}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            className="absolute left-0 top-0 origin-top-left border-0"
            style={{ width: W, height: H, transform: `scale(${scale})` }}
          />
        )}
      </div>
    </div>
  );
}

/** Live mobile preview at iPhone-class dimensions. */
export function MobilePreview({ src, title }: { src: string; title: string }) {
  const W = 390;
  const H = 844;
  const [ref, scale] = useScaledFrame(W);
  const [viewRef, inView] = useInView<HTMLDivElement>({ rootMargin: '400px 0px' });
  const [loaded, setLoaded] = useState(false);

  return (
    <div ref={viewRef} className="mx-auto w-full max-w-[340px]">
      <div className="rounded-[2.8rem] border border-bone/15 bg-[#111] p-2.5 shadow-2xl">
        <div className="relative flex h-7 items-center justify-center rounded-t-[2.3rem] bg-black" aria-hidden="true">
          <span className="h-[18px] w-24 rounded-full bg-[#1c1c1c]" />
        </div>
        <div ref={ref} className="relative overflow-hidden rounded-b-[2.3rem]" style={{ height: H * scale }}>
          {!loaded && <div className="absolute inset-0 animate-pulse bg-ink-3" />}
          {inView && (
            <iframe
              src={src}
              title={`${title} — mobile live demo`}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{ width: W, height: H, transform: `scale(${scale})` }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
