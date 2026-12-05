/**
 * Vector art for the hackathon pages: glass cubes over a planet's horizon.
 * It is drawn in SVG (not a bitmap) so it stays sharp at any size and screen.
 * Colours come from CSS variables (see app/hackathon/hackathon.css), so the
 * same drawing follows the light and dark themes.
 */

type Pt = [number, number]

const pts = (...a: Pt[]) => a.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ")

/** One isometric glass cube: three faces, a smaller cube inside for depth, and bright edges. */
function Cube({ uid, cx, cy, s, blur, opacity = 1 }: { uid: string; cx: number; cy: number; s: number; blur?: string; opacity?: number }) {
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

  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return (
    <g opacity={opacity} filter={blur ? `url(#${blur})` : undefined}>
      <circle cx={cx} cy={cy} r={s * 2.1} fill={`url(#${uid}-glow)`} opacity="0.55" />
      <polygon points={o.left} fill={`url(#${uid}-left)`} />
      <polygon points={o.right} fill={`url(#${uid}-right)`} />
      <polygon points={o.top} fill={`url(#${uid}-top)`} />
      <polygon points={i.left} fill={`url(#${uid}-left)`} className="hk-f-in" />
      <polygon points={i.right} fill={`url(#${uid}-right)`} className="hk-f-in" />
      <polygon points={i.top} fill={`url(#${uid}-top)`} className="hk-f-in" />
      <polygon points={pts(outer[0], mid(outer[0], outer[1]), mid(oc, outer[1]), mid(outer[0], oc))} fill={`url(#${uid}-spec)`} />
      <polyline points={pts(outer[5], oc, outer[1])} className="hk-edge-soft" fill="none" />
      <line x1={oc[0]} y1={oc[1]} x2={outer[3][0]} y2={outer[3][1]} className="hk-edge-soft" />
      <polygon points={pts(...outer)} className="hk-edge" fill="none" />
      <polygon points={pts(...inner)} className="hk-edge-soft" fill="none" />
      <polyline points={pts(outer[5], outer[0], outer[1])} className="hk-spec-line" fill="none" />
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
      {[["top", "var(--face-top)"], ["right", "var(--face-right)"], ["left", "var(--face-left)"]].map(([k, c]) => (
        <linearGradient key={k} id={`${uid}-${k}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: c, stopOpacity: 1 }} />
          <stop offset="1" style={{ stopColor: c, stopOpacity: 0.35 }} />
        </linearGradient>
      ))}
      <linearGradient id={`${uid}-spec`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: "var(--spec)", stopOpacity: 0.7 }} />
        <stop offset="1" style={{ stopColor: "var(--spec)", stopOpacity: 0 }} />
      </linearGradient>
      <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -0.45" result="speck" />
        <feComposite in="speck" in2="SourceAlpha" operator="in" />
      </filter>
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
  // Fixed dust, so the server and the browser draw the same picture.
  const dust: [number, number, number][] = [
    [980, 70, 1.4], [1040, 140, 1], [1170, 36, 1.6], [1210, 150, 1], [1330, 60, 1.2], [1420, 130, 1.5], [1440, 250, 1],
    [900, 190, 1], [1010, 250, 1.2], [1150, 270, 1], [1290, 190, 1.3], [1380, 285, 1], [1260, 24, 1], [940, 110, 1.1],
  ]
  return (
    <svg className="hk-art hk-hero-art" viewBox="0 0 1440 420" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <ellipse cx="1230" cy="150" rx="460" ry="250" fill={`url(#${uid}-glow)`} />
      {dust.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="hk-dust" />
      ))}
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill={`url(#${uid}-body)`} />
      {[70, 150, 240].map((d) => (
        <circle key={d} cx={planet.cx} cy={planet.cy} r={planet.r - d} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="1" opacity={0.2 - d / 2200} />
      ))}
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill="#fff" filter={`url(#${uid}-grain)`} opacity="0.1" />
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="26" opacity="0.4" filter={`url(#${uid}-soft)`} />
      <circle cx={planet.cx} cy={planet.cy} r={planet.r} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="2.5" />
      <ellipse cx="1245" cy="188" rx="330" ry="104" transform="rotate(-14 1245 188)" fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="1" strokeDasharray="2 8" opacity="0.5" />
      <Cube uid={uid} cx={1250} cy={232} s={22} blur={`${uid}-blur`} opacity={0.65} />
      <Cube uid={uid} cx={1100} cy={196} s={46} />
      <Cube uid={uid} cx={1395} cy={176} s={38} />
      <Cube uid={uid} cx={1300} cy={88} s={66} />
      <Cube uid={uid} cx={1010} cy={286} s={15} blur={`${uid}-blur`} opacity={0.5} />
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
      <Cube uid={uid} cx={120 + dx} cy={186} s={22} blur={`${uid}-blur`} opacity={0.6} />
      <Cube uid={uid} cx={196 + dx} cy={150} s={36} />
      <Cube uid={uid} cx={352 + dx} cy={118} s={30} />
      <Cube uid={uid} cx={278 + dx} cy={70} s={52} />
    </svg>
  )
}

/* ---- Community: a constellation of people connected by lines, drawn on orbits ---- */

type N = { x: number; y: number; r: number; blur?: boolean; person?: boolean }
type L = [number, number]

function Net({ uid, nodes, links, hub, rings }: { uid: string; nodes: N[]; links: L[]; hub: Pt; rings: number[] }) {
  return (
    <>
      {rings.map((r, i) => (
        <circle key={r} cx={hub[0]} cy={hub[1]} r={r} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth={i === 1 ? 1.6 : 1} opacity={0.5 - i * 0.07} strokeDasharray={i % 2 ? "2 7" : undefined} />
      ))}
      {links.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} className="hk-edge-soft" />
      ))}
      {nodes.map((n, i) => (
        <g key={i} filter={n.blur ? `url(#${uid}-blur)` : undefined} opacity={n.blur ? 0.6 : 1}>
          <circle cx={n.x} cy={n.y} r={n.r * 1.9} fill={`url(#${uid}-glow)`} />
          <circle cx={n.x} cy={n.y} r={n.r} className="hk-f-right" />
          <path d={`M ${n.x - n.r} ${n.y} A ${n.r} ${n.r} 0 0 1 ${n.x + n.r} ${n.y} Z`} transform={`rotate(-35 ${n.x} ${n.y})`} className="hk-f-top" />
          <circle cx={n.x} cy={n.y} r={n.r} fill="none" className="hk-edge" />
          {n.person ? (
            <g fill="none" className="hk-edge" strokeWidth="1.8" strokeLinecap="round">
              <circle cx={n.x} cy={n.y - n.r * 0.2} r={n.r * 0.24} />
              <path d={`M ${n.x - n.r * 0.5} ${n.y + n.r * 0.55} q ${n.r * 0.5} ${-n.r * 0.85} ${n.r} 0`} />
            </g>
          ) : (
            <circle cx={n.x} cy={n.y} r={n.r * 0.4} className="hk-f-top hk-f-in" />
          )}
        </g>
      ))}
    </>
  )
}

/** The wide header picture of /community. The subject sits on the right; the left stays clear for text. */
export function CommunityHeroArt() {
  const uid = "hk-comm"
  const hub: Pt = [1230, 214]
  const nodes: N[] = [
    { x: 1230, y: 214, r: 34, person: true },
    { x: 1078, y: 128, r: 20, person: true },
    { x: 1372, y: 96, r: 22, person: true },
    { x: 1352, y: 318, r: 19, person: true },
    { x: 1096, y: 312, r: 16 },
    { x: 960, y: 232, r: 11, blur: true },
    { x: 1418, y: 214, r: 10 },
    { x: 1190, y: 70, r: 10 },
  ]
  const links: L[] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 7], [2, 6], [3, 6], [4, 5], [1, 5], [7, 2]]
  return (
    <svg className="hk-art hk-hero-art" viewBox="0 0 1440 420" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <ellipse cx={hub[0]} cy={hub[1]} rx="440" ry="250" fill={`url(#${uid}-glow)`} />
      <Net uid={uid} nodes={nodes} links={links} hub={hub} rings={[110, 190, 280, 380]} />
    </svg>
  )
}

/** A card cover for a community event: a smaller network on a fixed dark ground. */
export function CommunityCover({ variant = 0 }: { variant?: number }) {
  const uid = `hk-comm-cover-${variant}`
  const dx = [0, 30, -24][variant % 3]
  const hub: Pt = [250 + dx, 140]
  const nodes: N[] = [
    { x: 250 + dx, y: 140, r: 26, person: true },
    { x: 130 + dx, y: 80, r: 15, person: true },
    { x: 366 + dx, y: 66, r: 16, person: true },
    { x: 350 + dx, y: 210, r: 14, person: true },
    { x: 150 + dx, y: 214, r: 12 },
    { x: 60 + dx, y: 150, r: 8, blur: true },
    { x: 420 + dx, y: 140, r: 8 },
  ]
  const links: L[] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 6], [3, 6], [4, 5]]
  return (
    <svg className="hk-art hk-art--cover hk-cover-art" viewBox="0 0 480 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <rect width="480" height="280" fill="#02050b" />
      <ellipse cx={hub[0]} cy={hub[1]} rx="250" ry="150" fill={`url(#${uid}-glow)`} />
      <Net uid={uid} nodes={nodes} links={links} hub={hub} rings={[80, 140, 210]} />
    </svg>
  )
}
