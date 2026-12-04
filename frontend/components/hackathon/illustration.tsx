/**
 * Header illustrations for Hackathon and Community: isometric line icons, a thin dark outline, white faces,
 * pale blue sides and one blue accent. A solid is a shape drawn again and again, each copy shifted a little
 * down and left, so its side shows (see Solid). Own shapes and subjects. No frame; the drawing fades into
 * the page at the bottom. Colours are CSS variables (.hk-ill in app/hackathon/hackathon.css) for both themes.
 */
type Def = { tag: "rect" | "path" | "circle" | "ellipse" } & Record<string, number | string>

function El({ def, ...rest }: { def: Def } & React.SVGProps<SVGElement>) {
  const { tag, ...p } = def
  const T = tag as React.ElementType
  return <T {...p} {...rest} />
}

const STEP_X = -0.9
const STEP_Y = 0.55

/** A shape with a side: outline stack, side stack, then the face on top. Details go in children, on the face. */
function Solid({ def, depth = 14, face = "ill-face", children }: { def: Def; depth?: number; face?: string; children?: React.ReactNode }) {
  const copies = Array.from({ length: depth + 1 }, (_, i) => i)
  return (
    <g>
      {copies.map((i) => (
        <El key={`o${i}`} def={def} className="ill-out" transform={`translate(${i * STEP_X} ${i * STEP_Y})`} />
      ))}
      {copies.slice(1).map((i) => (
        <El key={`s${i}`} def={def} className="ill-side" transform={`translate(${i * STEP_X} ${i * STEP_Y})`} />
      ))}
      <El def={def} className={face} />
      {children}
    </g>
  )
}

const rect = (x: number, y: number, w: number, h: number, r = 0): Def => ({ tag: "rect", x, y, width: w, height: h, rx: r })
const circle = (cx: number, cy: number, r: number): Def => ({ tag: "circle", cx, cy, r })
const path = (d: string): Def => ({ tag: "path", d })

function Sparkle({ x, y, s = 10 }: { x: number; y: number; s?: number }) {
  return <path d={`M${x} ${y - s}V${y + s}M${x - s} ${y}H${x + s}`} className="ill-line" />
}

/** A check mark with an outline, drawn in the accent colour. */
function Check({ d, w = 9 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} className="ill-checkout" strokeWidth={w + 5} />
      <path d={d} className="ill-checkin" strokeWidth={w} />
    </g>
  )
}

/** Hackathon: a screen showing 402, a trophy with a check and a coin with a check. */
export function HackathonIllustration() {
  const handleL = "M312 164 Q278 162 284 190 Q292 212 326 214"
  const handleR = "M398 164 Q432 162 426 190 Q418 212 384 214"
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      {/* the screen */}
      <Solid def={rect(40, 150, 190, 128, 14)} depth={18}>
        <rect x="54" y="164" width="162" height="100" rx="8" className="ill-accent" />
        <text x="135" y="232" textAnchor="middle" className="ill-402">402</text>
      </Solid>
      <Solid def={rect(112, 282, 30, 26, 3)} depth={8} />
      <Solid def={rect(84, 308, 100, 16, 6)} depth={10} />
      {/* the trophy */}
      <Solid def={rect(312, 300, 86, 26, 4)} depth={14} />
      <Solid def={rect(344, 234, 22, 68, 3)} depth={8} />
      <g fill="none" strokeLinecap="round">
        <path d={handleL} className="ill-checkout" strokeWidth="11" />
        <path d={handleL} className="ill-face-stroke" strokeWidth="5" />
        <path d={handleR} className="ill-checkout" strokeWidth="11" />
        <path d={handleR} className="ill-face-stroke" strokeWidth="5" />
      </g>
      <Solid def={path("M310 150 H400 Q400 226 355 244 Q310 226 310 150 Z")} depth={12} face="ill-accent">
        <Check d="M334 180 L350 198 L380 162" w={8} />
      </Solid>
      <ellipse cx="355" cy="150" rx="45" ry="10" className="ill-rim" />
      {/* the coin */}
      <Solid def={circle(520, 176, 58)} depth={16}>
        <circle cx="520" cy="176" r="40" className="ill-soft" />
        <Check d="M502 178 L516 192 L542 160" w={9} />
      </Solid>
      <Sparkle x={470} y={64} />
      <Sparkle x={596} y={286} s={8} />
      <Sparkle x={36} y={104} s={8} />
      <circle cx="430" cy="318" r="7" className="ill-accent" />
      <circle cx="262" cy="96" r="5" className="ill-accent" />
    </svg>
  )
}

/** Community: a chat bubble, a person card and a paper plane. */
export function CommunityIllustration() {
  const bubble =
    "M146 110 H354 A36 36 0 0 1 390 146 V214 A36 36 0 0 1 354 250 H240 L198 298 V250 H146 A36 36 0 0 1 110 214 V146 A36 36 0 0 1 146 110 Z"
  return (
    <svg className="hk-ill" viewBox="0 0 620 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Solid def={path(bubble)} depth={18}>
        {[190, 250, 310].map((cx) => (
          <circle key={cx} cx={cx} cy="180" r="11" className="ill-accent" />
        ))}
      </Solid>
      <Solid def={rect(420, 214, 140, 150, 26)} depth={16}>
        <circle cx="490" cy="264" r="20" className="ill-accent" />
        <path d="M450 334 Q450 296 490 296 Q530 296 530 334 Z" className="ill-accent" />
      </Solid>
      <Solid def={path("M440 100 L582 40 L512 152 L489 113 Z")} depth={8}>
        <path d="M489 113 L512 152 L524 120 Z" className="ill-accent" />
      </Solid>
      <Sparkle x={400} y={60} />
      <Sparkle x={70} y={250} s={8} />
      <Sparkle x={596} y={230} s={8} />
      <circle cx="96" cy="130" r="7" className="ill-accent" />
      <circle cx="380" cy="350" r="5" className="ill-accent" />
    </svg>
  )
}
