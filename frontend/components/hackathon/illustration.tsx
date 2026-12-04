/**
 * Header illustrations for Hackathon and Community: frosted blue glass objects with a solid blue back
 * layer for depth, drawn in SVG (own shapes, own subjects). No frame; the drawing fades into the page
 * at the bottom. Colours are CSS variables (.hk-ill in app/hackathon/hackathon.css), so both themes work.
 */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-solid`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--ill-s1)" />
        <stop offset="1" stopColor="var(--ill-s2)" />
      </linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--ill-g1)" />
        <stop offset="1" stopColor="var(--ill-g2)" />
      </linearGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0.15" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="var(--ill-glow)" stopOpacity="0.5" />
        <stop offset="1" stopColor="var(--ill-glow)" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="var(--ill-glow)" floodOpacity="0.28" />
      </filter>
    </defs>
  )
}

type Box = { x: number; y: number; w: number; h: number; r: number; d?: number }

/** A rounded glass slab: a solid back layer, a half-clear middle layer, then the frosted front with a bright rim. */
function Glass({ id, x, y, w, h, r, d = 16, children }: Box & { id: string; children?: React.ReactNode }) {
  return (
    <g filter={`url(#${id}-shadow)`}>
      <rect x={x + d} y={y - d * 0.75} width={w} height={h} rx={r} fill={`url(#${id}-solid)`} />
      <rect x={x + d / 2} y={y - d * 0.375} width={w} height={h} rx={r} fill={`url(#${id}-solid)`} opacity="0.55" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${id}-glass)`} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="2.5" />
      {children}
    </g>
  )
}

/** A frosted ball with a bright spot, used as quiet decoration. */
function Bead({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-glass)`} stroke={`url(#${id}-rim)`} strokeWidth="1.6" />
      <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.22} fill="#fff" opacity="0.8" />
    </g>
  )
}

const CHECK = "M-15 2 L-4 14 L18 -12"

/** Hackathon: a checklist card, a coin with a check, and a "402" block. */
export function HackathonIllustration() {
  const id = "hk-ill-a"
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs id={id} />
      <ellipse cx="340" cy="190" rx="290" ry="190" fill={`url(#${id}-glow)`} />
      {/* the checklist */}
      <Glass id={id} x={215} y={96} w={190} h={250} r={28} d={18}>
        <rect x="272" y="74" width="76" height="32" rx="12" fill={`url(#${id}-solid)`} />
        <circle cx="310" cy="90" r="5" fill="#fff" opacity="0.9" />
        {[158, 220, 282].map((y) => (
          <g key={y}>
            <rect x="240" y={y - 20} width="42" height="42" rx="12" fill={`url(#${id}-solid)`} />
            <path d="M-10 1 L-3 9 L11 -8" transform={`translate(261 ${y + 1})`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="298" y={y - 10} width="84" height="10" rx="5" fill="#fff" opacity="0.85" />
            <rect x="298" y={y + 8} width="54" height="9" rx="4.5" fill="#fff" opacity="0.55" />
          </g>
        ))}
      </Glass>
      {/* the coin */}
      <g filter={`url(#${id}-shadow)`}>
        <circle cx="528" cy="142" r="72" fill={`url(#${id}-solid)`} />
        <circle cx="520" cy="148" r="72" fill={`url(#${id}-solid)`} opacity="0.55" />
        <circle cx="512" cy="156" r="72" fill={`url(#${id}-glass)`} />
        <circle cx="512" cy="156" r="72" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="2.5" />
        <circle cx="512" cy="156" r="52" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.6" />
        <path d={CHECK} transform="translate(512 156) scale(1.5)" fill="none" stroke="var(--ill-s2)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* the 402 block */}
      <Glass id={id} x={70} y={238} w={112} h={112} r={26} d={14}>
        <text x="126" y="306" textAnchor="middle" className="ill-402">402</text>
      </Glass>
      <Bead id={id} cx={150} cy={150} r={14} />
      <Bead id={id} cx={452} cy={320} r={20} />
      <Bead id={id} cx={566} cy={290} r={11} />
    </svg>
  )
}

/** Community: chat bubbles, a person card and a paper plane. */
export function CommunityIllustration() {
  const id = "hk-ill-b"
  const bubble = "M0 0 H250 A40 40 0 0 1 290 40 V120 A40 40 0 0 1 250 160 H110 L50 214 L62 160 H0 A40 40 0 0 1 -40 120 V40 A40 40 0 0 1 0 0 Z"
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Defs id={id} />
      <ellipse cx="340" cy="190" rx="290" ry="190" fill={`url(#${id}-glow)`} />
      {/* the big bubble */}
      <g filter={`url(#${id}-shadow)`} transform="translate(130 120)">
        <path d={bubble} transform="translate(18 -14)" fill={`url(#${id}-solid)`} />
        <path d={bubble} transform="translate(9 -7)" fill={`url(#${id}-solid)`} opacity="0.55" />
        <path d={bubble} fill={`url(#${id}-glass)`} />
        <path d={bubble} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="2.5" />
        {[60, 125, 190].map((x) => (
          <circle key={x} cx={x} cy="80" r="15" fill={`url(#${id}-solid)`} />
        ))}
      </g>
      {/* the person card */}
      <Glass id={id} x={410} y={196} w={150} h={170} r={32} d={14}>
        <circle cx="485" cy="260" r="26" className="ill-person" />
        <path d="M443 336 Q443 292 485 292 Q527 292 527 336 Z" className="ill-person" />
      </Glass>
      {/* the paper plane */}
      <g filter={`url(#${id}-shadow)`}>
        <path d="M452 92 L588 34 L514 156 L494 112 Z" transform="translate(12 -9)" fill={`url(#${id}-solid)`} />
        <path d="M452 92 L588 34 L514 156 L494 112 Z" fill={`url(#${id}-glass)`} stroke={`url(#${id}-rim)`} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M494 112 L588 34" stroke="#fff" strokeWidth="3" opacity="0.8" strokeLinecap="round" />
      </g>
      <Bead id={id} cx={90} cy={300} r={18} />
      <Bead id={id} cx={380} cy={376} r={13} />
      <Bead id={id} cx={590} cy={226} r={10} />
    </svg>
  )
}
