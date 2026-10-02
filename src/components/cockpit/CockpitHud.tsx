/** Cockpit interior shell: canopy, frame, ribbed walls, roof and wall equipment.
 *  Drawn in fixed-ratio SVGs (landscape + portrait) with "slice" so nothing distorts. */
type Pt = [number, number];
type Layout = {
  w: number; h: number; id: string;
  win: Pt[]; // canopy polygon, clockwise from top-left
  mull: [Pt, Pt][]; // window mullions
  wallL: number; wallR: number; // inner x of side walls at window mid-height
  mods: { x: number; y: number; s: number }[]; // wall module anchors
};

const land: Layout = {
  w: 1600, h: 900, id: "l",
  win: [[390, 110], [1210, 110], [1380, 300], [1290, 590], [310, 590], [220, 300]],
  mull: [[[570, 110], [520, 590]], [[1030, 110], [1080, 590]]],
  wallL: 220, wallR: 1380,
  mods: [{ x: 100, y: 200, s: 0.8 }, { x: 1412, y: 200, s: 0.8 }],
};
const port: Layout = {
  w: 900, h: 1600, id: "p",
  win: [[230, 250], [670, 250], [770, 520], [720, 1010], [180, 1010], [130, 520]],
  mull: [[[340, 250], [320, 1010]], [[560, 250], [580, 1010]]],
  wallL: 130, wallR: 770,
  mods: [{ x: 68, y: 560, s: 0.36 }, { x: 792, y: 560, s: 0.36 }],
};

const pts = (p: Pt[]) => p.map((q) => q.join(",")).join(" ");
const F = (a: number) => `hsl(var(--foreground) / ${a})`;

const Module = ({ x, y, s, right, active, id }: { x: number; y: number; s: number; right: boolean; active: boolean; id: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* LED cluster */}
    <rect width="110" height="70" rx="6" fill="hsl(var(--background))" stroke={F(0.14)} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={12 + (i % 4) * 23} y={14 + Math.floor(i / 4) * 18} width="16" height="8" rx="2"
        className={(i + (right ? 1 : 0)) % 5 === 0 ? "pulse-dot" : ""}
        fill={(i + (right ? 1 : 0)) % 5 === 0 || (active && i < 4) ? "hsl(var(--primary))" : i % 3 === 1 ? "hsl(var(--signal) / .7)" : F(0.12)} />
    ))}
    <text x="12" y="62" fontSize="9" fill={F(0.4)} fontFamily="JetBrains Mono, monospace" letterSpacing="2">{right ? "O2-B · LIFE" : "PWR-A · CORE"}</text>
    {/* Vent */}
    <rect y="84" width="110" height="80" rx="6" fill="hsl(var(--background) / .7)" stroke={F(0.1)} />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x="12" y={94 + i * 7.5} width="86" height="2.5" rx="1.2" fill={F(0.14)} />)}
    {/* Rotary knobs */}
    <rect y="178" width="110" height="60" rx="6" fill="hsl(var(--background) / .8)" stroke={F(0.1)} />
    {[30, 80].map((cx, i) => (
      <g key={cx}>
        <circle cx={cx} cy="208" r="16" fill={`url(#knob-${id})`} stroke={F(0.2)} />
        <path d={`M${cx} 208 L${cx + (i ? 9 : -6)} ${196}`} stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" />
      </g>
    ))}
    {/* Hazard plate */}
    <rect y="252" width="110" height="26" rx="4" fill={`url(#haz-${id})`} opacity=".8" />
    {/* Conduits */}
    {[20, 34, 48].map((cx, i) => (
      <path key={cx} d={`M${cx} 292 Q${cx + (right ? -20 : 20)} 380 ${cx - (right ? -10 : 10)} 470`} fill="none" stroke={F(0.12 - i * 0.02)} strokeWidth="5" strokeLinecap="round" />
    ))}
  </g>
);

const Frame = ({ L, active }: { L: Layout; active: boolean }) => {
  const { w, h, id, win } = L;
  const [tl, tr, r, br, bl, l] = win;
  const midY = r[1];
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`wall-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="hsl(var(--card))" /><stop offset=".6" stopColor="hsl(var(--background))" /><stop offset="1" stopColor="hsl(var(--background))" />
        </linearGradient>
        <linearGradient id={`metal-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={F(0.28)} /><stop offset=".45" stopColor={F(0.08)} /><stop offset="1" stopColor={F(0.2)} />
        </linearGradient>
        <linearGradient id={`glass-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={F(0.06)} /><stop offset=".35" stopColor={F(0)} /><stop offset=".7" stopColor={F(0)} /><stop offset="1" stopColor="hsl(var(--primary) / .05)" />
        </linearGradient>
        <radialGradient id={`knob-${id}`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor={F(0.45)} /><stop offset="1" stopColor="hsl(var(--card))" />
        </radialGradient>
        <pattern id={`haz-${id}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="14" fill="hsl(var(--primary) / .55)" />
        </pattern>
        <clipPath id={`win-${id}`}><polygon points={pts(win)} /></clipPath>
        <mask id={`hull-${id}`}>
          <rect width={w} height={h} fill="white" /><polygon points={pts(win)} fill="black" />
        </mask>
      </defs>

      {/* Glass tint + reflections */}
      <g clipPath={`url(#win-${id})`}>
        <polygon points={pts(win)} fill={`url(#glass-${id})`} />
        <path d={`M${tl[0] + 40} ${tl[1]} L${tl[0] + 150} ${tl[1]} L${bl[0] + 90} ${bl[1]} L${bl[0] + 20} ${bl[1]} Z`} fill={F(0.025)} />
        <path d={`M${tr[0] - 170} ${tr[1]} L${tr[0] - 150} ${tr[1]} L${br[0] - 240} ${br[1]} L${br[0] - 260} ${br[1]} Z`} fill={F(0.03)} />
      </g>

      {/* Hull interior (everything outside the canopy) */}
      <g mask={`url(#hull-${id})`}>
        <rect width={w} height={h} fill={`url(#wall-${id})`} />
        {/* Roof ribs arching over the canopy */}
        {Array.from({ length: 5 }).map((_, i) => {
          const y = tl[1] - 18 - i * (tl[1] / 5.5);
          return <path key={`roof${i}`} d={`M0 ${y + 70} Q${w / 2} ${y - 40} ${w} ${y + 70}`} fill="none" stroke={F(i ? 0.07 : 0.16)} strokeWidth={i ? 2 : 3} />;
        })}
        {/* Side wall ribs following the hull curve */}
        {[0, 1].map((side) => Array.from({ length: 7 }).map((_, i) => {
          const edge = side ? L.wallR : L.wallL;
          const dir = side ? 1 : -1;
          const x0 = edge + dir * (10 + i * ((side ? w - edge : edge) / 7));
          return <path key={`w${side}${i}`} d={`M${x0 - dir * 30} 0 Q${x0 + dir * 40} ${midY} ${x0 - dir * 50} ${h}`} fill="none" stroke={F(i % 2 ? 0.05 : 0.1)} strokeWidth="2" />;
        }))}
        {/* Horizontal frame bands on walls */}
        {Array.from({ length: 9 }).map((_, i) => {
          const y = tl[1] + i * ((h - tl[1]) / 9);
          return (
            <g key={`b${i}`}>
              <path d={`M0 ${y + 30} Q${L.wallL * 0.6} ${y - 10} ${L.wallL + 60} ${y + 10}`} fill="none" stroke={F(i % 3 ? 0.04 : 0.1)} strokeWidth="2" />
              <path d={`M${w} ${y + 30} Q${w - (w - L.wallR) * 0.6} ${y - 10} ${L.wallR - 60} ${y + 10}`} fill="none" stroke={F(i % 3 ? 0.04 : 0.1)} strokeWidth="2" />
            </g>
          );
        })}
        {/* Overhead panel */}
        <rect x={w / 2 - 150} y={tl[1] - 70} width="300" height="44" rx="8" fill="hsl(var(--background))" stroke={F(0.14)} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`o${i}`} x={w / 2 - 132 + i * 22} y={tl[1] - 56} width="14" height="6" rx="2"
            fill={active && i < 8 ? "hsl(var(--primary))" : i % 4 === 0 ? "hsl(var(--signal) / .7)" : F(0.14)} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`t${i}`} x={w / 2 - 120 + i * 44} y={tl[1] - 44} width="8" height="12" rx="2" fill={F(0.35)} />
        ))}
      </g>

      {/* Canopy frame: thick bevelled metal */}
      <polygon points={pts(win)} fill="none" stroke="hsl(var(--background))" strokeWidth="34" strokeLinejoin="round" />
      <polygon points={pts(win)} fill="none" stroke={`url(#metal-${id})`} strokeWidth="22" strokeLinejoin="round" />
      <polygon points={pts(win)} fill="none" stroke={F(0.3)} strokeWidth="1.5" strokeLinejoin="round" />
      {/* Inner rim light */}
      <polyline points={pts([l, tl, tr, r])} fill="none" stroke="hsl(var(--primary) / .3)" strokeWidth="1.5" transform={`translate(0 14)`} />
      {/* Mullions */}
      {L.mull.map(([a, b], i) => (
        <g key={i}>
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="hsl(var(--background))" strokeWidth="18" />
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`url(#metal-${id})`} strokeWidth="10" />
        </g>
      ))}
      {/* Bolts around the frame */}
      {win.map((p, i) => {
        const q = win[(i + 1) % win.length];
        return [0.2, 0.5, 0.8].map((t) => (
          <circle key={`${i}-${t}`} cx={p[0] + (q[0] - p[0]) * t} cy={p[1] + (q[1] - p[1]) * t} r="3.5" fill={F(0.4)} stroke="hsl(var(--background))" strokeWidth="1.5" />
        ));
      })}

      {/* Wall equipment */}
      {L.mods.map((m, i) => <Module key={i} {...m} right={i === 1} active={active} id={id} />)}
    </svg>
  );
};

const Shell = ({ active }: { active: boolean }) => (
  <div className="tilt-near absolute -inset-3">
    <div className="absolute inset-0 hidden landscape:block"><Frame L={land} active={active} /></div>
    <div className="absolute inset-0 landscape:hidden"><Frame L={port} active={active} /></div>
  </div>
);

export default Shell;
