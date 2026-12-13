/** Red wireframe planet from the WEBBOND logo. */
export default function WebbondGlobe({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={className}>
      <defs>
        <radialGradient id="wb-globe" cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#ff6b5e" />
          <stop offset="0.55" stopColor="#e3211b" />
          <stop offset="1" stopColor="#8f0d0a" />
        </radialGradient>
      </defs>
      <g stroke="url(#wb-globe)" strokeWidth="1.3">
        <circle cx="20" cy="20" r="17" />
        <ellipse cx="20" cy="20" rx="6" ry="17" />
        <ellipse cx="20" cy="20" rx="11.5" ry="17" />
        <path d="M20 3v34" />
        <path d="M3 20h34M5.2 12h29.6M5.2 28h29.6M9.5 6.6h21M9.5 33.4h21" />
      </g>
    </svg>
  );
}
