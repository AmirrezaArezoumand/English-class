/* The London scenery of the references, drawn as SVG: it follows the theme's colours,
   stays sharp on any screen and costs no image download. */

const at = (x: number, y: number, scale = 1) => `translate(${x} ${y}) scale(${scale})`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const stop = (offset: number, color: string, opacity = 1) => <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />;

/** Gradients are per drawing: a hidden SVG's definitions cannot be shared. */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        {stop(0, "var(--sky-1)")}
        {stop(0.55, "var(--sky-2)")}
        {stop(0.82, "var(--sky-3)")}
        {stop(1, "var(--sky-1)")}
      </linearGradient>
      <linearGradient id={`${id}-stone`} x1="0" y1="0" x2="1" y2="0">
        {stop(0, "#7a4a2a")}
        {stop(0.5, "#e3a75a")}
        {stop(1, "#8a5530")}
      </linearGradient>
      <linearGradient id={`${id}-cup`} x1="0" y1="0" x2="1" y2="1">
        {stop(0, "var(--cup-light)")}
        {stop(0.5, "var(--cup)")}
        {stop(1, "var(--cup-dark)")}
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        {stop(0, "var(--glow)", 0.55)}
        {stop(1, "var(--glow)", 0)}
      </radialGradient>
    </defs>
  );
}

function Sky({ id, width, height }: { id: string; width: number; height: number }) {
  return (
    <>
      <rect width={width} height={height} fill={`url(#${id}-sky)`} />
      <g fill="var(--sky-3)" opacity="0.28">
        <ellipse cx={width * 0.18} cy={height * 0.3} rx={width * 0.16} ry="9" />
        <ellipse cx={width * 0.62} cy={height * 0.18} rx={width * 0.2} ry="7" />
        <ellipse cx={width * 0.85} cy={height * 0.38} rx={width * 0.15} ry="8" />
      </g>
    </>
  );
}

/** Parliament: repeated bays with pinnacles and lit windows. */
function Parliament({ x, y, bays, scale = 1 }: { x: number; y: number; bays: number; scale?: number }) {
  return (
    <g transform={at(x, y, scale)}>
      {range(bays).map((i) => {
        const h = [46, 62, 40, 54, 70, 44][i % 6];
        return (
          <g key={i} transform={`translate(${i * 26} 0)`}>
            <path d={`M0 0V${-h}h3v-14l3-8 3 8v14h14v-6l3-9 3 9V0z`} fill="var(--city)" />
            {range(3).map((row) => (
              <path key={row} d={`M7 ${-10 - row * 12}v-6M13 ${-10 - row * 12}v-6M19 ${-10 - row * 12}v-6`} stroke="#ffc766" strokeWidth="2" opacity={(i + row) % 3 ? 0.85 : 0.35} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function BigBen({ id, x, y, scale = 1 }: { id: string; x: number; y: number; scale?: number }) {
  const stone = `url(#${id}-stone)`;
  return (
    <g transform={at(x, y, scale)}>
      <ellipse cy="-168" rx="56" ry="56" fill={`url(#${id}-glow)`} />
      <path d="M-21 0V-140h42V0z" fill={stone} />
      <path d="M-14 -8v-124M-5 -8v-124M5 -8v-124M14 -8v-124" stroke="#4a2a18" strokeWidth="2" opacity="0.55" />
      <path d="M-28 -140h56v-8h-3v-42h-50v42h-3z" fill={stone} />
      <circle cy="-169" r="18" fill="#ffefc2" stroke="#8a5530" strokeWidth="4" />
      <path d="M0 -169v-12M0 -169l9 5" stroke="#4a2a18" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-25 -190l9-20h32l9 20z" fill="#7a4a2a" />
      <path d="M-14 -210v-18h28v18z" fill={stone} />
      <path d="M-14 -228L0 -268l14 40z" fill="#7a4a2a" />
      <path d="M0 -268v-10M-25 -190v-14M25 -190v-14" stroke="#e3a75a" strokeWidth="2" />
    </g>
  );
}

function Water({ y, width, height }: { y: number; width: number; height: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect width={width} height={height} fill="var(--sky-1)" opacity="0.82" />
      {range(Math.floor(width / 17)).map((i) => (
        <path key={i} d={`M${8 + i * 17} ${4 + ((i * 7) % 11)}h${6 + ((i * 5) % 10)}`} stroke="#ffc766" strokeWidth="2" strokeLinecap="round" opacity={0.25 + ((i * 3) % 5) / 10} />
      ))}
    </g>
  );
}

function UnionJack() {
  return (
    <>
      <rect width="120" height="80" fill="#12337f" />
      <path d="M0 0l120 80M120 0L0 80" stroke="#fff" strokeWidth="17" />
      <path d="M0 0l120 80M120 0L0 80" stroke="#d81e2c" strokeWidth="7" />
      <path d="M60 0v80M0 40h120" stroke="#fff" strokeWidth="27" />
      <path d="M60 0v80M0 40h120" stroke="#d81e2c" strokeWidth="15" />
    </>
  );
}

/** Headphones resting on two books, the centrepiece of every reference. */
function Headset({ id, x, y, scale = 1, title }: { id: string; x: number; y: number; scale?: number; title: string }) {
  const cup = `url(#${id}-cup)`;
  return (
    <g transform={at(x, y, scale)}>
      <ellipse cy="112" rx="175" ry="18" fill="#000" opacity="0.35" />
      <ellipse rx="165" ry="125" fill={`url(#${id}-glow)`} opacity="0.7" />
      {/* lower book */}
      <path d="M-128 82h240a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6h-240c-12 0-12-32 0-32z" fill="var(--book-2)" />
      <path d="M-116 88h232v20h-232c-6 0-6-20 0-20z" fill="#f3eee4" />
      <path d="M-110 94h222M-110 101h222" stroke="#c9bfae" strokeWidth="1.5" />
      {/* upper book */}
      <path d="M-116 40h222l20 8h-242z" fill="var(--book-1)" opacity="0.75" />
      <rect x="-122" y="46" width="248" height="40" rx="8" fill="var(--book-1)" />
      <path d="M100 52h26v28h-26z" fill="#f3eee4" />
      <path d="M-108 46v40" stroke="#fff" strokeWidth="2" opacity="0.35" />
      <text x="-6" y="73" textAnchor="middle" direction="ltr" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize="20" fill="#fff">
        {title}
      </text>
      {/* band */}
      <path d="M-76 -4C-92 -128 92 -128 76 -4" fill="none" stroke="#171326" strokeWidth="24" strokeLinecap="round" />
      <path d="M-76 -10C-90 -132 90 -132 76 -10" fill="none" stroke={cup} strokeWidth="10" strokeLinecap="round" />
      <path d="M-46 -90C-20 -104 20 -104 46 -90" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      {/* left cup, seen from inside */}
      <ellipse cx="-74" cy="0" rx="27" ry="47" fill={cup} />
      <ellipse cx="-57" cy="1" rx="19" ry="42" fill="#171326" />
      <ellipse cx="-54" cy="1" rx="9" ry="26" fill="#2c2644" />
      {/* right cup, seen from outside */}
      <ellipse cx="53" cy="1" rx="19" ry="43" fill="#171326" />
      <ellipse cx="76" cy="0" rx="33" ry="49" fill={cup} />
      <ellipse cx="79" cy="0" rx="23" ry="36" style={{ fill: "var(--cup-ring)" }} />
      <ellipse cx="80" cy="0" rx="16" ry="27" fill="#171326" />
      <g style={{ opacity: "var(--flag-badge)" }}>
        <clipPath id={`${id}-badge`}>
          <ellipse cx="80" cy="0" rx="19" ry="30" />
        </clipPath>
        <g clipPath={`url(#${id}-badge)`}>
          <g transform="translate(50 -30) scale(0.5 0.75)">
            <UnionJack />
          </g>
        </g>
      </g>
      <path d="M62 -30c9-12 24-13 34-2" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

/** Tablet and desktop: headphones on the left, the tower and the city beside them. */
export function HeroWide({ title, className }: { title: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 760 300" preserveAspectRatio="xMidYMax slice" className={className}>
      <Defs id="wide" />
      <Sky id="wide" width={760} height={300} />
      <Parliament x={340} y={250} bays={17} />
      <Parliament x={0} y={250} bays={6} scale={0.7} />
      <BigBen id="wide" x={500} y={250} scale={0.74} />
      <Water y={250} width={760} height={50} />
      <Headset id="wide" x={235} y={152} scale={0.98} title={title} />
    </svg>
  );
}

/** Phones: the tower in the middle of the card, headphones on the right. */
export function HeroPhone({ title, className }: { title: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 390 260" preserveAspectRatio="xMaxYMax slice" className={className}>
      <Defs id="phone" />
      <Sky id="phone" width={390} height={260} />
      <Parliament x={0} y={215} bays={15} />
      <BigBen id="phone" x={240} y={215} scale={0.66} />
      <Water y={215} width={390} height={45} />
      <Headset id="phone" x={308} y={166} scale={0.62} title={title} />
    </svg>
  );
}

function Flag() {
  return (
    <g transform="translate(6 10) scale(0.78)">
      <clipPath id="why-flag">
        <path d="M0 8C35 -8 65 24 104 8s34-6 34-6v74s-4-6-34 6S35 70 0 90z" />
      </clipPath>
      <g clipPath="url(#why-flag)">
        <g transform="translate(0 -4) scale(1.16 1.2)">
          <UnionJack />
        </g>
        <path d="M24 -6h20v110H24zM84 -6h16v110H84z" fill="#000" opacity="0.14" />
        <path d="M52 -6h14v110H52z" fill="#fff" opacity="0.14" />
      </g>
    </g>
  );
}

function LondonEye() {
  const spokes = range(24).map((i) => (i * Math.PI) / 12);
  const point = (angle: number, r: number) => [200 + Math.cos(angle) * r, 78 + Math.sin(angle) * r].map((n) => n.toFixed(1)).join(" ");
  return (
    <g>
      <path d="M200 78l-30 74M200 78l30 74" stroke="var(--glow)" strokeWidth="4" />
      <circle cx="200" cy="78" r="66" fill="none" stroke="var(--eye)" strokeWidth="3" />
      <circle cx="200" cy="78" r="59" fill="none" stroke="var(--eye)" strokeWidth="1" />
      {spokes.map((a) => (
        <path key={a} d={`M200 78L${point(a, 66)}`} stroke="var(--eye)" strokeWidth="0.8" opacity="0.75" />
      ))}
      {spokes.map((a) => (
        <path key={a} d={`M${point(a, 68)}L${point(a, 72)}`} stroke="#eef6ff" strokeWidth="6" strokeLinecap="round" />
      ))}
      <circle cx="200" cy="78" r="7" fill="var(--eye)" />
    </g>
  );
}

function TowerBridge() {
  return (
    <g>
      {[76, 196].map((x) => (
        <g key={x} transform={`translate(${x} 130)`}>
          <path d="M-17 0V-82h34V0z" fill="url(#why-stone)" />
          <path d="M-19 -82L0 -112l19 30z" fill="#7a4a2a" />
          <path d="M-17 -82v-14M17 -82v-14M0 -112v-8" stroke="#e3a75a" strokeWidth="2" />
          {range(3).map((row) => (
            <path key={row} d={`M-7 ${-26 - row * 20}v-9M7 ${-26 - row * 20}v-9`} stroke="#ffd27a" strokeWidth="4" />
          ))}
        </g>
      ))}
      <path d="M93 66h86M93 74h86" stroke="#c99bff" strokeWidth="3" />
      <path d="M0 112h272" stroke="#e3a75a" strokeWidth="6" />
      <path d="M59 62C45 96 20 108 0 110M213 62c14 34 39 46 59 48M93 74c10 26 76 26 86 0" fill="none" stroke="#c99bff" strokeWidth="2" />
    </g>
  );
}

/** The "why us" banner: the bridge for the first theme, flag and wheel for the others. */
export function WhyScene({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 280 150" preserveAspectRatio="xMinYMax meet" className={className}>
      <Defs id="why" />
      <rect y="-200" width="700" height="350" fill="var(--sky-1)" />
      <Sky id="why" width={700} height={150} />
      <Parliament x={60} y={132} bays={40} scale={0.6} />
      <g style={{ display: "var(--scene-bridge)" }}>
        <TowerBridge />
      </g>
      <g style={{ display: "var(--scene-eye)" }}>
        <LondonEye />
        <Flag />
      </g>
      <Water y={132} width={700} height={18} />
    </svg>
  );
}
