/**
 * Hand-inked collage illustrations for the Hackathon and Community headers: black ink, flat colour
 * and a rough edge from an SVG displacement filter. There is no frame or grid; the ground strokes at
 * the bottom reach the edge of the header so the drawing runs straight into the page below.
 * Colours are CSS variables (.hk-ill in app/hackathon/hackathon.css) so both themes read well.
 */
function Rough({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
      </filter>
    </defs>
  )
}

const BOLT = "M0 0 L22 0 L-4 62 L16 62 L-34 150 L-20 84 L-40 84 Z"

function Bolts() {
  return (
    <g className="ill-ink">
      <path d={BOLT} transform="translate(330 24) scale(0.9)" />
      <path d={BOLT} transform="translate(560 210) rotate(28) scale(0.7)" />
      <path d="M470 60 l14 -4 l-12 34 z" />
    </g>
  )
}

function Sparks() {
  const lines = ["M395 40 l-8 -22", "M420 52 l2 -24", "M448 46 l14 -20", "M585 150 l22 -6", "M590 178 l24 6", "M560 120 l16 -16"]
  return (
    <g className="ill-spark">
      {lines.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  )
}

function Ground() {
  return (
    <g className="ill-ink">
      <path d="M40 372 L210 358 L330 396 L560 378 L604 392 L470 412 L260 414 L120 404 Z" />
      <path d="M20 392 L90 384 L70 402 Z" />
      <path d="M520 400 L600 396 L590 412 Z" />
    </g>
  )
}

/** Hackathon: a laptop whose screen shows a verified payment, with a "402!" burst. */
export function HackathonIllustration() {
  const f = "hk-ill-rough-a"
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Rough id={f} />
      <g filter={`url(#${f})`}>
        {/* paper stack behind the laptop */}
        <g className="ill-paper">
          <rect x="70" y="150" width="120" height="150" transform="rotate(-6 130 225)" />
          <rect x="84" y="196" width="120" height="120" transform="rotate(4 144 256)" />
        </g>
        <Ground />
        {/* laptop: screen, base, keys */}
        <polygon className="ill-screen" points="170,118 360,98 374,290 182,302" />
        <polygon className="ill-base" points="172,298 374,288 504,338 300,390" />
        <polygon className="ill-keys" points="214,318 362,311 436,338 290,352" />
        <path className="ill-keyline" d="M236 324 L376 318 M252 332 L396 326 M270 340 L414 334" />
        {/* the coin with a check mark */}
        <circle className="ill-coin" cx="272" cy="204" r="54" />
        <circle className="ill-coin-ring" cx="272" cy="204" r="40" />
        <path className="ill-check" d="M250 206 l16 17 l32 -38" />
        {/* the burst */}
        <polygon className="ill-label" points="392,86 566,48 580,128 408,164" />
        <text x="404" y="140" transform="rotate(-10 404 140)" className="ill-text">402!</text>
        <Bolts />
      </g>
      <Sparks />
    </svg>
  )
}

/** Community: two speech bubbles and a paper plane. */
export function CommunityIllustration() {
  const f = "hk-ill-rough-b"
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Rough id={f} />
      <g filter={`url(#${f})`}>
        <g className="ill-paper">
          <rect x="70" y="170" width="120" height="140" transform="rotate(-5 130 240)" />
        </g>
        <Ground />
        {/* big bubble */}
        <path className="ill-coin" d="M150 120 L400 100 Q430 98 432 128 L440 262 Q441 290 412 292 L270 300 L206 346 L214 304 L168 306 Q140 308 138 280 L130 146 Q128 122 150 120 Z" />
        <text x="196" y="236" transform="rotate(-4 196 236)" className="ill-text ill-text--light">HI!</text>
        {/* small bubble */}
        <path className="ill-label" d="M440 190 L572 176 Q596 174 598 198 L602 262 Q603 284 580 286 L548 288 L520 322 L520 292 L462 296 Q440 298 438 276 L434 214 Q433 192 440 190 Z" />
        <path className="ill-keyline" d="M470 224 L564 216 M472 248 L540 244" />
        {/* paper plane */}
        <path className="ill-plane" d="M470 64 L596 20 L520 124 L506 88 Z" />
        <path className="ill-keyline" d="M506 88 L596 20" />
        <Bolts />
      </g>
      <Sparks />
    </svg>
  )
}
