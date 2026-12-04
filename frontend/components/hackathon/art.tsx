/**
 * Vector art for the hackathon pages: glass cubes over a planet's horizon.
 * It is drawn in SVG (not a bitmap) so it stays sharp at any size and screen.
 * Colours come from CSS variables (see app/hackathon/hackathon.css), so the
 * same drawing follows the light and dark themes.
 */

type Pt = [number, number]

const pts = (...a: Pt[]) => a.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ")

/** One isometric glass cube: three faces, a smaller cube inside for depth, and bright edges. */
function Cube({ cx, cy, s, blur, opacity = 1 }: { cx: number; cy: number; s: number; blur?: string; opacity?: number }) {
  const hex = (r: number, ox = 0, oy = 0): Pt[] =>
    [-90, -30, 30, 90, 150, 210].map((d) => [cx + ox + r * Math.cos((d * Math.PI) / 180), cy + oy + r * Math.sin((d * Math.PI) / 180)])
  const face = (v: Pt[], c: Pt) => ({
    top: pts(v[0], v[1], c, v[5]),
    right: pts(v[1], v[2], v[3], c),
    left: pts(v[5], c, v[3], v[4]),
  })
  const outer = hex(s)
  const oc: Pt = [cx, cy]
  const o = face(outer, oc)
  const ix = s * 0.1
  const iy = s * 0.12
  const inner = hex(s * 0.52, ix, iy)
  const ic: Pt = [cx + ix, cy + iy]
  const i = face(inner, ic)

  return (
    <g opacity={opacity} filter={blur ? `url(#${blur})` : undefined}>
      <polygon points={o.left} className="hk-f-left" />
      <polygon points={o.right} className="hk-f-right" />
      <polygon points={o.top} className="hk-f-top" />
      <polygon points={i.left} className="hk-f-left hk-f-in" />
      <polygon points={i.right} className="hk-f-right hk-f-in" />
      <polygon points={i.top} className="hk-f-top hk-f-in" />
      <polyline points={pts(outer[5], oc, outer[1])} className="hk-edge-soft" fill="none" />
      <line x1={oc[0]} y1={oc[1]} x2={outer[3][0]} y2={outer[3][1]} className="hk-edge-soft" />
      <polygon points={pts(...outer)} className="hk-edge" fill="none" />
      <polygon points={pts(...inner)} className="hk-edge-soft" fill="none" />
    </g>
  )
}

/** Shared definitions: the rim light, the planet body, a glow and a soft blur. */
function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-rim`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" style={{ stopColor: "var(--rim2)", stopOpacity: 0 }} />
        <stop offset="0.45" style={{ stopColor: "var(--rim2)" }} />
        <stop offset="1" style={{ stopColor: "var(--rim1)" }} />
      </linearGradient>
      <radialGradient id={`${uid}-body`} cx="0.5" cy="0" r="1">
        <stop offset="0" style={{ stopColor: "var(--planet1)" }} />
        <stop offset="1" style={{ stopColor: "var(--planet2)" }} />
      </radialGradient>
      <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" style={{ stopColor: "var(--rim2)", stopOpacity: 0.35 }} />
        <stop offset="1" style={{ stopColor: "var(--rim2)", stopOpacity: 0 }} />
      </radialGradient>
      <filter id={`${uid}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
    </defs>
  )
}

/** The wide header picture of /hackathon. The subject sits on the right; the left stays clear for text. */
export function HeroArt() {
  const uid = "hk-hero"
  // The planet is a big circle whose top edge sweeps from the bottom middle to the top right.
  const planet = { cx: 1560, cy: 860, r: 760 }
  return (
    <svg className="hk-art hk-hero-art" viewBox="0 0 1440 420" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <ellipse cx="1230" cy="150" rx="420" ry="230" fill={`url(#${uid}-glow)`} />
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill={`url(#${uid}-body)`} />
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="14" opacity="0.55" filter={`url(#${uid}-soft)`} />
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="2.5" />
      <Cube cx={1250} cy={232} s={22} blur={`${uid}-blur`} opacity={0.65} />
      <Cube cx={1100} cy={196} s={46} />
      <Cube cx={1395} cy={176} s={38} />
      <Cube cx={1300} cy={88} s={66} />
    </svg>
  )
}

/** A card cover: a smaller scene on a fixed dark ground, so it reads the same in both themes. */
export function CoverArt({ variant = 0 }: { variant?: number }) {
  const uid = `hk-cover-${variant}`
  const dx = [0, 40, -30][variant % 3]
  return (
    <svg className="hk-art hk-art--cover hk-cover-art" viewBox="0 0 480 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <rect width="480" height="280" fill="#02050b" />
      <ellipse cx="270" cy="140" rx="260" ry="150" fill={`url(#${uid}-glow)`} />
      <circle cx="560" cy="470" r="360" fill={`url(#${uid}-body)`} />
      <circle cx="560" cy="470" r="360" fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="9" opacity="0.5" filter={`url(#${uid}-soft)`} />
      <circle cx="560" cy="470" r="360" fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="2" />
      <Cube cx={120 + dx} cy={186} s={22} blur={`${uid}-blur`} opacity={0.6} />
      <Cube cx={196 + dx} cy={150} s={36} />
      <Cube cx={352 + dx} cy={118} s={30} />
      <Cube cx={278 + dx} cy={70} s={52} />
    </svg>
  )
}
