const AlumniLogo = ({
  size = 36,
  showWordmark = true,
  variant = 'dark',
  className = '',
}) => {
  const gradId = `ah-grad-${variant}-${size}`;
  const sheenId = `ah-sheen-${variant}-${size}`;
  const arcId = `ah-arc-${variant}-${size}`;

  const wordmarkColor = variant === 'light' ? '#ffffff' : '#0f172a';
  const accentColor = variant === 'light' ? '#a5f3fc' : '#4f46e5';

  return (
    <span
      className={`alumni-logo ${className}`.trim()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.max(8, Math.round(size * 0.28)),
        lineHeight: 1,
        verticalAlign: 'middle',
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        width={size}
        height={size}
        style={{ display: 'block', flexShrink: 0 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="52%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id={sheenId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={arcId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#c4b5fd" />
          </linearGradient>
        </defs>

        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${gradId})`} />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="15"
          fill={`url(#${sheenId})`}
          stroke="#ffffff"
          strokeOpacity="0.26"
          strokeWidth="1"
        />

        {/* Connected alumni hub arch */}
        <path
          d="M18 46 Q32 28 46 46"
          fill="none"
          stroke={`url(#${arcId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M18 46 L32 39 L46 46"
          fill="none"
          stroke="#a5f3fc"
          strokeOpacity="0.72"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Graduation mortarboard cap */}
        <path d="M32 13 L53 23 L32 32.5 L11 23 Z" fill="#ffffff" />
        <path
          d="M20 28.5 L32 34 L44 28.5 L42.5 34.5 Q32 39.2 21.5 34.5 Z"
          fill="#e0e7ff"
          fillOpacity="0.92"
        />

        {/* Tassel */}
        <path
          d="M32 22.8 Q43 24 49 28.5 L49 35.5"
          fill="none"
          stroke="#67e8f9"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="22.8" r="2.2" fill="#4f46e5" />
        <circle cx="49" cy="36.5" r="2.1" fill="#67e8f9" />

        {/* Community nodes */}
        <circle cx="18" cy="46.5" r="4.1" fill="#67e8f9" />
        <circle cx="18" cy="46.5" r="1.9" fill="#312e81" />

        <circle cx="32" cy="39.5" r="4.1" fill="#ffffff" />
        <circle cx="32" cy="39.5" r="1.9" fill="#4f46e5" />

        <circle cx="46" cy="46.5" r="4.1" fill="#c4b5fd" />
        <circle cx="46" cy="46.5" r="1.9" fill="#312e81" />
      </svg>

      {showWordmark && (
        <span
          style={{
            fontSize: Math.max(15, Math.round(size * 0.56)),
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: wordmarkColor,
          }}
        >
          Alumni<span style={{ color: accentColor }}>Hub</span>
        </span>
      )}
    </span>
  );
};

export default AlumniLogo;
