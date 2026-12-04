/**
 * Header illustrations for Hackathon and Community: a loose set of separate icons, each one object a visitor
 * knows at a glance (a trophy, a laptop, a rocket; a crowd, a chat, a megaphone). One line weight, white faces,
 * a soft blue and one blue accent. Every icon is drawn in a 100 x 100 box and placed with Icon(). No frame;
 * the set fades into the page at the bottom. Colours are CSS variables (.hk-ill in app/hackathon/hackathon.css).
 */
function Icon({ x, y, s = 1, r = 0, children }: { x: number; y: number; s?: number; r?: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="50" cy="97" rx="34" ry="4.5" className="ic-sh" />
      <g transform={`rotate(${r} 50 50)`}>{children}</g>
    </g>
  )
}

function Dot({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} className="ic-b" />
}

function Spark({ x, y, s = 7 }: { x: number; y: number; s?: number }) {
  return <path d={`M${x} ${y - s}V${y + s}M${x - s} ${y}H${x + s}`} className="ic-o" />
}

function Trophy() {
  return (
    <>
      <path d="M26 20 H14 Q8 20 8 29 Q8 44 28 48 M74 20 H86 Q92 20 92 29 Q92 44 72 48" className="ic-o ic-nofill" />
      <rect x="44" y="62" width="12" height="18" className="ic-s" />
      <rect x="34" y="76" width="32" height="8" rx="2" className="ic-s" />
      <rect x="26" y="84" width="48" height="9" rx="2.5" className="ic-g" />
      <path d="M24 12 H76 V34 Q76 62 50 67 Q24 62 24 34 Z" className="ic-b" />
      <rect x="21" y="7" width="58" height="9" rx="4.5" className="ic-w" />
      <path d="M33 22 V34 Q33 48 43 55" className="ic-o ic-hl" />
      <path d="M50 27 L54.5 36 L64 37.2 L57 43.8 L58.8 53 L50 48.5 L41.2 53 L43 43.8 L36 37.2 L45.5 36 Z" className="ic-w" />
    </>
  )
}

function Laptop() {
  return (
    <>
      <rect x="14" y="14" width="72" height="50" rx="6" className="ic-w" />
      <rect x="20" y="20" width="60" height="38" rx="3" className="ic-k" />
      <path d="M41 31 L32 39 L41 47 M59 31 L68 39 L59 47 M54 29 L46 49" className="ic-code" />
      <path d="M6 66 H94 L89 77 Q88 80 85 80 H15 Q12 80 11 77 Z" className="ic-g" />
      <rect x="40" y="66" width="20" height="4" rx="2" className="ic-w" />
    </>
  )
}

function Rocket() {
  return (
    <>
      <path d="M34 52 L16 72 V86 L36 74 Z M66 52 L84 72 V86 L64 74 Z" className="ic-b" />
      <path d="M50 4 C70 18 74 46 67 68 H33 C26 46 30 18 50 4 Z" className="ic-w" />
      <path d="M50 4 C60 11 66 20 68 30 H32 C34 20 40 11 50 4 Z" className="ic-b" />
      <circle cx="50" cy="44" r="9" className="ic-s" />
      <rect x="38" y="68" width="24" height="7" rx="2.5" className="ic-g" />
      <path d="M41 76 Q50 98 59 76 Z" className="ic-s" />
    </>
  )
}

function Hourglass() {
  return (
    <>
      <path d="M28 14 H72 Q72 44 55 50 Q72 56 72 86 H28 Q28 56 45 50 Q28 44 28 14 Z" className="ic-w" />
      <path d="M35 20 H65 Q62 35 51 41 Q38 35 35 20 Z" className="ic-b" />
      <path d="M33 84 H67 Q65 70 50 64 Q35 70 33 84 Z" className="ic-b" />
      <path d="M50 45 V64" className="ic-o" />
      <rect x="20" y="6" width="60" height="9" rx="4" className="ic-s" />
      <rect x="20" y="85" width="60" height="9" rx="4" className="ic-s" />
    </>
  )
}

function Coin() {
  return (
    <>
      <circle cx="58" cy="56" r="38" className="ic-s" />
      <circle cx="48" cy="48" r="38" className="ic-b" />
      <circle cx="48" cy="48" r="29" className="ic-w" />
      <path d="M34 50 L44 60 L63 36" className="ic-check" />
    </>
  )
}

function Medal() {
  return (
    <>
      <path d="M28 4 H46 L58 36 H40 Z" className="ic-b" />
      <path d="M72 4 H54 L42 36 H60 Z" className="ic-s" />
      <circle cx="50" cy="64" r="29" className="ic-w" />
      <circle cx="50" cy="64" r="21" className="ic-b" />
      <path d="M45 56 L52 52 V76" className="ic-num" />
    </>
  )
}

function Crowd() {
  return (
    <>
      <circle cx="22" cy="48" r="9" className="ic-s" />
      <path d="M4 90 Q4 66 22 66 Q36 66 40 78 V90 Z" className="ic-s" />
      <circle cx="78" cy="48" r="9" className="ic-s" />
      <path d="M96 90 Q96 66 78 66 Q64 66 60 78 V90 Z" className="ic-s" />
      <circle cx="50" cy="36" r="14" className="ic-b" />
      <path d="M24 92 Q24 58 50 58 Q76 58 76 92 Z" className="ic-b" />
    </>
  )
}

function Chat() {
  return (
    <>
      <path d="M20 8 H62 A12 12 0 0 1 74 20 V42 A12 12 0 0 1 62 54 H34 L18 68 V54 H20 A12 12 0 0 1 8 42 V20 A12 12 0 0 1 20 8 Z" className="ic-w" />
      <Dot x={26} y={31} r={3.4} />
      <Dot x={40} y={31} r={3.4} />
      <Dot x={54} y={31} r={3.4} />
      <path d="M44 48 H82 A10 10 0 0 1 92 58 V74 A10 10 0 0 1 82 84 H80 V96 L66 84 H44 A10 10 0 0 1 34 74 V58 A10 10 0 0 1 44 48 Z" className="ic-b" transform="translate(0 -4)" />
      <path d="M46 62 H80 M46 72 H68" className="ic-white-line" />
    </>
  )
}

function Megaphone() {
  return (
    <>
      <path d="M26 56 L32 82 H45 L41 62" className="ic-s" />
      <path d="M22 30 L66 10 V74 L22 54 Z" className="ic-b" />
      <rect x="8" y="30" width="18" height="24" rx="5" className="ic-w" />
      <rect x="62" y="6" width="9" height="72" rx="4.5" className="ic-w" />
      <path d="M80 28 Q91 42 80 56 M87 18 Q104 42 87 66" className="ic-o ic-nofill" />
    </>
  )
}

function Calendar() {
  return (
    <>
      <rect x="10" y="16" width="80" height="76" rx="9" className="ic-w" />
      <path d="M10 25 A9 9 0 0 1 19 16 H81 A9 9 0 0 1 90 25 V38 H10 Z" className="ic-b" />
      <rect x="27" y="7" width="7" height="16" rx="3.5" className="ic-w" />
      <rect x="66" y="7" width="7" height="16" rx="3.5" className="ic-w" />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={21 + c * 22} y={47 + r * 15} width="14" height="9" rx="2.5" className={r === 1 && c === 1 ? "ic-b" : "ic-s"} />
        )),
      )}
    </>
  )
}

function Plane() {
  return (
    <>
      <path d="M4 46 L96 8 L62 90 L47 63 Z" className="ic-w" />
      <path d="M47 63 L96 8 L36 53 Z" className="ic-b" />
      <path d="M47 63 L50 84 L60 71" className="ic-s" />
    </>
  )
}

function Network() {
  const person = (cx: number, cy: number, r: number, cls: string) => (
    <g>
      <circle cx={cx} cy={cy} r={r} className={cls} />
      <circle cx={cx} cy={cy - r * 0.2} r={r * 0.28} className="ic-o ic-person" />
      <path d={`M${cx - r * 0.5} ${cy + r * 0.62} Q${cx - r * 0.5} ${cy + r * 0.2} ${cx} ${cy + r * 0.2} Q${cx + r * 0.5} ${cy + r * 0.2} ${cx + r * 0.5} ${cy + r * 0.62}`} className="ic-o ic-person" />
    </g>
  )
  return (
    <>
      <path d="M26 74 L50 36 L76 70 M26 74 H76" className="ic-o ic-nofill" />
      {person(50, 34, 22, "ic-b")}
      {person(24, 74, 15, "ic-w")}
      {person(78, 72, 15, "ic-s")}
    </>
  )
}

/** Hackathon: a trophy, a laptop with code, a rocket, an hourglass, a paid coin and a medal. */
export function HackathonIllustration() {
  return (
    <svg className="hk-ill" viewBox="0 0 640 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Icon x={236} y={52} s={2.05}><Trophy /></Icon>
      <Icon x={36} y={168} s={1.6}><Laptop /></Icon>
      <Icon x={470} y={26} s={1.5} r={18}><Rocket /></Icon>
      <Icon x={468} y={214} s={1.25}><Hourglass /></Icon>
      <Icon x={52} y={22} s={1.05}><Coin /></Icon>
      <Icon x={352} y={262} s={1.2}><Medal /></Icon>
      <Spark x={214} y={34} />
      <Spark x={600} y={176} s={6} />
      <Spark x={196} y={352} s={6} />
      <Dot x={444} y={186} />
      <Dot x={166} y={150} r={3} />
    </svg>
  )
}

/** Community: a crowd, a chat, a megaphone, an event calendar, a paper plane and a network of members. */
export function CommunityIllustration() {
  return (
    <svg className="hk-ill" viewBox="0 0 640 420" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      <Icon x={232} y={74} s={2}><Crowd /></Icon>
      <Icon x={34} y={50} s={1.5}><Chat /></Icon>
      <Icon x={468} y={34} s={1.55} r={-8}><Megaphone /></Icon>
      <Icon x={462} y={216} s={1.3}><Calendar /></Icon>
      <Icon x={52} y={238} s={1.3} r={-8}><Plane /></Icon>
      <Icon x={350} y={266} s={1.2}><Network /></Icon>
      <Spark x={206} y={44} />
      <Spark x={604} y={186} s={6} />
      <Spark x={196} y={366} s={6} />
      <Dot x={440} y={190} />
      <Dot x={170} y={196} r={3} />
    </svg>
  )
}
