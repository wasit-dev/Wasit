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

/** Flat coordinates on the top of a box (u along x, v along y), the left face (y plane, reads towards +x) and the right face (x plane, reads towards -y; pass its depth d). */
const onTop = (x: number, y: number, z: number) => `matrix(${C} 0.5 ${-C} 0.5 ${at(P(x, y, z))})`
const onLeft = (x: number, y: number, z: number) => `matrix(${C} 0.5 0 1 ${at(P(x, y, z))})`
const onRight = (xr: number, y: number, d: number, z: number) => `matrix(${C} -0.5 0 1 ${at(P(xr, y + d, z))})`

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

function Cable({ from, c1, c2, to, cls = "il-cable" }: { from: [number, number]; c1: [number, number]; c2: [number, number]; to: [number, number]; cls?: string }) {
  return <path d={`M${at(from)} C ${at(c1)}, ${at(c2)}, ${at(to)}`} className={cls} />
}

/** A retro monitor: a deep body, a bezel and a glowing screen. The screen shows `children`, in the screen's flat 60 x 40 box. */
function Monitor({ children }: { children: React.ReactNode }) {
  return (
    <g>
      <Box x={32} y={-16} z={10} w={52} d={34} h={54} r={5} shadow />
      <Box x={8} y={8} w={92} d={66} h={78} r={7} shadow />
      <g transform={onRight(100, 8, 66, 78)}>
        {[26, 33, 40, 47].map((v) => (
          <line key={v} x1="10" y1={v} x2="38" y2={v} className="il-vent" />
        ))}
      </g>
      <g transform={onLeft(8, 74, 78)}>
        <rect x="6" y="6" width="80" height="54" rx="8" className="il-bezel" />
        <rect x="11" y="11" width="70" height="44" rx="5" className="il-screen" />
        <g transform="translate(16 15)">{children}</g>
        <path d="M6 64 H86" className="il-seam" />
        <rect x="8" y="68" width="46" height="3" rx="1.5" className="il-slot" />
        <rect x="8" y="73" width="9" height="3" rx="1.5" className="il-led" />
      </g>
    </g>
  )
}

/** A low station with a slot on top and a card standing in it. `card` is drawn on the card's face. */
function Station({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return (
    <g>
      <Box x={x} y={y} w={80} d={72} h={22} r={5} shadow />
      <g transform={onTop(x, y, 22)}>
        <rect x="8" y="8" width="64" height="56" rx="8" className="il-inset" />
      </g>
      <g transform={onLeft(x, y + 72, 22)}>
        <rect x="10" y="9" width="46" height="3.4" rx="1.7" className="il-slot" />
        <rect x="10" y="14" width="30" height="2.4" rx="1.2" className="il-led-bar" />
        <rect x="46" y="14" width="22" height="8" rx="2.5" className="il-port" />
      </g>
      {children}
    </g>
  )
}

/** A 3D trophy: a stepped base, a stem, a cup with two handles and a star. (cx, cy) is the middle of the foot. */
function Trophy({ cx, cy }: { cx: number; cy: number }) {
  const cupTop = cy - 92
  return (
    <g>
      <ellipse cx={cx + 8} cy={cy + 5} rx="34" ry="12" className="il-shadow" />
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

/** Hackathon: a scoreboard monitor, a submission station with a project card in it, a keyboard and a trophy. */
export function HackathonIllustration() {
  const bars = [4, 7, 5, 9, 12, 8, 14, 10, 6, 11, 16, 9]
  const SX = 128
  const SY = 64
  return (
    <svg className="hk-ill" viewBox="150 40 330 350" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs />
      <Cable from={P(100, 44, 12)} c1={[P(100, 44, 12)[0] + 70, P(100, 44, 12)[1] + 60]} c2={[P(146, 180, 4)[0] - 90, P(146, 180, 4)[1] - 20]} to={P(146, 180, 4)} />
      <Monitor>
        <text x="2" y="9" className="il-mono">VERIFIED</text>
        <rect x="52" y="2" width="7" height="2.4" rx="1.2" className="il-pixel" />
        {bars.map((h, i) => (
          <rect key={i} x={2 + i * 4.7} y={38 - h * 1.5} width="3.8" height={h * 1.5} rx="0.6" className="il-pixel" />
        ))}
        <path d="M2 38.6 H58" className="il-pixel-line" />
      </Monitor>
      <Station x={SX} y={SY}>
        <Box x={SX + 24} y={SY + 22} z={22} w={36} d={3} h={74} left="il-card-dark-l" right="il-card-dark-r" top="il-card-dark-t" r={2.4} />
        <g transform={onLeft(SX + 24, SY + 25, 96)}>
          <rect x="4" y="6" width="22" height="6" rx="2" className="il-stripe" />
        </g>
        <Box x={SX + 22} y={SY + 28} z={22} w={36} d={3} h={60} left="il-card-acc-l" right="il-card-acc-r" top="il-card-acc-t" r={2.4} />
        <Box x={SX + 18} y={SY + 34} z={22} w={44} d={10} h={48} left="il-sleeve-l" right="il-sleeve-r" top="il-sleeve-t" r={3} />
        <g transform={onLeft(SX + 18, SY + 44, 70)}>
          <rect x="6" y="6" width="32" height="34" rx="6" className="il-label" />
          <path d="M17 18 L11 23 L17 28 M27 18 L33 23 L27 28 M24 16 L20 30" className="il-code" />
          <circle cx="31" cy="35" r="3" className="il-led" />
        </g>
      </Station>
      <Cable from={P(SX + 10, SY + 72, 8)} c1={[P(SX + 10, SY + 72, 8)[0] - 26, P(SX + 10, SY + 72, 8)[1] + 46]} c2={[P(158, 168, 4)[0] - 18, P(158, 168, 4)[1] - 26]} to={P(158, 168, 4)} cls="il-cable-acc" />
      <Cable from={P(SX + 20, SY + 72, 8)} c1={[P(SX + 20, SY + 72, 8)[0] + 4, P(SX + 20, SY + 72, 8)[1] + 62]} c2={[P(176, 168, 4)[0] - 40, P(176, 168, 4)[1] + 4]} to={P(176, 168, 4)} />
      <Box x={140} y={162} w={96} d={34} h={4} r={3} shadow />
      <g transform={onTop(140, 162, 4)}>
        {[0, 1].flatMap((j) =>
          Array.from({ length: 9 }, (_, i) => (
            <rect key={`${j}${i}`} x={5 + i * 9.6} y={5 + j * 9.4} width="8" height="7" rx="1.6" className={j === 0 && i === 8 ? "il-key-acc" : "il-key"} />
          )),
        )}
        <rect x="14" y="24" width="52" height="7" rx="2" className="il-key" />
        <rect x="70" y="24" width="20" height="7" rx="2" className="il-key-acc" />
      </g>
      <Trophy cx={P(24, 140)[0]} cy={P(24, 140)[1]} />
    </svg>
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

/** A floating 3D speech bubble drawn in screen coordinates: a darker copy behind gives it a side. */
function Bubble({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: React.ReactNode }) {
  const r = h * 0.32
  const d = `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + w * 0.42} L${x + w * 0.2} ${y + h + h * 0.38} L${x + w * 0.24} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`
  return (
    <g>
      <ellipse cx={x + w * 0.5} cy={y + h * 1.7 + 14} rx={w * 0.34} ry="6" className="il-shadow" opacity="0.35" />
      <path d={d} transform="translate(5 6)" className="il-bubble-side" />
      <path d={d} fill="url(#il-g-acc)" className="il-line" />
      <path d={`M${x + r} ${y + 5} H${x + w * 0.45}`} className="il-hl" />
      {children}
    </g>
  )
}

/** A paper plane in 3D: two wings and an underside, in screen coordinates. */
function Plane3D({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-10)`}>
      <path d="M0 24 L74 0 L34 56 L30 36 Z" className="il-top" />
      <path d="M30 36 L74 0 L34 56 Z" className="il-right" />
      <path d="M30 36 L34 56 L44 44 Z" fill="url(#il-g-acc)" className="il-line" />
      <path d="M0 24 L30 36" className="il-line" fill="none" />
    </g>
  )
}

function Confetti() {
  const bits: [number, number, number, boolean][] = [
    [214, 62, 20, true], [240, 44, -30, false], [278, 70, 45, true], [312, 52, 10, false], [346, 76, -20, true],
    [396, 104, 35, false], [420, 74, -40, true], [444, 118, 15, false], [186, 118, 50, false], [246, 24, 25, true],
  ]
  return (
    <g>
      {bits.map(([cx, cy, rot, acc]) => (
        <rect key={`${cx}${cy}`} x={cx} y={cy} width="7" height="3.6" rx="1" transform={`rotate(${rot} ${cx} ${cy})`} className={acc ? "il-confetti-acc" : "il-confetti"} />
      ))}
    </g>
  )
}

/** Community: a workshop stage with a banner, a lectern and a speaker, an audience, a workshop table with blocks, a calendar and floating chat. */
export function CommunityIllustration() {
  const row1 = [20, 54, 88, 122]
  const row2 = [34, 68, 102, 136]
  const [px, py] = P(91, 41, 12 + 10 + 22 + 8)
  const [fx, fy] = P(197, 79, 66)
  return (
    <svg className="hk-ill" viewBox="130 8 360 352" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs />
      <Confetti />
      {/* the banner behind the stage */}
      <Box x={14} y={0} w={146} d={5} h={86} top="il-card-acc-t" left="il-card-acc-l" right="il-card-acc-r" r={4} shadow />
      <g transform={onLeft(14, 5, 86)}>
        <text x="50" y="26" className="il-banner">Build</text>
        <text x="50" y="44" className="il-banner">together.</text>
        <rect x="50" y="51" width="56" height="3" rx="1.5" className="il-banner-bar" />
        <text x="50" y="65" className="il-banner-sub">WORKSHOPS · MEETUPS</text>
        <circle cx="62" cy="76" r="4.6" className="il-banner-icon" />
        <rect x="76" y="71.5" width="9" height="9" rx="2" className="il-banner-icon" />
        <path d="M95 80.5 L99.5 71.5 L104 80.5 Z" className="il-banner-icon" />
      </g>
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
      <Box x={84} y={36} z={12} w={4} d={10} h={10} top="il-card-dark-t" left="il-card-dark-l" right="il-card-dark-r" r={1.2} />
      <Box x={92} y={36} z={12} w={4} d={10} h={10} top="il-card-dark-t" left="il-card-dark-l" right="il-card-dark-r" r={1.2} />
      <Box x={82} y={34} z={22} w={16} d={14} h={22} top="il-card-acc-t" left="il-card-acc-l" right="il-card-acc-r" r={4} />
      <circle cx={px} cy={py} r="7.4" className="il-skin" />
      <path d={`M${px - 7.4} ${py - 1} A7.4 7.4 0 0 1 ${px + 7.4} ${py - 1} Z`} className="il-hair-fill" />
      {/* the workshop table with blocks, a flag and notes */}
      <Box x={176} y={60} w={74} d={52} h={26} r={3} shadow />
      <g transform={onTop(176, 60, 26)}>
        <rect x="42" y="30" width="9" height="9" rx="1.5" className="il-note" />
        <rect x="53" y="34" width="9" height="9" rx="1.5" className="il-note-acc" />
        <rect x="52" y="22" width="9" height="9" rx="1.5" className="il-note-acc" />
      </g>
      <Box x={190} y={72} z={26} w={14} d={14} h={14} top="il-card-acc-t" left="il-card-acc-l" right="il-card-acc-r" r={2.4} />
      <Box x={190} y={72} z={40} w={14} d={14} h={14} r={2.4} />
      <Box x={192} y={74} z={54} w={10} d={10} h={10} top="il-card-acc-t" left="il-card-acc-l" right="il-card-acc-r" r={2} />
      <path d={`M${fx} ${fy} v-26`} className="il-flag-pole" />
      <path d={`M${fx} ${fy - 26} l20 6 l-20 6 Z`} className="il-flag" />
      <Box x={212} y={66} z={26} w={14} d={14} h={14} r={2.4} />
      <Box x={212} y={88} z={26} w={14} d={14} h={14} top="il-card-acc-t" left="il-card-acc-l" right="il-card-acc-r" r={2.4} />
      <Box x={230} y={80} z={26} w={14} d={14} h={8} top="il-top" left="il-left" right="il-right" r={2.4} />
      {/* the audience, row by row */}
      {row1.map((x, i) => (
        <Seated key={`a${x}`} x={x} y={104} acc={i % 2 === 1} cap={i === 2} />
      ))}
      {row2.map((x, i) => (
        <Seated key={`b${x}`} x={x} y={138} acc={i % 2 === 0} cap={i === 1} />
      ))}
      {/* a standing event calendar */}
      <Box x={196} y={138} w={48} d={6} h={50} r={3} shadow />
      <g transform={onLeft(196, 144, 50)}>
        <path d="M0 6 A6 6 0 0 1 6 0 H42 A6 6 0 0 1 48 6 V14 H0 Z" className="il-badge-head" />
        <text x="24" y="10.4" textAnchor="middle" className="il-hello">EVENT</text>
        {[0, 1, 2].flatMap((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect key={`${r}${c}`} x={5 + c * 10.5} y={20 + r * 9.5} width="7" height="5.4" rx="1.4" className={r === 1 && c === 2 ? "il-key-acc" : "il-key"} />
          )),
        )}
      </g>
      {/* floating chat and a paper plane */}
      <Bubble x={152} y={70} w={74} h={42}>
        {[172, 189, 206].map((cx) => (
          <circle key={cx} cx={cx} cy={91} r="4.4" className="il-dot" />
        ))}
      </Bubble>
      <Bubble x={238} y={34} w={58} h={34}>
        <path d="M254 52 l7 7 l15 -16" className="il-tick" />
      </Bubble>
      <Plane3D x={382} y={52} s={1.05} />
    </svg>
  )
}
