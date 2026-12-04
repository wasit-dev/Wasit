/**
 * Hero background: a gradient whose top edge is a slope, low on the left (where the title sits) and
 * rising past the top on the right. Deep blue at the edge, brighter below, near white at the base. The
 * edge is softened and dissolved into grain, and the grain also runs through the gradient itself, like
 * a film gradient. Colours per theme: .hk-ridge in app/hackathon/hackathon.css.
 */
const SLOPE = "M0 560V372C240 366 470 330 720 238C960 150 1180 30 1440 -50V560H0Z"

export function RidgeArt({ id = "hk-ridge" }: { id?: string }) {
  return (
    <svg className="hk-ridge hk-hero-art" viewBox="0 0 1440 420" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-fill`} gradientUnits="userSpaceOnUse" x1="0" y1="-50" x2="0" y2="430">
          <stop offset="0" style={{ stopColor: "var(--r0)" }} />
          <stop offset="0.22" style={{ stopColor: "var(--r1)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--r2)" }} />
          <stop offset="0.8" style={{ stopColor: "var(--r3)" }} />
          <stop offset="1" style={{ stopColor: "var(--r4)" }} />
        </linearGradient>
        <filter id={`${id}-grain`} x="-5%" y="-30%" width="110%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="soft" in2="noise" scale="110" xChannelSelector="R" yChannelSelector="G" result="edge" />
          <feColorMatrix in="noise" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="gray" />
          <feComposite in="edge" in2="gray" operator="arithmetic" k1="0" k2="1" k3="0.16" k4="-0.08" result="speckled" />
          <feComposite in="speckled" in2="edge" operator="in" />
        </filter>
        <filter id={`${id}-halo`} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="80" />
        </filter>
      </defs>
      <path d={SLOPE} transform="translate(0 -90)" fill="var(--halo)" filter={`url(#${id}-halo)`} />
      <path d={SLOPE} fill={`url(#${id}-fill)`} filter={`url(#${id}-grain)`} />
    </svg>
  )
}
