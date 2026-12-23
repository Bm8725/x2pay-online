export function LocaleFlag({ code, className = "h-3.5 w-5" }: { code: string; className?: string }) {
  if (code === "ro") {
    return (
      <svg viewBox="0 0 3 2" className={`shrink-0 rounded-[2px] shadow-2xs ${className}`} aria-hidden="true">
        <rect width="1" height="2" x="0" fill="#002B7F" />
        <rect width="1" height="2" x="1" fill="#FCD116" />
        <rect width="1" height="2" x="2" fill="#CE1126" />
      </svg>
    );
  }

  if (code === "hu") {
    return (
      <svg viewBox="0 0 3 2" className={`shrink-0 rounded-[2px] shadow-2xs ${className}`} aria-hidden="true">
        <rect width="3" height="0.67" y="0" fill="#CE2939" />
        <rect width="3" height="0.67" y="0.67" fill="#FFFFFF" />
        <rect width="3" height="0.67" y="1.33" fill="#477050" />
      </svg>
    );
  }

  // EN (UK)
  return (
    <svg viewBox="0 0 60 30" className={`shrink-0 rounded-[2px] shadow-2xs ${className}`} aria-hidden="true">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}
