import { Decode, ScanLabel, SignalTitle } from "@/features/discovery/DiscoveryText";
import { useScrollIntent } from "@/hooks/useUniverseNavigation";
import { useEffect, useRef, useState } from "react";
import { flipAuto, getTheme, onTheme, setTheme } from "@/lib/theme";
import { motion } from "framer-motion";
import { mono } from "@/lib/animations";
import { playSwitch, playWhoosh } from "@/lib/sound";

/** Premium flying saucer: brushed-metal disc, glass canopy, glowing rim and tractor beam. */
const Ship = ({ firing }: { firing: boolean }) => (
  <svg viewBox="0 0 240 200" className="w-[min(56vw,290px)] h-auto overflow-visible drop-shadow-[0_18px_24px_hsl(var(--earth-ink)/.35)]" aria-hidden>
    <defs>
      <linearGradient id="ufoHull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="hsl(var(--earth-hull))" />
        <stop offset=".45" stopColor="hsl(var(--earth-hull-shade))" />
        <stop offset=".55" stopColor="hsl(var(--earth-hull))" />
        <stop offset="1" stopColor="hsl(var(--earth-ink) / .85)" />
      </linearGradient>
      <radialGradient id="ufoDome" cx=".35" cy=".3" r=".8">
        <stop offset="0" stopColor="hsl(var(--earth-cloud) / .95)" />
        <stop offset=".35" stopColor="hsl(var(--earth-sky-top) / .7)" />
        <stop offset="1" stopColor="hsl(var(--earth-ink) / .8)" />
      </radialGradient>
      <radialGradient id="ufoCore" cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="hsl(var(--earth-flame))" />
        <stop offset=".6" stopColor="hsl(var(--primary))" />
        <stop offset="1" stopColor="hsl(var(--primary) / 0)" />
      </radialGradient>
      <linearGradient id="ufoBeam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="hsl(var(--earth-flame) / .8)" />
        <stop offset="1" stopColor="hsl(var(--earth-flame) / 0)" />
      </linearGradient>
      <filter id="beamBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      <linearGradient id="beamSide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id="beamFade" maskContentUnits="userSpaceOnUse"><rect x="30" y="140" width="180" height="100" fill="url(#beamSide)" /></mask>
      <linearGradient id="beamDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <mask id="beamFadeDown" maskContentUnits="userSpaceOnUse"><rect x="0" y="140" width="240" height="100" fill="url(#beamDown)" /></mask>
      <linearGradient id="ufoBelly" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="hsl(var(--earth-hull-shade))" />
        <stop offset=".5" stopColor="hsl(var(--earth-ink) / .75)" />
        <stop offset="1" stopColor="hsl(var(--earth-ink) / .95)" />
      </linearGradient>
      <linearGradient id="drlFade" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="210" y2="0">
        <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity="0" /><stop offset=".15" stopColor="hsl(var(--primary))" stopOpacity=".85" />
        <stop offset=".85" stopColor="hsl(var(--primary))" stopOpacity=".85" /><stop offset="1" stopColor="hsl(var(--primary))" stopOpacity="0" />
      </linearGradient>
    </defs>
    <motion.g filter="url(#beamBlur)" mask={firing ? "url(#beamFadeDown)" : undefined} initial={false}
      animate={{ opacity: firing ? [0.55, 0.85, 0.65] : [0.14, 0.22, 0.16] }} transition={{ duration: firing ? 0.4 : 2.4, repeat: Infinity, repeatType: "mirror" }}>
      <path d="M104 140 C90 170 60 200 34 236 L206 236 C180 200 150 170 136 140 Z" fill="url(#ufoBeam)" mask="url(#beamFade)" />
      <path d="M112 140 C106 170 96 200 88 236 L152 236 C144 200 134 170 128 140 Z" fill="url(#ufoBeam)" opacity=".7" />
      {!firing && <ellipse cx="120" cy="236" rx="90" ry="10" fill="hsl(var(--earth-flame) / .35)" />}
    </motion.g>
    <path d="M84 132 L70 162 M156 132 L170 162 M120 138 V166" stroke="hsl(var(--earth-hull-shade))" strokeWidth="3" strokeLinecap="round" opacity={firing ? 0 : 1} />
    <path d="M80 94 C82 36 158 36 160 94 Z" fill="url(#ufoDome)" stroke="hsl(var(--earth-hull))" strokeWidth="2.5" />
    <path d="M96 60 C104 48 116 46 124 47" stroke="hsl(var(--earth-cloud) / .9)" strokeWidth="3" fill="none" strokeLinecap="round" />
    <ellipse cx="120" cy="112" rx="114" ry="28" fill="url(#ufoHull)" stroke="hsl(var(--earth-ink) / .4)" strokeWidth="1" />
    <ellipse cx="120" cy="104" rx="76" ry="12" fill="none" stroke="hsl(var(--earth-cloud) / .7)" strokeWidth="1.5" />
    {/* Underside: curved belly with shading, rings and vents */}
    <path d="M8 112 Q120 128 232 112 Q210 138 120 144 Q30 138 8 112 Z" fill="url(#ufoBelly)" stroke="hsl(var(--earth-ink) / .55)" strokeWidth="1" />
    <path d="M30 123 Q120 140 210 123" stroke="hsl(var(--earth-hull) / .35)" strokeWidth="1" fill="none" />
    <ellipse cx="120" cy="136" rx="58" ry="7.5" fill="hsl(var(--earth-ink) / .55)" stroke="hsl(var(--earth-hull-shade) / .6)" strokeWidth="1" />
    {Array.from({ length: 10 }, (_, i) => {
      const x = 70 + i * 11.1;
      return <rect key={i} x={x - 2.5} y={132 + Math.abs(i - 4.5) * 0.4} width="5" height="2" rx="1" fill="hsl(var(--earth-ink) / .8)" />;
    })}
    <ellipse cx="120" cy="138" rx="26" ry="5" fill="hsl(var(--earth-ink) / .9)" />
    <ellipse cx="120" cy="138" rx="42" ry="8" fill="url(#ufoCore)" opacity=".85" />
    <ellipse cx="120" cy="137.5" rx="10" ry="2.2" fill="hsl(var(--earth-flame))" />
    {/* continuous DRL-style light strip sitting exactly on the rim seam (same curve as the belly's top edge) */}
    <path d="M30.4 114.9 Q120 125.1 209.6 114.9" fill="none" stroke="hsl(var(--primary) / .25)" strokeWidth="3.5" strokeLinecap="round" style={{ filter: "blur(2px)" }} />
    <motion.g animate={{ opacity: [0.9, 0.65, 0.9] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
      <path d="M30.4 114.9 Q120 125.1 209.6 114.9" fill="none" stroke="url(#drlFade)" strokeWidth="1.1" strokeLinecap="round" />
    </motion.g>
    <path d="M30.4 114.9 Q120 125.1 209.6 114.9" fill="none" stroke="hsl(var(--earth-flame) / .5)" strokeWidth=".4" strokeLinecap="round" />
  </svg>
);

const rand = (a: number, b: number) => a + Math.random() * (b - a);
/** Random wandering flight path: meanders side to side while climbing out of view. */
const makePath = () => {
  const x = [0], y = [0], r = [0];
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    x.push(Math.round(rand(-55, 15) * (i < steps ? 1 : 0.5)));
    y.push(-Math.round((i / steps) ** 1.6 * 170 + rand(-4, 4)));
    r.push(Math.round(rand(-14, 14)));
  }
  return { x: x.map((v) => `${v}vw`), y: y.map((v) => `${v}vh`), rotate: r, scale: [1, 0.85, 0.62, 0.42, 0.25, 0.12, 0.03], opacity: [1, 1, 1, 1, 0.95, 0.8, 0] };
};

const isDark = () => document.documentElement.classList.contains("earth-dark");
/** Clickable sun / moon: sets one and raises the other while the sky cross-fades. */
const SkyBody = () => {
  const [dark, setDark] = useState(isDark());
  useEffect(() => {
    const sync = () => setDark(isDark());
    const off = onTheme(sync);
    const mo = new MutationObserver(sync); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { off(); mo.disconnect(); };
  }, []);
  const toggle = () => { playSwitch(); setTheme(dark ? "light" : "dark"); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== " " || document.body.dataset.settingsOpen || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName) || t.getAttribute("role") === "button")) return;
      e.preventDefault(); playSwitch(); setTheme(isDark() ? "light" : "dark");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  // day/night cycle: flips every 15s, only while the theme is set to Auto
  const [pref, setPref] = useState(getTheme());
  useEffect(() => onTheme(setPref), []);
  useEffect(() => {
    if (pref !== "system") return;
    const id = window.setTimeout(flipAuto, 15000);
    return () => clearTimeout(id);
  }, [dark, pref]);
  const arc = { duration: 1.6, ease: [0.45, 0, 0.2, 1] as const };
  const up = { x: 0, y: 0, opacity: 1, scale: 1 };
  const down = { x: 60, y: 260, opacity: 0, scale: 0.9 };
  // Both bodies rise from the left and set to the right, like a real sky.
  const rise = { x: [-60, 0], y: [260, 0], opacity: [0, 1], scale: [0.9, 1] };
  // The moon glides mostly sideways: in from the left, out to the right.
  const moonIn = { x: [-220, 0], y: [40, 0], opacity: [0, 1], scale: [0.95, 1] };
  const moonOut = { x: 220, y: 40, opacity: 0, scale: 0.95 };
  return (
    <button onClick={toggle} aria-label={dark ? "Switch to day" : "Switch to night"} title={dark ? "Switch to day" : "Switch to night"}
      className="tilt-far group absolute right-[12%] top-[14%] h-24 w-24 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
      <motion.span aria-hidden className="absolute inset-0 rounded-full bg-[hsl(var(--sun-disc))] shadow-[0_0_60px_20px_hsl(var(--sun-disc)/.45)] transition-[filter] group-hover:brightness-110"
        initial={false} animate={dark ? down : rise} transition={dark ? arc : { ...arc, delay: 0.35 }} />
      <motion.span aria-hidden className="absolute inset-0 overflow-hidden rounded-full bg-[hsl(var(--moon-disc))] shadow-[0_0_40px_8px_hsl(var(--moon-disc)/.25)] transition-[filter] group-hover:brightness-110"
        initial={false} animate={dark ? moonIn : moonOut} transition={dark ? { ...arc, delay: 0.35 } : arc}>
        <span className="absolute left-[22%] top-[28%] h-5 w-5 rounded-full bg-[hsl(var(--moon-crater))]" />
        <span className="absolute left-[58%] top-[52%] h-3 w-3 rounded-full bg-[hsl(var(--moon-crater))]" />
        <span className="absolute left-[40%] top-[70%] h-2 w-2 rounded-full bg-[hsl(var(--moon-crater))]" />
      </motion.span>
    </button>
  );
};

/** State 01 — arrival on Earth. Pressing Enter launches the ship into the sky, then the cockpit takes over. */
const Boot = ({ onEnter, arrived = false }: { onEnter: () => void; arrived?: boolean }) => {
  const [launch, setLaunch] = useState(false);
  const [armed, setArmed] = useState(false);
  const [stage, setStage] = useState<"" | "boarding" | "launching">("");
  const [path, setPath] = useState<ReturnType<typeof makePath> | null>(null);
  // arriving back from space: the saucer flies down the reverse of a launch path, then touches down
  const [landing, setLanding] = useState<ReturnType<typeof makePath> | null>(() => {
    if (!arrived || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const p = makePath();
    // start from the last point where a launching saucer is still visible, not from nothing
    const rev = <T,>(a: T[]) => [...a].reverse().slice(1);
    return { ...p, x: rev(p.x), y: rev(p.y), rotate: rev(p.rotate), scale: rev(p.scale), opacity: rev(p.opacity).map((o) => Math.max(o, 0.9)) };
  });
  const [touched, setTouched] = useState(false);
  const landed = () => { if (!landing) return; setLanding(null); setTouched(true); setTimeout(() => setTouched(false), 3500); };

  const go = () => {
    if (launch) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return onEnter();
    setPath(makePath());
    setLaunch(true);
    playWhoosh(3.8, true);
    // hand over when the flight finishes; fallback in case the animation event never fires
    fallback.current = window.setTimeout(finish, 4600);
  };
  const fallback = useRef<number>();
  const done = useRef(false);
  const finish = () => { if (done.current) return; done.current = true; clearTimeout(fallback.current); onEnter(); };
  useEffect(() => () => clearTimeout(fallback.current), []);

  const board = () => {
    if (stage) return;
    setArmed(true);
    setStage("boarding");
    // the next step starts when the previous animation actually ends (see onAnimationComplete)
  };
  // scrolling / swiping down on the home screen = LET'S EXPLORE
  useScrollIntent((d) => { if (d === 1) board(); }, { flipArrows: true });

  return (
    <motion.section
      className="fixed inset-0 z-20 overflow-hidden text-[hsl(var(--earth-ink))]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Sky: shifts from daylight into deep space as the ship climbs */}
      <div className="earth-anim absolute inset-0 bg-[hsl(var(--earth-sky-bottom))]" />
      <div className="earth-anim absolute inset-0 bg-[hsl(var(--earth-sky-top))] [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <motion.div className="absolute inset-0 bg-background" initial={{ opacity: 0 }} animate={{ opacity: launch ? 0.35 : 0 }} transition={launch ? { duration: 3.8, ease: "easeIn" } : { duration: 3.2, delay: 0.3, ease: "easeOut" }} />

      {/* Scene that the camera "tilts up" from */}
      <motion.div className="absolute inset-0" initial={landing ? { y: "60%" } : false} animate={launch ? { y: "60%" } : { y: 0 }}
        transition={landing ? { duration: 3.2, ease: [0.25, 1, 0.5, 1], delay: 0.3 } : { duration: 3.8, ease: [0.5, 0, 0.75, 0] }}>
        {/* sun + clouds */}
        <SkyBody />
        {[["8%", "18%", "w-40"], ["62%", "30%", "w-56"], ["30%", "8%", "w-32"]].map(([l, t, w], i) => (
          <motion.div key={i} className={`earth-anim absolute h-6 ${w} rounded-full bg-[hsl(var(--earth-cloud)/.8)]`} style={{ left: l, top: t }}
            animate={{ x: [0, 30, 0] }} transition={{ duration: 18 + i * 6, repeat: Infinity, ease: "easeInOut" }} />
        ))}
        {/* hills and ground */}
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute bottom-0 h-[42%] w-full" aria-hidden>
          <path d="M0 170 Q240 60 520 150 T1040 120 T1440 150 V400 H0Z" fill="hsl(var(--earth-hill))" />
          <path d="M0 250 Q360 180 760 240 T1440 220 V400 H0Z" fill="hsl(var(--earth-ground))" />
          <rect x="0" y="330" width="1440" height="70" fill="hsl(var(--earth-ground-shade))" />
        </svg>
        {/* launch pad */}
        <motion.div className="absolute bottom-[10%] right-[8%] sm:right-[14%] flex flex-col items-center"
>
          {/* outer layer: flight path (take-off / landing); inner layer: idle, rumble and spring */}
          <motion.div initial={landing ? { x: landing.x[0], y: landing.y[0], rotate: landing.rotate[0], scale: landing.scale[0], opacity: landing.opacity[0] } : false}
            onAnimationComplete={() => { if (landing) landed(); else if (launch) finish(); }}
            animate={landing ? landing : launch && path ? path : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
            transition={landing ? { duration: 3.2, ease: "easeOut", delay: 0.3 } : launch ? { duration: 3.8, ease: "easeInOut", delay: 0.2 } : { duration: 0 }}>
          <motion.div
            onAnimationComplete={() => { if (stage === "boarding") setStage("launching"); else if (stage === "launching" && !launch) go(); }}
            animate={stage === "boarding" ? { y: [-10, -9, -10.5, -8.5, -11, -7.5, -11, -5, -4], scaleY: [1, 1, 1, 1, 1, 1, 1, 0.95, 0.94], scaleX: [1, 1, 1, 1, 1, 1, 1, 1.03, 1.035] }
              : stage === "launching" ? { y: [-4, -24, -17, -21, -19.5, -20], scaleY: [0.94, 1.04, 0.99, 1.01, 1, 1], scaleX: [1.035, 0.98, 1.01, 1, 1, 1] }
              : armed ? { y: [-10, -14, -10] } : { y: [0, -3, 0] }}
            transition={stage === "boarding" ? { duration: 0.8, ease: "easeInOut", times: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.82, 1] }
              : stage === "launching" ? { duration: 0.6, ease: "easeOut", times: [0, 0.32, 0.52, 0.7, 0.86, 1] }
              : { duration: armed ? 1.6 : 3, repeat: Infinity, ease: "easeInOut" }}>
            <div className="tilt-mid relative cursor-pointer" role="button" tabIndex={0} aria-label="Launch the expedition"
              onClick={() => { if (!stage) board(); }} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !stage) { e.preventDefault(); board(); } }}
              onMouseEnter={() => setArmed(true)} onMouseLeave={() => setArmed(false)}>
              <Ship firing={launch || !!landing} />
              {/* hover reaction: cockpit light, engine glow, particles */}
              <motion.div aria-hidden className="pointer-events-none absolute inset-0" initial={false} animate={{ opacity: armed || launch ? 1 : 0 }} transition={{ duration: 0.4 }}>
                <div className="absolute left-1/2 top-[22%] h-10 w-16 -translate-x-1/2 rounded-full bg-[hsl(var(--earth-flame)/.55)] blur-xl" />
                <div className="absolute left-1/2 top-[62%] h-8 w-32 -translate-x-1/2 rounded-full bg-primary/60 blur-xl" />
                {Array.from({ length: 8 }, (_, i) => (
                  <motion.span key={i} className="absolute top-[68%] h-1 w-1 rounded-full bg-[hsl(var(--earth-flame))]"
                    style={{ left: `${40 + i * 2.6}%` }}
                    animate={{ y: [0, 30 + (i % 3) * 10], opacity: [1, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.11 }} />
                ))}
              </motion.div>
            </div>
          </motion.div>
          </motion.div>
          <svg viewBox="0 0 240 40" className="-mt-2 w-[min(48vw,250px)] h-auto overflow-visible transition-opacity" aria-hidden
            style={{ opacity: launch || landing ? 0 : 1, transitionDuration: launch ? "900ms" : landing ? "0ms" : "700ms" }}>
            <defs>
              <filter id="padSoft" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="7" /></filter>
              <radialGradient id="padLight" cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="hsl(var(--earth-flame) / .55)" />
                <stop offset=".35" stopColor="hsl(var(--earth-cloud) / .25)" />
                <stop offset=".7" stopColor="hsl(var(--primary) / .1)" />
                <stop offset="1" stopColor="hsl(var(--primary) / 0)" />
              </radialGradient>
            </defs>
            <motion.ellipse cx="120" cy="22" rx="130" ry="20" fill="url(#padLight)" filter="url(#padSoft)"
              animate={{ opacity: [0.7, 1, 0.8] }} transition={{ duration: 3, repeat: Infinity, repeatType: "mirror" }} />
            <ellipse cx="120" cy="22" rx="60" ry="8" fill="url(#padLight)" filter="url(#padSoft)" />
          </svg>
          {/* faint smoke seeping out while the engines warm up, before lift-off */}
          {stage && !launch && <motion.div aria-hidden className="pointer-events-none absolute -bottom-4 h-16 w-[18rem] rounded-full bg-[hsl(var(--earth-cloud))] blur-2xl"
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0, 0.35, 0.5], scale: [0.5, 0.85, 1], y: [0, -3, -6] }} transition={{ duration: 1.4, ease: "easeOut" }} />}
          {(launch || touched) && <motion.div className="absolute -bottom-6 h-24 w-[26rem] rounded-full bg-[hsl(var(--earth-cloud))] blur-2xl"
            initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 0.9, 0.5, 0], scale: [0.4, 1.1, 1.4, 1.7], y: [0, -6, -14, -24] }} transition={{ duration: 3.4, times: [0, 0.25, 0.6, 1], ease: "easeOut" }} />}
        </motion.div>
      </motion.div>

      {/* Discovery atmosphere: drifting signal particles + one slow scan line */}
      <div aria-hidden className="hero-atmo pointer-events-none absolute inset-0">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="absolute h-[3px] w-[3px] rounded-full bg-primary/70"
            style={{ left: `${(i * 37) % 60 + 4}%`, top: `${(i * 53) % 70 + 10}%`, animation: `signalDrift ${6 + (i % 5)}s linear ${i * 0.7}s infinite` }} />
        ))}
      </div>

      {/* Page content */}
      <motion.div className="pointer-events-none relative h-full flex flex-col" animate={{ opacity: launch ? 0 : 1, y: launch ? 40 : 0 }} transition={{ duration: 0.6 }}>
        {!landing && <div className="flex-1 flex items-center px-6 sm:px-12 pb-[30vh] sm:pb-[12vh] [@media(max-height:500px)]:pb-0">
          <div className="tilt-near max-w-2xl">
            <p className={`${mono} text-[0.6rem] text-primary`}><ScanLabel text="NEW DISCOVERY" delay={0.2} /></p>
            <p className="mt-4 [@media(max-height:500px)]:mt-1 text-2xl sm:text-3xl [@media(max-height:500px)]:text-xl font-medium tracking-[-0.02em] leading-[1.1] whitespace-nowrap"><Decode text={"WELCOME,\nEXPLORER."} delay={0.8} duration={0.8} /></p>
            <p className="mt-4 [@media(max-height:500px)]:mt-1 text-base sm:text-lg [@media(max-height:500px)]:text-sm text-[hsl(var(--earth-ink)/.75)] max-w-md"><Decode text={"Something beyond the ordinary\nhas been found."} delay={1.7} duration={1.1} /></p>
            <h1 className="mt-6 [@media(max-height:500px)]:mt-2 text-6xl sm:text-8xl [@media(max-height:500px)]:text-5xl font-semibold leading-[0.92]"><SignalTitle delay={2.9} /></h1>
            <motion.button onClick={board} onMouseEnter={() => setArmed(true)} onMouseLeave={() => setArmed(false)}
              onFocus={() => setArmed(true)} onBlur={() => setArmed(false)}
              initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: 5, duration: 0.8 }}
              className={`${mono} pointer-events-auto group mt-10 [@media(max-height:500px)]:mt-2 flex items-center gap-3 py-3 pr-2 text-[0.7rem] outline-none focus-visible:ring-1 focus-visible:ring-primary/50`}>
              <span className="relative block h-5 w-5 shrink-0">
                <svg viewBox="0 0 20 20" className={`absolute inset-0 h-full w-full overflow-visible transition-[filter] duration-300 ${armed || stage ? "drop-shadow-[0_0_6px_hsl(var(--primary)/.8)]" : ""}`} aria-hidden>
                  <circle cx="10" cy="10" r="9.25" fill="none" strokeWidth="1.5" className={`transition-colors duration-300 ${armed || stage ? "stroke-primary" : "stroke-[hsl(var(--earth-ink)/.5)]"}`} />
                  <circle cx="10" cy="10" r={armed || stage ? 4 : 3} className={`transition-all duration-300 ${armed || stage ? "fill-primary" : "fill-[hsl(var(--earth-ink)/.6)]"}`} />
                </svg>
                {(armed || stage) && <span className="absolute inset-0 rounded-full border border-primary animate-ping opacity-40" />}
              </span>
              <span className={`h-px bg-primary transition-all duration-500 ${armed || stage ? "w-10" : "w-0"}`} />
              <span className={`tracking-[0.25em] transition-colors ${armed || stage ? "text-primary" : ""}`}>
                {stage === "boarding" ? "BOARDING..." : stage === "launching" ? "LAUNCHING..." : armed ? "BEGIN EXPEDITION →" : "LET’S EXPLORE"}
              </span>
            </motion.button>
          </div>
        </div>}
      </motion.div>

      {launch && <p className={`${mono} absolute bottom-8 inset-x-0 text-center text-[0.6rem] text-[hsl(var(--earth-ink)/.7)]`}>Liftoff · leaving Earth</p>}
    </motion.section>
  );
};

export default Boot;
