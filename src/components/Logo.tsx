export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  // An arch (doorway) forming an "A" — Arden's mark: an entrance to something new.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <path d="M6 29V15a10 10 0 0 1 20 0v14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M6 20.5h20" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="12.2" r="2.4" fill="#FF5A36" />
    </svg>
  );
}

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="text-[19px] font-semibold tracking-[-0.03em]">
        Arden <span className="font-serif text-[21px] font-normal italic tracking-normal">Studio</span>
      </span>
    </span>
  );
}
