/**
 * Header illustrations for Hackathon and Community: isometric technical drawings, in a style taken from a reference
 * (the style only; the subjects come from each page). A hairline black
 * outline, white top faces, light and mid grey sides, solid black wells, thick cables and one blue accent.
 * Everything is placed in 3D units and projected by P(); details on a face (text, rings, bars) are drawn
 * in the face's own flat coordinates through a matrix, so they follow its slant. Own shapes and subjects.
 * No frame; the drawing fades into the page at the bottom. Colours are CSS variables (.hk-ill in
 * app/hackathon/hackathon.css) for both themes.
 */
const OX = 330
const OY = 112
const C = 0.866

/** 3D to screen: x runs right-down, y runs left-down, z runs up. */
const P = (x: number, y: number, z = 0): [number, number] => [OX + (x - y) * C, OY + (x + y) * 0.5 - z]
const pts = (list: [number, number][]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ")
const at = ([a, b]: [number, number]) => `${a.toFixed(1)} ${b.toFixed(1)}`

/** Flat coordinates on the top of a box (u along x, v along y), the left face (y plane, reads towards +x) and the right face (x plane, reads towards -y; pass its depth d). */
const onTop = (x: number, y: number, z: number) => `matrix(${C} 0.5 ${-C} 0.5 ${at(P(x, y, z))})`
const onLeft = (x: number, y: number, z: number) => `matrix(${C} 0.5 0 1 ${at(P(x, y, z))})`
const onRight = (xr: number, y: number, d: number, z: number) => `matrix(${C} -0.5 0 1 ${at(P(xr, y + d, z))})`

type B = { x: number; y: number; z?: number; w: number; d: number; h: number; top?: string; left?: string; right?: string }

/** A box: the top, the face towards the left (y max) and the face towards the right (x max). */
function Box({ x, y, z = 0, w, d, h, top = "ill-top", left = "ill-left", right = "ill-right" }: B) {
  const H = z + h
  return (
    <g>
      <polygon points={pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, H), P(x, y + d, H)])} className={left} />
      <polygon points={pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, H), P(x + w, y, H)])} className={right} />
      <polygon points={pts([P(x, y, H), P(x + w, y, H), P(x + w, y + d, H), P(x, y + d, H)])} className={top} />
    </g>
  )
}

/** A flat rounded plate on the floor, drawn as its top outline. */
function Plate({ x, y, w, d, z = 0, cls = "ill-top" }: { x: number; y: number; w: number; d: number; z?: number; cls?: string }) {
  return <polygon points={pts([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)])} className={cls} />
}

function Cable({ from, c1, c2, to }: { from: [number, number]; c1: [number, number]; c2: [number, number]; to: [number, number] }) {
  return <path d={`M${at(from)} C ${at(c1)}, ${at(c2)}, ${at(to)}`} className="ill-cable" />
}

function Floor() {
  const o = 10
  return (
    <g>
      <Plate x={-10} y={-10} w={280} d={225} cls="ill-floor" />
      <Plate x={-10 + o} y={-10 + o} w={280 - 2 * o} d={225 - 2 * o} cls="ill-floor-in" />
    </g>
  )
}

/** A person: a small body block with a round head. */
function Person({ x, y, acc = false }: { x: number; y: number; acc?: boolean }) {
  const [hx, hy] = P(x + 7, y + 7, 25)
  return (
    <g>
      <Box x={x} y={y} w={14} d={14} h={16} top={acc ? "ill-acc-t" : "ill-top"} left={acc ? "ill-acc-l" : "ill-left"} right={acc ? "ill-acc-r" : "ill-right"} />
      <circle cx={hx} cy={hy} r="7" className="ill-top" />
    </g>
  )
}

/** Hackathon: a podium with a trophy, a laptop running 402 to 200, and a scoreboard. */
export function HackathonIllustration() {
  const [cx, cy] = P(84, 48, 58)
  const steps = [
    { x: 30, h: 26, n: "2" },
    { x: 66, h: 44, n: "1" },
    { x: 102, h: 16, n: "3" },
  ]
  return (
    <svg className="hk-ill" viewBox="128 56 452 304" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Floor />
      {/* the scoreboard, sunk into the floor */}
      <Plate x={150} y={112} w={112} d={92} z={1} />
      <g transform={onTop(150, 112, 1)}>
        <line x1="8" y1="14" x2="104" y2="14" className="ill-hair" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx="18" cy={30 + i * 22} r="8" className={i === 0 ? "ill-acc" : "ill-black"} />
            <rect x="34" y={25 + i * 22} width={62 - i * 16} height="10" rx="5" className={i === 0 ? "ill-acc" : "ill-black"} />
          </g>
        ))}
      </g>
      {/* the podium */}
      {steps.map((st) => (
        <g key={st.n}>
          <Box x={st.x} y={26} w={36} d={44} h={st.h} />
          <g transform={onLeft(st.x, 70, st.h)}>
            <text x="18" y={Math.min(st.h - 5, 17)} textAnchor="middle" className="ill-num">{st.n}</text>
          </g>
        </g>
      ))}
      {/* the trophy on the first step */}
      <Box x={78} y={42} z={44} w={12} d={12} h={4} />
      <Box x={82} y={46} z={48} w={4} d={4} h={10} />
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(1.25)`}>
        <path d="M-16 2 C-30 2 -30 20 -13 20 M16 2 C30 2 30 20 13 20" className="ill-handle" />
        <path d="M-16 0 C-16 24 -6 32 0 32 C6 32 16 24 16 0 Z" className="ill-acc" />
        <ellipse cx="0" cy="0" rx="16" ry="9" className="ill-black" />
        <ellipse cx="0" cy="-1" rx="10" ry="5" className="ill-acc" />
      </g>
      {/* the laptop */}
      <Box x={166} y={44} w={62} d={46} h={3} />
      <g transform={onTop(166, 44, 3)}>
        {[0, 1, 2].flatMap((j) =>
          [0, 1, 2, 3, 4].map((i) => (
            <rect key={`${j}${i}`} x={6 + i * 11} y={8 + j * 10} width="9" height="7" rx="1.5" className="ill-btn" />
          )),
        )}
        <rect x="18" y="38" width="26" height="5" rx="2" className="ill-btn" />
      </g>
      <Box x={166} y={44} z={3} w={62} d={3} h={44} />
      <g transform={onLeft(166, 47, 47)}>
        <rect x="4" y="4" width="54" height="36" rx="3" className="ill-black" />
        <rect x="9" y="10" width="26" height="4" rx="2" className="ill-acc" />
        <rect x="9" y="18" width="38" height="3" rx="1.5" className="ill-code" />
        <rect x="9" y="24" width="20" height="3" rx="1.5" className="ill-code" />
        <text x="9" y="36" className="ill-term">402 → 200</text>
      </g>
      <Cable from={P(228, 70, 3)} c1={[480, 292]} c2={[444, 296]} to={P(206, 112, 1)} />
    </svg>
  )
}

/** Community: a meetup stage with a sign, a microphone and a chat board, an audience and a calendar. */
export function CommunityIllustration() {
  const [mx, my] = P(135.5, 63.5, 52)
  const audience: { x: number; y: number; acc: boolean }[] = [
    { x: 40, y: 124, acc: false },
    { x: 80, y: 124, acc: true },
    { x: 120, y: 124, acc: false },
    { x: 60, y: 160, acc: true },
    { x: 100, y: 160, acc: false },
    { x: 140, y: 160, acc: true },
  ]
  return (
    <svg className="hk-ill" viewBox="128 56 452 304" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Floor />
      {/* the calendar, sunk into the floor */}
      <Plate x={186} y={128} w={84} d={72} z={1} />
      <g transform={onTop(186, 128, 1)}>
        <line x1="6" y1="14" x2="78" y2="14" className="ill-hair" />
        {[0, 1, 2].flatMap((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect key={`${r}${c}`} x={6 + c * 18} y={20 + r * 16} width="14" height="11" rx="2.5" className={r === 1 && c === 2 ? "ill-acc" : "ill-btn"} />
          )),
        )}
      </g>
      {/* the stage, the sign and the microphone */}
      <Box x={20} y={24} w={130} d={64} h={10} />
      <Box x={34} y={30} z={10} w={80} d={4} h={54} />
      <g transform={onLeft(34, 34, 64)}>
        <text x="8" y="28" className="ill-sign">Meetup</text>
        <rect x="8" y="34" width="46" height="4" rx="2" className="ill-black" />
        <rect x="8" y="42" width="28" height="4" rx="2" className="ill-acc" />
      </g>
      <Box x={128} y={56} z={10} w={16} d={16} h={2} />
      <Box x={134} y={62} z={12} w={3} d={3} h={36} left="ill-dark-l" right="ill-dark-r" top="ill-dark-t" />
      <circle cx={mx} cy={my} r="7" className="ill-acc" />
      {/* the chat board */}
      <Box x={192} y={26} w={4} d={64} h={54} />
      <g transform={onRight(196, 26, 64, 54)}>
        <rect x="10" y="10" width="44" height="26" rx="9" className="ill-btn" />
        <path d="M44 36 L46 46 L34 36 Z" className="ill-btn" />
        {[22, 32, 42].map((u) => (
          <circle key={u} cx={u} cy="23" r="3.4" className="ill-acc" />
        ))}
      </g>
      {/* the audience */}
      {audience.map((a) => (
        <Person key={`${a.x}${a.y}`} {...a} />
      ))}
      <Cable from={P(196, 80, 6)} c1={[432, 268]} c2={[410, 276]} to={P(200, 128, 1)} />
    </svg>
  )
}
