import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { planets, sphere, type PlanetId } from "@/data/planets";
import { mono } from "@/lib/animations";

/** The Pravin System — the main navigation. Planets orbit a central star;
 * choosing one starts travel. Orbits are animated with one rAF loop over refs. */
const SystemMap = ({ onSelect, intro, visited }: { onSelect: (id: PlanetId) => void; intro: boolean; visited: Set<PlanetId> }) => {
  const [scanning, setScanning] = useState(intro);
  const [hover, setHover] = useState<PlanetId | null>(null);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!intro) return;
    const t = setTimeout(() => setScanning(false), 1800);
    return () => clearTimeout(t);
  }, [intro]);

  const hoverRef = useRef<PlanetId | null>(null);
  hoverRef.current = hover;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const angles: Record<string, number> = {};
    for (const p of planets) angles[p.id] = p.phase;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const el = box.current;
      if (el) {
        const w = el.clientWidth, h = el.clientHeight;
        const portrait = h > w;
        const R = portrait ? Math.min(w * (w < 500 ? 0.32 : 0.38), h * 0.42) : Math.min(w * 0.44, h * 0.95);
        const tilt = portrait ? 0.95 : 0.42;
        for (const p of planets) {
          const b = refs.current[p.id];
          if (!b) continue;
          if (!reduce) angles[p.id] += dt * p.speed * (hoverRef.current === p.id ? 0.2 : 1);
          const a = angles[p.id];
          const x = Math.cos(a) * R * p.orbit;
          const y = Math.sin(a) * R * p.orbit * tilt;
          const depth = portrait ? 1 : 0.85 + 0.25 * Math.sin(a);
          b.style.transform = `translate(-50%,-50%) translate(${x}px, ${y}px) scale(${depth})`;
          b.style.zIndex = String(Math.round(100 + y));
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.section
      className="fixed inset-0 z-20"
      initial={intro ? { opacity: 0, scale: 0.35, y: "-13%" } : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.2, filter: "blur(6px)" }}
      transition={{ duration: intro ? 1.6 : 1, delay: intro ? 0.1 : 0, ease: [0.4, 0, 0.2, 1] }}
      aria-label="Universe of PV — choose a destination"
    >
      {scanning && (
        <div className="absolute top-20 inset-x-0 text-center pointer-events-none px-6">
          <p className={`${mono} text-muted-foreground`}>Scanning for destinations…</p>
        </div>
      )}

      <div ref={box} className="tilt-mid absolute inset-x-4 sm:inset-x-10 top-24 sm:top-28 bottom-32 sm:bottom-24 [@media(max-height:500px)]:top-16 [@media(max-height:500px)]:bottom-24">
        {/* Orbit paths */}
        <svg aria-hidden className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
          <OrbitPaths boxRef={box} show={!scanning} />
        </svg>
        {/* Star */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="h-14 w-14 sm:h-20 sm:w-20 rounded-full" style={{ background: "radial-gradient(circle, hsl(var(--star)) 0%, hsl(var(--star) / .6) 35%, hsl(var(--primary) / .2) 60%, transparent 72%)", boxShadow: "0 0 80px 20px hsl(var(--star) / .12)" }} />
          {scanning && <span className="absolute inset-[-120%] rounded-full border border-primary/30" style={{ animation: "ping 1.6s cubic-bezier(0,0,.2,1) infinite" }} />}
        </div>
        {/* Planets */}
        {planets.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => (refs.current[p.id] = el)}
            onClick={() => onSelect(p.id)}
            onMouseEnter={() => setHover(p.id)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(p.id)}
            onBlur={() => setHover(null)}
            data-cursor="Travel"
            aria-label={`Travel to ${p.name}`}
            className="group absolute left-1/2 top-1/2 p-3 transition-opacity duration-700"
            style={{ opacity: scanning ? 0 : 1, transitionDelay: `${i * 120}ms` }}
          >
            <span className="relative block rounded-full transition-transform duration-500 group-hover:scale-110" style={{ width: `clamp(${p.size * 0.6}px, ${p.size / 12}vmin, ${p.size}px)`, aspectRatio: "1", ...sphere(p.hue, p.bands) }}>
              {p.ring && <span aria-hidden className="absolute left-1/2 top-1/2 w-[190%] h-[38%] -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-[50%] border border-foreground/25" />}
              {hover === p.id && <span aria-hidden className="absolute -inset-3 rounded-full border border-primary/70" />}
            </span>
            <span className={`${mono} absolute left-1/2 -translate-x-1/2 top-full mt-0.5 whitespace-nowrap max-sm:hidden [@media(max-height:500px)]:hidden text-[0.52rem] transition-colors ${hover === p.id ? "text-foreground" : "text-muted-foreground"}`}>
              <span className="text-primary/80">{p.n}</span> {p.name}{visited.has(p.id) ? " ·" : ""}
            </span>
          </button>
        ))}
      </div>

      {/* Phones: a thumb-friendly destination strip, since orbiting planets are small to tap. */}
      <nav aria-label="Destinations" className="sm:[@media(min-height:501px)]:hidden absolute bottom-3 left-16 right-3 z-[300] transition-opacity duration-700" style={{ opacity: scanning ? 0 : 1 }}>
        <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] snap-x">
          {planets.map((p) => (
            <li key={p.id} className="snap-start shrink-0">
              <button onClick={() => onSelect(p.id)} className={`${mono} flex h-11 items-center gap-2 rounded-full border border-border bg-background/70 backdrop-blur px-4 text-[0.6rem] text-foreground/80 active:border-primary`}>
                <span className="h-2.5 w-2.5 rounded-full" style={sphere(p.hue, p.bands)} aria-hidden />
                <span className="text-primary/80">{p.n}</span> {p.name}{visited.has(p.id) ? " ·" : ""}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`${mono} max-sm:hidden [@media(max-height:500px)]:hidden absolute bottom-6 inset-x-5 sm:inset-x-8 flex justify-between text-[0.54rem] text-muted-foreground pointer-events-none`}>
        <span className="hidden sm:inline pl-10">Signal · stable</span>
        <span className="ml-auto">Ship · Explorer's ship</span>
      </div>
    </motion.section>
  );
};

const OrbitPaths = ({ boxRef, show }: { boxRef: React.RefObject<HTMLDivElement>; show: boolean }) => {
  const [dim, setDim] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setDim({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [boxRef]);
  const { w, h } = dim;
  if (!w) return null;
  const portrait = h > w;
  const R = portrait ? Math.min(w * (w < 500 ? 0.32 : 0.38), h * 0.42) : Math.min(w * 0.44, h * 0.95);
  const tilt = portrait ? 0.95 : 0.42;
  return (
    <g style={{ opacity: show ? 1 : 0, transition: "opacity 1.2s" }}>
      {planets.map((p) => (
        <ellipse key={p.id} cx={w / 2} cy={h / 2} rx={R * p.orbit} ry={R * p.orbit * tilt} fill="none" stroke="hsl(var(--foreground) / 0.08)" strokeDasharray={p.id === "contact" ? "2 6" : undefined} />
      ))}
    </g>
  );
};

export default SystemMap;
