/**
 * Header illustrations for Hackathon and Community, in Wasit's own style: clean isometric slabs, thin
 * blue lines and soft gradients, no frame. The drawing fades into the page at the bottom, so it runs
 * straight into the content below. Colours are CSS variables (.hk-ill in app/hackathon/hackathon.css).
 */
type Slab = { x: number; y: number; w: number; h: number; t: number }

/** An isometric slab: a rhombus top with a left and a right face. (x, y) is the centre of the top. */
function SlabShape({ x, y, w, h, t }: Slab) {
  const top = `${x},${y - h / 2} ${x + w / 2},${y} ${x},${y + h / 2} ${x - w / 2},${y}`
  const left = `${x - w / 2},${y} ${x},${y + h / 2} ${x},${y + h / 2 + t} ${x - w / 2},${y + t}`
  const right = `${x + w / 2},${y} ${x},${y + h / 2} ${x},${y + h / 2 + t} ${x + w / 2},${y + t}`
  return (
    <g>
      <ellipse cx={x} cy={y + h / 2 + t + 14} rx={w * 0.5} ry={h * 0.28} className="ill-shadow" />
      <polygon points={left} className="ill-left" />
      <polygon points={right} className="ill-right" />
      <polygon points={top} className="ill-top" />
    </g>
  )
}

/** A short label on a rounded pill. */
function Pill({ x, y, text, w }: { x: number; y: number; text: string; w: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 13} width={w} height="26" rx="13" className="ill-pill" />
      <text x={x} y={y + 4.5} textAnchor="middle" className="ill-label">{text}</text>
    </g>
  )
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--ill-top-a)" />
        <stop offset="1" stopColor="var(--ill-top-b)" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="var(--ill-glow)" stopOpacity="0.55" />
        <stop offset="1" stopColor="var(--ill-glow)" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

/** Hackathon: a request, a payment and a verified settlement, one step up each. */
export function HackathonIllustration() {
  const id = "hk-ill-a"
  const slabs: Slab[] = [
    { x: 150, y: 318, w: 200, h: 100, t: 20 },
    { x: 322, y: 256, w: 200, h: 100, t: 20 },
    { x: 494, y: 194, w: 200, h: 100, t: 20 },
  ]
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs id={id} />
      <ellipse cx="470" cy="150" rx="210" ry="140" fill={`url(#${id}-glow)`} />
      {slabs.map((s) => <SlabShape key={s.x} {...s} />)}
      {/* path between the steps */}
      <path d="M170 226 C 230 150, 290 150, 322 186 M342 162 C 400 90, 450 92, 494 120" className="ill-path" />
      {/* 1: the request, a small server box */}
      <g transform="translate(150 292)">
        <polygon points="0,-46 28,-32 0,-18 -28,-32" className="ill-top" />
        <polygon points="-28,-32 0,-18 0,14 -28,0" className="ill-left" />
        <polygon points="28,-32 0,-18 0,14 28,0" className="ill-right" />
        <path d="M-17 -12 L-5 -5 M-17 -3 L-5 4" className="ill-mark" />
      </g>
      <Pill x={150} y={218} text="402" w={56} />
      {/* 2: the payment, a coin */}
      <g transform="translate(322 214)">
        <ellipse cx="0" cy="10" rx="34" ry="17" className="ill-left" />
        <ellipse cx="0" cy="0" rx="34" ry="17" className="ill-top" />
        <ellipse cx="0" cy="0" rx="21" ry="10" className="ill-ring" />
        <path d="M-8 1 L-2 5 L9 -5" className="ill-mark" />
      </g>
      <Pill x={322} y={140} text="paid" w={62} />
      {/* 3: the verified settlement, a badge */}
      <g transform="translate(494 140)">
        <circle cx="0" cy="0" r="38" className="ill-badge" />
        <circle cx="0" cy="0" r="27" className="ill-ring" />
        <path d="M-13 1 L-4 11 L15 -11" className="ill-check" />
      </g>
      <Pill x={494} y={76} text="verified" w={86} />
    </svg>
  )
}

/** Community: builders on slabs, linked by dashed lines. */
export function CommunityIllustration() {
  const id = "hk-ill-b"
  const people: { s: Slab; r: number }[] = [
    { s: { x: 330, y: 250, w: 180, h: 90, t: 18 }, r: 1.25 },
    { s: { x: 150, y: 306, w: 150, h: 76, t: 16 }, r: 1 },
    { s: { x: 500, y: 190, w: 150, h: 76, t: 16 }, r: 1 },
    { s: { x: 540, y: 340, w: 120, h: 60, t: 14 }, r: 0.85 },
  ]
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs id={id} />
      <ellipse cx="380" cy="170" rx="230" ry="150" fill={`url(#${id}-glow)`} />
      {people.map(({ s }) => <SlabShape key={s.x} {...s} />)}
      <path d="M170 262 C 220 220, 260 214, 316 214 M346 196 C 400 150, 440 134, 484 140 M350 232 C 430 266, 470 286, 524 310" className="ill-path" />
      {people.map(({ s, r }) => (
        <g key={`p${s.x}`} transform={`translate(${s.x} ${s.y - 30 * r}) scale(${r})`}>
          <path d="M-22 22 Q-22 -4 0 -4 Q22 -4 22 22 Z" className="ill-top" />
          <circle cx="0" cy="-22" r="14" className="ill-badge" />
        </g>
      ))}
      <Pill x={330} y={128} text="gm" w={50} />
      <Pill x={500} y={86} text="ship" w={58} />
    </svg>
  )
}
