/**
 * Hero background: a blue glow whose top edge is a slope, low on the left (where the title sits) and
 * rising to the right. The edge is softened and broken up with noise, so it dissolves into grain like a
 * gradient on film. Colours per theme: .hk-ridge in app/hackathon/hackathon.css.
 */
const SLOPE = "M0 560V376C250 372 500 338 760 262C1010 190 1190 92 1440 52V560H0Z"

export function RidgeArt({ id = "hk-ridge" }: { id?: string }) {
  return (
    <svg className="hk-ridge hk-hero-art" viewBox="0 0 1440 420" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-fill`} gradientUnits="userSpaceOnUse" x1="0" y1="52" x2="0" y2="420">
          <stop offset="0" style={{ stopColor: "var(--r0)" }} />
          <stop offset="0.38" style={{ stopColor: "var(--r1)" }} />
          <stop offset="0.78" style={{ stopColor: "var(--r2)" }} />
          <stop offset="1" style={{ stopColor: "var(--r3)" }} />
        </linearGradient>
        <filter id={`${id}-grain`} x="-5%" y="-30%" width="110%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="26" result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="soft" in2="noise" scale="54" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`${id}-halo`} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="70" />
        </filter>
      </defs>
      {/* a wide, faint halo above the slope gives the ridge some air */}
      <path d={SLOPE} transform="translate(0 -70)" fill="var(--halo)" filter={`url(#${id}-halo)`} />
      <path d={SLOPE} fill={`url(#${id}-fill)`} filter={`url(#${id}-grain)`} />
    </svg>
  )
}
