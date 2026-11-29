interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  subtitle?: string
  inverted?: boolean
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle = 'Live Marketplace',
  inverted = false,
}: BrandLogoProps) {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  }

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSizes[size]} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ap-brand-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="ap-brand-gold" x1="16" y1="44" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ap-brand-bg)" />
        <rect
          x="2.75"
          y="2.75"
          width="58.5"
          height="58.5"
          rx="15.25"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        <g transform="rotate(-38 30 28)">
          <rect x="21" y="13" width="18" height="10" rx="3" fill="#FFFFFF" />
          <rect x="18" y="15" width="3" height="6" rx="1.5" fill="#93C5FD" />
          <rect x="39" y="15" width="3" height="6" rx="1.5" fill="#93C5FD" />
          <rect x="28" y="23" width="4" height="22" rx="2" fill="#E2E8F0" />
        </g>
        <rect x="15" y="45" width="34" height="5.5" rx="2.75" fill="url(#ap-brand-gold)" />
        <rect x="20" y="52.5" width="24" height="2.5" rx="1.25" fill="#FFFFFF" fillOpacity="0.35" />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-extrabold tracking-tight ${titleSizes[size]} ${
              inverted ? 'text-white' : 'text-foreground'
            }`}
          >
            Auction<span className={inverted ? 'text-amber-400' : 'text-primary'}>Pro</span>
          </span>
          {subtitle && (
            <span
              className={`text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${
                inverted ? 'text-slate-300' : 'text-muted-foreground'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
