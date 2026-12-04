/**
 * Header illustrations for Hackathon and Community: one detailed 3D scene each, drawn in isometric projection
 * with rounded edges, soft shading, a black contact shadow, glowing screens and cables. The objects come from
 * each page (a scoreboard monitor, a submission station and a trophy; a chat monitor, a badge printer and a
 * microphone). Everything is placed in 3D units and projected by P(); text and shapes on a face are drawn in
 * the face's own flat coordinates through a matrix. No frame or floor; the drawing fades into the page.
 * Colours are CSS variables (.hk-ill in app/hackathon/hackathon.css) for both themes.
 */
const OX = 300
const OY = 150
const C = 0.866

/** 3D to screen: x runs right-down, y runs left-down, z runs up. */
const P = (x: number, y: number, z = 0): [number, number] => [OX + (x - y) * C, OY + (x + y) * 0.5 - z]
const at = ([a, b]: [number, number]) => `${a.toFixed(1)} ${b.toFixed(1)}`

/** A polygon with softly rounded corners, as a path. */
function round(points: [number, number][], r = 3.2): string {
  const n = points.length
  let d = ""
  for (let i = 0; i < n; i++) {
    const p0 = points[(i + n - 1) % n]
    const p1 = points[i]
    const p2 = points[(i + 1) % n]
    const l1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1])
    const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    const a1 = Math.min(r, l1 / 2) / l1
    const a2 = Math.min(r, l2 / 2) / l2
    const s: [number, number] = [p1[0] + (p0[0] - p1[0]) * a1, p1[1] + (p0[1] - p1[1]) * a1]
    const e: [number, number] = [p1[0] + (p2[0] - p1[0]) * a2, p1[1] + (p2[1] - p1[1]) * a2]
    d += `${i === 0 ? "M" : "L"}${at(s)} Q${at(p1)} ${at(e)} `
  }
  return d + "Z"
}

/** Flat coordinates on the top of a box (u along x, v along y), and the left face (y plane, reads towards +x). */
const onTop = (x: number, y: number, z: number) => `matrix(${C} 0.5 ${-C} 0.5 ${at(P(x, y, z))})`
const onLeft = (x: number, y: number, z: number) => `matrix(${C} 0.5 0 1 ${at(P(x, y, z))})`

type B = { x: number; y: number; z?: number; w: number; d: number; h: number; top?: string; left?: string; right?: string; shadow?: boolean; r?: number }

/** A rounded box: a contact shadow, the face towards the left (y max), the face towards the right (x max) and the top. */
function Box({ x, y, z = 0, w, d, h, top = "il-top", left = "il-left", right = "il-right", shadow = false, r = 3.2 }: B) {
  const H = z + h
  const pl: [number, number][] = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, H), P(x, y + d, H)]
  const pr: [number, number][] = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, H), P(x + w, y, H)]
  const pt: [number, number][] = [P(x, y, H), P(x + w, y, H), P(x + w, y + d, H), P(x, y + d, H)]
  const ps: [number, number][] = [P(x + 4, y + 6, 0), P(x + w + 9, y + 6, 0), P(x + w + 9, y + d + 4, 0), P(x + 4, y + d + 6, 0)]
  return (
    <g>
      {shadow && <path d={round(ps, 2)} className="il-shadow" />}
      <path d={round(pl, r)} className={left} />
      <path d={round(pr, r)} className={right} />
      <path d={round(pt, r)} className={top} />
    </g>
  )
}

function Defs() {
  const grad = (id: string, a: string, b: string) => (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  )
  return (
    <defs>
      {grad("il-g-acc", "var(--il-acc-hi)", "var(--il-acc-lo)")}
      {grad("il-g-grey", "var(--il-cyl-hi)", "var(--il-cyl-lo)")}
      <radialGradient id="il-g-ball" cx="35%" cy="30%" r="75%">
        <stop offset="0" stopColor="var(--il-acc-hi)" />
        <stop offset="1" stopColor="var(--il-acc-lo)" />
      </radialGradient>
    </defs>
  )
}

/** A cylinder seen from above: the top ellipse sits at (cx, cy). */
function Cyl({ cx, cy, rx, h, g = "il-g-grey", ry }: { cx: number; cy: number; rx: number; h: number; g?: string; ry?: number }) {
  const e = ry ?? rx * 0.4
  return (
    <g>
      <path d={`M${cx - rx} ${cy} v${h} a${rx} ${e} 0 0 0 ${2 * rx} 0 v${-h} Z`} fill={`url(#${g})`} className="il-line" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={e} className="il-top" />
    </g>
  )
}

/** A 3D trophy: a stepped base, a stem, a cup with two handles and a star. (cx, cy) is the middle of the foot. */
function Trophy({ cx, cy, shadow = true }: { cx: number; cy: number; shadow?: boolean }) {
  const cupTop = cy - 92
  return (
    <g>
      {shadow && <ellipse cx={cx + 8} cy={cy + 5} rx="34" ry="12" className="il-shadow" />}
      <Cyl cx={cx} cy={cy - 8} rx={26} h={9} />
      <Cyl cx={cx} cy={cy - 17} rx={17} h={8} />
      <Cyl cx={cx} cy={cy - 52} rx={5.5} h={36} />
      <path d={`M${cx - 26} ${cupTop + 8} C${cx - 52} ${cupTop + 4} ${cx - 50} ${cupTop + 38} ${cx - 22} ${cupTop + 42} M${cx + 26} ${cupTop + 8} C${cx + 52} ${cupTop + 4} ${cx + 50} ${cupTop + 38} ${cx + 22} ${cupTop + 42}`} className="il-handle-o" />
      <path d={`M${cx - 26} ${cupTop + 8} C${cx - 52} ${cupTop + 4} ${cx - 50} ${cupTop + 38} ${cx - 22} ${cupTop + 42} M${cx + 26} ${cupTop + 8} C${cx + 52} ${cupTop + 4} ${cx + 50} ${cupTop + 38} ${cx + 22} ${cupTop + 42}`} className="il-handle-i" />
      <path d={`M${cx - 28} ${cupTop} C${cx - 28} ${cupTop + 40} ${cx - 10} ${cupTop + 54} ${cx} ${cupTop + 56} C${cx + 10} ${cupTop + 54} ${cx + 28} ${cupTop + 40} ${cx + 28} ${cupTop} Z`} fill="url(#il-g-acc)" className="il-line" />
      <ellipse cx={cx} cy={cupTop} rx="28" ry="10.5" className="il-well" />
      <ellipse cx={cx} cy={cupTop + 1} rx="22" ry="7.5" className="il-well-in" />
      <path d={`M${cx} ${cupTop + 16} l5 10 l11 1.4 l-8 7.6 l2 11 l-10 -5.4 l-10 5.4 l2 -11 l-8 -7.6 l11 -1.4 Z`} className="il-star" transform={`translate(0 -2) scale(1)`} />
    </g>
  )
}

/** The blue banner behind a stage, with the Wasit mark on it. */
function Banner() {
  return (
    <g>
      <Box x={14} y={0} w={146} d={5} h={86} top="il-card-acc-t" left="il-card-acc-l" right="il-card-acc-r" r={4} shadow />
      <g transform={onLeft(14, 5, 86)}>
        <g transform="translate(80 8) scale(0.38)" className="il-banner-icon">
          <path d="M14.55 0.237999L60.4101 70.713C62.8001 74.383 64.09 78.766 64.1 83.263C64.12 87.76 62.85 92.151 60.49 95.839L50.4001 111.543C50.3501 111.617 50.29 111.677 50.21 111.718C50.14 111.76 50.06 111.781 49.98 111.781C49.89 111.781 49.81 111.76 49.74 111.718C49.67 111.677 49.6 111.617 49.56 111.543L3.69 41.0686C1.31 37.3979 0.0200591 33.0152 5.90651e-05 28.5183C-0.00994093 24.0215 1.25005 19.6298 3.62005 15.9426L13.71 0.237999C13.75 0.164699 13.8201 0.1041 13.8901 0.0629997C13.9601 0.0212997 14.0501 0 14.1301 0C14.2101 0 14.2901 0.0212997 14.3701 0.0629997C14.4401 0.1041 14.5 0.164699 14.55 0.237999Z" />
          <path d="M68.6497 0.238098L114.51 70.713C116.9 74.383 118.19 78.766 118.2 83.263C118.22 87.76 116.95 92.151 114.58 95.839L104.5 111.543C104.45 111.617 104.39 111.677 104.31 111.718C104.24 111.76 104.16 111.781 104.08 111.781C103.99 111.781 103.91 111.76 103.84 111.718C103.77 111.677 103.7 111.617 103.66 111.543L57.7896 41.0685C55.3996 37.3979 54.1197 33.0152 54.0997 28.5183C54.0897 24.0215 55.3497 19.6298 57.7197 15.9426L67.8096 0.238098C67.8496 0.164698 67.9197 0.1041 67.9897 0.0629997C68.0597 0.0212997 68.1397 0 68.2297 0C68.3097 0 68.3897 0.0212997 68.4597 0.0629997C68.5397 0.1041 68.5997 0.164698 68.6497 0.238098Z" />
          <path d="M124.931 0.672897L136.911 19.7594C138.481 22.2603 139.321 25.2178 139.321 28.2453C139.321 31.2733 138.481 34.2303 136.911 36.7312L124.931 55.817C124.801 56.025 124.631 56.195 124.421 56.312C124.221 56.43 123.991 56.491 123.761 56.491C123.531 56.491 123.301 56.43 123.101 56.312C122.901 56.195 122.721 56.025 122.591 55.817L110.611 36.7312C109.041 34.2303 108.201 31.2733 108.201 28.2453C108.201 25.2178 109.041 22.2603 110.611 19.7594L122.591 0.672897C122.721 0.465697 122.901 0.296298 123.101 0.178898C123.301 0.0614979 123.531 0 123.761 0C123.991 0 124.221 0.0614979 124.421 0.178898C124.631 0.296298 124.801 0.465697 124.931 0.672897Z" />
        </g>
      </g>
    </g>
  )
}

/** A person standing on something: two legs, a body and a head. (x, y) is the corner of the 16 x 14 footprint, z the height of the ground. */
function Standing({ x, y, z = 0, acc = true }: { x: number; y: number; z?: number; acc?: boolean }) {
  const [px, py] = P(x + 8, y + 7, z + 10 + 22 + 8)
  return (
    <g>
      <Box x={x + 2} y={y + 2} z={z} w={4} d={10} h={10} top="il-card-dark-t" left="il-card-dark-l" right="il-card-dark-r" r={1.2} />
      <Box x={x + 10} y={y + 2} z={z} w={4} d={10} h={10} top="il-card-dark-t" left="il-card-dark-l" right="il-card-dark-r" r={1.2} />
      <Box x={x} y={y} z={z + 10} w={16} d={14} h={22} top={acc ? "il-card-acc-t" : "il-top"} left={acc ? "il-card-acc-l" : "il-left"} right={acc ? "il-card-acc-r" : "il-right"} r={4} />
      <circle cx={px} cy={py} r="7.4" className="il-skin" />
      <path d={`M${px - 7.4} ${py - 1} A7.4 7.4 0 0 1 ${px + 7.4} ${py - 1} Z`} className="il-hair-fill" />
    </g>
  )
}

/** A chair with someone sitting in it, seen from behind. The back of the chair is drawn last so it covers the lower body. */
function Seated({ x, y, acc = false, cap = false }: { x: number; y: number; acc?: boolean; cap?: boolean }) {
  const [hx, hy] = P(x + 9, y + 8, 7 + 19 + 4)
  return (
    <g>
      <Box x={x} y={y} w={18} d={18} h={7} top="il-card-dark-t" left="il-card-dark-l" right="il-card-dark-r" r={2} shadow />
      <Box x={x + 3} y={y + 4} z={7} w={12} d={10} h={19} top={acc ? "il-card-acc-t" : "il-top"} left={acc ? "il-card-acc-l" : "il-left"} right={acc ? "il-card-acc-r" : "il-right"} r={3} />
      <circle cx={hx} cy={hy} r="6.4" className={cap ? "il-cap" : "il-head"} />
      <Box x={x} y={y + 14} z={7} w={18} d={3} h={13} top="il-card-dark-t" left="il-card-dark-l" right="il-card-dark-r" r={1.6} />
    </g>
  )
}

/** Hackathon: an awards stage with the banner, a podium of three steps with a trophy on the first, and two builders on the others. */
export function HackathonIllustration() {
  const steps = [
    { x: 28, h: 26, n: "2" },
    { x: 68, h: 42, n: "1" },
    { x: 108, h: 16, n: "3" },
  ]
  const [tx, ty] = P(88, 41, 54)
  return (
    <svg className="hk-ill" viewBox="236 44 240 262" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs />
      <Banner />
      <Box x={10} y={6} w={150} d={70} h={12} r={3} shadow />
      <g transform={onTop(10, 6, 12)}>
        <path d="M6 8 H144 M6 62 H144" className="il-seam" />
      </g>
      {steps.map((st) => (
        <g key={st.n}>
          <Box x={st.x} y={22} z={12} w={40} d={40} h={st.h} r={3} />
          <g transform={onLeft(st.x, 62, 12 + st.h)}>
            <text x="20" y={st.h > 20 ? 20 : 12} textAnchor="middle" className="il-num">{st.n}</text>
          </g>
        </g>
      ))}
      <Standing x={40} y={34} z={12 + 26} />
      <Standing x={120} y={34} z={12 + 16} acc={false} />
      <g transform={`translate(${tx} ${ty}) scale(0.62) translate(${-tx} ${-ty})`}>
        <Trophy cx={tx} cy={ty} shadow={false} />
      </g>
    </svg>
  )
}

/** Community: a workshop stage with a banner, a lectern and a speaker, and an audience. */
export function CommunityIllustration() {
  const row1 = [20, 54, 88, 122]
  const row2 = [34, 68, 102, 136]
  return (
    <svg className="hk-ill" viewBox="150 52 320 310" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs />
      <Banner />
      {/* the stage, the lectern with a microphone, the speaker */}
      <Box x={10} y={6} w={150} d={70} h={12} r={3} shadow />
      <g transform={onTop(10, 6, 12)}>
        <path d="M6 8 H144 M6 62 H144" className="il-seam" />
      </g>
      <Box x={26} y={30} z={12} w={22} d={18} h={34} top="il-top" left="il-left" right="il-right" r={2.4} />
      <g transform={onLeft(26, 48, 46)}>
        <circle cx="11" cy="14" r="5" className="il-acc-fill" />
        <rect x="4" y="24" width="14" height="2.6" rx="1.3" className="il-slot" />
      </g>
      <Cyl cx={P(37, 38, 46)[0]} cy={P(37, 38, 46)[1] - 18} rx={1.8} h={18} />
      <circle cx={P(37, 38, 46)[0] + 2} cy={P(37, 38, 46)[1] - 22} r="5" fill="url(#il-g-ball)" className="il-line" />
      <Standing x={82} y={34} z={12} />
      {/* the audience, row by row */}
      {row1.map((x, i) => (
        <Seated key={`a${x}`} x={x} y={104} acc={i % 2 === 1} cap={i === 2} />
      ))}
      {row2.map((x, i) => (
        <Seated key={`b${x}`} x={x} y={138} acc={i % 2 === 0} cap={i === 1} />
      ))}
    </svg>
  )
}
