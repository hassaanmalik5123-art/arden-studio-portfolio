import type { Project } from '../data/projects';

/**
 * Brand key visuals for each concept project, drawn as scalable SVG so they stay
 * crisp at any size and weigh only a few kilobytes. No stock photography.
 */
type CoverProps = { slug: string; className?: string; title?: string };

const svgProps = (title?: string) => ({
  viewBox: '0 0 800 600',
  preserveAspectRatio: 'xMinYMid slice',
  role: title ? 'img' : undefined,
  'aria-label': title,
  'aria-hidden': title ? undefined : true,
  xmlns: 'http://www.w3.org/2000/svg',
});

function Ondine({ className, title }: Omit<CoverProps, 'slug'>) {
  return (
    <svg {...svgProps(title)} className={className}>
      <defs>
        <linearGradient id="on-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EBD3C1" />
          <stop offset="1" stopColor="#D2AC92" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="#F4EEE6" />
      <path d="M410 600V262a190 190 0 0 1 380 0v338" fill="none" stroke="#B4664A" strokeOpacity=".45" />
      <path d="M432 600V262a168 168 0 0 1 336 0v338Z" fill="url(#on-g)" />
      <circle cx="600" cy="300" r="64" fill="#B4664A" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M432 ${400 + i * 34} C 500 ${370 + i * 34}, 560 ${440 + i * 34}, 640 ${400 + i * 34} S 740 ${372 + i * 34}, 768 ${392 + i * 34}`}
          fill="none"
          stroke="#FBF7F1"
          strokeWidth="2"
          strokeOpacity={0.85 - i * 0.12}
        />
      ))}
      <text x="52" y="110" fontFamily="Jost Variable, sans-serif" fontSize="13" letterSpacing="5" fill="#8A7A6E">
        ATELIER · CONCEPT
      </text>
      <text x="44" y="330" fontFamily="Cormorant Garamond Variable, serif" fontStyle="italic" fontSize="132" fill="#2A211C">
        Ondine
      </text>
      <text x="54" y="378" fontFamily="Jost Variable, sans-serif" fontSize="14" letterSpacing="7" fill="#8A7A6E">
        HAIR &amp; BEAUTY
      </text>
      <rect x="54" y="460" width="214" height="50" rx="25" fill="#2A211C" />
      <text x="161" y="491" textAnchor="middle" fontFamily="Jost Variable, sans-serif" fontSize="15" fill="#FFF8F0">
        Book appointment
      </text>
    </svg>
  );
}

function Ironwell({ className, title }: Omit<CoverProps, 'slug'>) {
  return (
    <svg {...svgProps(title)} className={className}>
      <rect width="800" height="600" fill="#0D0D0D" />
      <g stroke="#1D1D1D">
        {Array.from({ length: 21 }, (_, i) => (
          <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="600" />
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 40} x2="800" y2={i * 40} />
        ))}
      </g>
      <text x="34" y="248" fontFamily="Anton, Impact, sans-serif" fontSize="220" fill="#F2F2EE" letterSpacing="-2">
        IRON
      </text>
      <text x="34" y="452" fontFamily="Anton, Impact, sans-serif" fontSize="220" fill="none" stroke="#F2F2EE" strokeWidth="2" letterSpacing="-2">
        WELL
      </text>
      <g transform="rotate(-8.5 400 400)">
        <rect x="-60" y="368" width="920" height="64" fill="#D4FF3A" />
        <text x="-20" y="410" fontFamily="Archivo Variable, sans-serif" fontWeight="800" fontSize="22" letterSpacing="4" fill="#0D0D0D">
          PERFORMANCE CLUB — TRAIN WITH INTENT — PERFORMANCE CLUB — TRAIN WITH INTENT
        </text>
      </g>
      <circle cx="712" cy="96" r="44" fill="none" stroke="#D4FF3A" strokeWidth="2" />
      <text x="712" y="103" textAnchor="middle" fontFamily="Anton, sans-serif" fontSize="22" fill="#D4FF3A">
        IW
      </text>
      <text x="40" y="560" fontFamily="Archivo Variable, sans-serif" fontSize="14" letterSpacing="3" fill="#8A8A85">
        06:00 HIIT · 07:30 STRENGTH · 18:00 BOX
      </text>
    </svg>
  );
}

export function Villa({ variant = 0, stroke = '#1F3B30', accent = '#B08D57', className, width, height }: { variant?: number; stroke?: string; accent?: string; className?: string; width?: number; height?: number }) {
  // Procedural modernist houses for Halden listings: same language, different massing.
  const v = variant % 4;
  return (
    <svg viewBox="0 0 400 260" width={width} height={height} className={className} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx={v % 2 ? 90 : 310} cy="70" r="34" fill={accent} opacity=".8" />
      <g fill="none" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
        <line x1="10" y1="220" x2="390" y2="220" />
        {v === 0 && (
          <>
            <rect x="70" y="150" width="190" height="70" />
            <rect x="130" y="100" width="200" height="50" fill={stroke} fillOpacity=".07" />
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={90 + i * 34} y1="160" x2={90 + i * 34} y2="220" />)}
            <line x1="130" y1="125" x2="330" y2="125" />
          </>
        )}
        {v === 1 && (
          <>
            <path d="M60 220V130l80-50 80 50v90Z" />
            <rect x="220" y="150" width="120" height="70" fill={stroke} fillOpacity=".07" />
            <rect x="110" y="160" width="60" height="60" />
            <line x1="140" y1="160" x2="140" y2="220" />
            {[0, 1, 2].map((i) => <line key={i} x1={250 + i * 30} y1="150" x2={250 + i * 30} y2="220" />)}
          </>
        )}
        {v === 2 && (
          <>
            <rect x="80" y="80" width="120" height="140" />
            <rect x="200" y="140" width="140" height="80" fill={stroke} fillOpacity=".07" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1="80" y1={110 + i * 28} x2="200" y2={110 + i * 28} />)}
            <line x1="200" y1="170" x2="340" y2="170" />
          </>
        )}
        {v === 3 && (
          <>
            <path d="M50 220V150h300v70" />
            <path d="M90 150V105h220v45" fill={stroke} fillOpacity=".07" />
            <path d="M40 105h320" />
            {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={80 + i * 48} y1="160" x2={80 + i * 48} y2="220" />)}
          </>
        )}
        <rect x="40" y="226" width="220" height="10" fill={stroke} fillOpacity=".12" stroke="none" />
        <ellipse cx="360" cy="185" rx="18" ry="30" />
        <line x1="360" y1="215" x2="360" y2="220" />
        <ellipse cx="30" cy="192" rx="12" ry="22" />
      </g>
    </svg>
  );
}

function Halden({ className, title }: Omit<CoverProps, 'slug'>) {
  return (
    <svg {...svgProps(title)} className={className}>
      <rect width="800" height="600" fill="#F5F2EC" />
      <g transform="translate(320 170)">
        <Villa variant={0} width={460} height={299} />
      </g>
      <text x="50" y="150" fontFamily="Playfair Display Variable, serif" fontSize="100" fill="#12201B">
        Halden
      </text>
      <text x="56" y="196" fontFamily="Manrope Variable, sans-serif" fontSize="14" letterSpacing="9" fill="#B08D57">
        ESTATES
      </text>
      <rect x="50" y="410" width="270" height="128" fill="#FFFFFF" stroke="#DDD8CE" />
      <text x="72" y="452" fontFamily="Playfair Display Variable, serif" fontSize="22" fill="#12201B">
        The Linden House
      </text>
      <text x="72" y="478" fontFamily="Manrope Variable, sans-serif" fontSize="12" fill="#6F7A73">
        5 bed · 4 bath · Walled garden
      </text>
      <text x="72" y="514" fontFamily="Manrope Variable, sans-serif" fontSize="12" fontWeight="700" letterSpacing="2" fill="#1F3B30">
        VIEW PROPERTY →
      </text>
      <line x1="50" y1="580" x2="750" y2="580" stroke="#DDD8CE" />
    </svg>
  );
}

function Lumen({ className, title }: Omit<CoverProps, 'slug'>) {
  return (
    <svg {...svgProps(title)} className={className}>
      <defs>
        <linearGradient id="lu-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9EE3D0" />
          <stop offset="1" stopColor="#2F7F9E" />
        </linearGradient>
        <filter id="lu-s" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="18" floodColor="#0F2A3D" floodOpacity=".12" />
        </filter>
      </defs>
      <rect width="800" height="600" fill="#F7FAFC" />
      <circle cx="590" cy="290" r="220" fill="url(#lu-g)" />
      <circle cx="590" cy="290" r="130" fill="#FFFFFF" opacity=".22" />
      <path d="M512 318 Q590 392 668 318" fill="none" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
      <circle cx="545" cy="250" r="9" fill="#FFFFFF" />
      <circle cx="635" cy="250" r="9" fill="#FFFFFF" />
      <path d="M720 120l6 14 14 6-14 6-6 14-6-14-14-6 14-6Z" fill="#FFFFFF" />
      <text x="56" y="220" fontFamily="Plus Jakarta Sans Variable, sans-serif" fontWeight="800" fontSize="112" letterSpacing="-5" fill="#0F2A3D">
        lumen
      </text>
      <text x="62" y="264" fontFamily="Plus Jakarta Sans Variable, sans-serif" fontWeight="600" fontSize="22" fill="#2F7F9E">
        Dental Studio
      </text>
      <g filter="url(#lu-s)">
        <rect x="60" y="380" width="290" height="130" rx="24" fill="#FFFFFF" />
      </g>
      <circle cx="90" cy="414" r="6" fill="#22C55E" />
      <text x="106" y="419" fontFamily="Plus Jakarta Sans Variable, sans-serif" fontSize="14" fontWeight="600" fill="#0F2A3D">
        Open now
      </text>
      <text x="84" y="456" fontFamily="Plus Jakarta Sans Variable, sans-serif" fontSize="13" fill="#5E7487">
        Next available
      </text>
      <text x="84" y="488" fontFamily="Plus Jakarta Sans Variable, sans-serif" fontSize="22" fontWeight="700" fill="#0F2A3D">
        Tue · 10:30
      </text>
      <rect x="250" y="462" width="76" height="34" rx="17" fill="#2F7F9E" />
      <text x="288" y="484" textAnchor="middle" fontFamily="Plus Jakarta Sans Variable, sans-serif" fontSize="13" fontWeight="600" fill="#FFFFFF">
        Book
      </text>
    </svg>
  );
}

function Vesper({ className, title }: Omit<CoverProps, 'slug'>) {
  return (
    <svg {...svgProps(title)} className={className}>
      <defs>
        <radialGradient id="ve-r" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#C9A35B" stopOpacity=".38" />
          <stop offset="1" stopColor="#C9A35B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="#140C0C" />
      <circle cx="570" cy="320" r="320" fill="url(#ve-r)" />
      <circle cx="570" cy="320" r="172" fill="#1E1313" stroke="#C9A35B" strokeWidth="1.5" />
      <circle cx="570" cy="320" r="124" fill="none" stroke="#3A2626" />
      <circle cx="570" cy="320" r="48" fill="#7A1F2B" />
      <ellipse cx="530" cy="282" rx="22" ry="8" fill="#C9A35B" transform="rotate(-30 530 282)" />
      <ellipse cx="612" cy="352" rx="18" ry="6" fill="#C9A35B" transform="rotate(20 612 352)" />
      {[[520, 360], [620, 286], [596, 268], [540, 372], [628, 318]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 3 : 4.5} fill="#F1E6D6" opacity=".8" />
      ))}
      <text x="50" y="230" fontFamily="Fraunces Variable, serif" fontStyle="italic" fontSize="124" fill="#F1E6D6">
        Vesper
      </text>
      <text x="56" y="282" fontFamily="Fraunces Variable, serif" fontStyle="italic" fontSize="24" fill="#C9A35B">
        An evening, composed.
      </text>
      <line x1="56" y1="440" x2="276" y2="440" stroke="#C9A35B" strokeOpacity=".5" />
      <text x="56" y="474" fontFamily="Manrope Variable, sans-serif" fontSize="13" letterSpacing="4" fill="#A08F7C">
        TASTING · SEVEN COURSES
      </text>
      <text x="56" y="504" fontFamily="Manrope Variable, sans-serif" fontSize="13" letterSpacing="4" fill="#A08F7C">
        RESERVATIONS FROM 18:00
      </text>
    </svg>
  );
}

const map: Record<string, (p: Omit<CoverProps, 'slug'>) => JSX.Element> = {
  'ondine-salon': Ondine,
  'ironwell-gym': Ironwell,
  'halden-estates': Halden,
  'lumen-dental': Lumen,
  'vesper-dining': Vesper,
};

export default function ProjectCover({ slug, className = 'h-full w-full', title }: CoverProps) {
  const C = map[slug];
  return C ? <C className={className} title={title} /> : null;
}

/** Palette + type specimen board, rendered in each brand's own fonts. */
export function BrandBoard({ project, className = '' }: { project: Project; className?: string }) {
  const t = project.theme;
  return (
    <div className={`grid h-full w-full grid-rows-[1fr_auto] ${className}`} style={{ background: t.bg, color: t.fg }}>
      <div className="flex items-center justify-between gap-4 p-[7%]">
        <div>
          <div style={{ fontFamily: t.display }} className="text-[clamp(2.4rem,6vw,5rem)] leading-none">
            Aa
          </div>
          <div style={{ fontFamily: t.body, color: t.muted }} className="mt-3 text-[11px] uppercase tracking-[0.18em]">
            {project.type.display} / {project.type.body}
          </div>
        </div>
        <div style={{ fontFamily: t.display }} className="text-right text-[clamp(1.1rem,2.4vw,1.9rem)] leading-tight">
          {project.fullName}
          <div style={{ fontFamily: t.body, color: t.accent }} className="mt-1 text-[11px] uppercase tracking-[0.2em]">
            {project.tagline}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4">
        {project.palette.map((s) => (
          <div key={s.hex} className="aspect-[1/1.1] p-3" style={{ background: s.hex, color: isLight(s.hex) ? '#111' : '#fff' }}>
            <div className="text-[10px] font-medium leading-tight">{s.name}</div>
            <div className="text-[10px] opacity-70">{s.hex}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function isLight(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

/** Stylised mobile screen used in gallery tiles (the case study page shows the real live demo). */
export function MobileSnap({ project }: { project: Project }) {
  const t = project.theme;
  return (
    <div className="mx-auto h-full max-h-full w-auto" style={{ aspectRatio: '9 / 18.5' }}>
      <div className="relative h-full w-full overflow-hidden rounded-[2.2rem] border-[6px] border-[#1a1a1a] shadow-2xl" style={{ background: t.bg, color: t.fg }}>
        <div className="absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-[#1a1a1a]" />
        <div className="flex items-center justify-between px-4 pb-2 pt-8">
          <span style={{ fontFamily: t.display }} className="text-[15px]">
            {project.name}
          </span>
          <span className="flex flex-col gap-[3px]">
            <span className="h-px w-4" style={{ background: t.fg }} />
            <span className="h-px w-4" style={{ background: t.fg }} />
          </span>
        </div>
        <div className="aspect-[4/3] w-full overflow-hidden">
          <ProjectCover slug={project.slug} />
        </div>
        <div className="space-y-2 px-4 pt-4">
          <div style={{ fontFamily: t.display }} className="text-[18px] leading-tight">
            {project.tagline}
          </div>
          <div className="h-1.5 w-4/5 rounded" style={{ background: t.line }} />
          <div className="h-1.5 w-3/5 rounded" style={{ background: t.line }} />
          <div className="pt-2">
            <span className="inline-block rounded-full px-4 py-2 text-[10px] font-semibold" style={{ background: t.accent, color: t.onaccent, fontFamily: t.body }}>
              {project.features[0].title}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
