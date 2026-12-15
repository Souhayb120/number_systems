/** Radix mark: a binary "1" tile turning into a hex "F" tile. Keep in sync with public/favicon.svg. */
export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="1" y="1" width="18" height="18" rx="5" fill="var(--color-bin)" />
      <text x="9" y="14.5" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fontSize="13" fill="var(--color-paper)">
        1
      </text>
      <rect x="13" y="13" width="18" height="18" rx="5" fill="var(--color-hex)" stroke="var(--color-paper)" strokeWidth="2" />
      <text x="22" y="26.5" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fontSize="13" fill="var(--color-paper)">
        F
      </text>
    </svg>
  )
}
