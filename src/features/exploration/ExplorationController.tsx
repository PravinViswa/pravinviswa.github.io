import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useScrollIntent } from "@/hooks/useUniverseNavigation";
import { AnimatePresence, motion } from "framer-motion";
import SpaceCanvas, { warp } from "@/components/space/SpaceBackground";
import Boot from "@/features/discovery/DiscoveryScreen";
import Cockpit from "@/components/cockpit/Cockpit";
import SystemMap from "@/features/orbit/OrbitExperience";
import { planetById, planets, sphere, type PlanetId } from "@/data/planets";
import { mono } from "@/lib/animations";
import { Download, Globe2, Map as MapIcon, Orbit } from "lucide-react";
import { links } from "@/data/site";
import { playSwitch, playWhoosh, startAmbience } from "@/lib/sound";
import SoundToggle from "@/components/cockpit/SystemStatus";
import AboutPlanet from "@/features/planets/about/AboutPlanet";
import SkillsPlanet from "@/features/planets/skills/SkillsPlanet";
import CareerPlanet from "@/features/planets/career/CareerPlanet";
import EducationPlanet from "@/features/planets/education/EducationPlanet";
import AchievementsPlanet from "@/features/planets/achievements/AchievementsPlanet";
import CertificationsPlanet from "@/features/planets/certifications/CertificationsPlanet";
import LabPlanet from "@/features/planets/lab/LabPlanet";
import LogbookPlanet from "@/features/planets/logbook/LogbookPlanet";
import ContactPlanet from "@/features/planets/contact/ContactPlanet";
import { viewSize } from "@/lib/orientation";
import { useWindscreenRect } from "@/hooks/useWindscreenRect";
import FitBox from "@/components/cockpit/FitBox";
import PlanetBeyond from "@/components/planets/PlanetBeyond";
import { getSeoPage, getCanonicalUrl, shareImage } from "@/data/seo";

type Stage = "boot" | "cockpit" | "system" | "travel" | "planet" | "toOrbit" | "toEarth";

const worlds: Record<PlanetId, () => JSX.Element> = {
  about: AboutPlanet, skills: SkillsPlanet, career: CareerPlanet, education: EducationPlanet, achievements: AchievementsPlanet,
  certifications: CertificationsPlanet, lab: LabPlanet, logbook: LogbookPlanet, contact: ContactPlanet,
};

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SignalReadout = () => {
  const [s, setS] = useState(98);
  useEffect(() => {
    const id = setInterval(() => setS([97, 98, 99, 100, 100][Math.floor(Math.random() * 5)]), 1400);
    return () => clearInterval(id);
  }, []);
  return <span className="justify-self-start tabular-nums">Signal {s}%</span>;
};

/** The whole site is one continuous world driven by this state machine. */
const Experience = () => {
  const loc = useLocation();
  const nav = useNavigate();
  // Deep links: /cockpit, /orbit, /planets/:id open straight into that part of the journey.
  const init = (() => {
    const m = loc.pathname.match(/^\/planets\/([a-z]+)/);
    if (m && planets.some((p) => p.id === m[1])) return { stage: "planet" as Stage, target: m[1] as PlanetId };
    if (loc.pathname.startsWith("/orbit") || loc.pathname.startsWith("/map")) return { stage: "system" as Stage, target: null };
    if (loc.pathname.startsWith("/cockpit")) return { stage: "cockpit" as Stage, target: null };
    return { stage: "boot" as Stage, target: null };
  })();
  const [stage, setStage] = useState<Stage>(init.stage);
  const [target, setTarget] = useState<PlanetId | null>(init.target);
  const [firstOrbit, setFirstOrbit] = useState(true);
  const [mapOpen, setMapOpen] = useState(false);
  useEffect(() => { if (!mapOpen) window.dispatchEvent(new Event("close-settings")); }, [mapOpen]);
  const visited = useRef(new Set<PlanetId>());

  const travel = (id: PlanetId) => {
    setMapOpen(false);
    setTarget(id);
    setStage("travel");
    visited.current.add(id);
  };
  const [fromCockpit, setFromCockpit] = useState(false);
  const [arrived, setArrived] = useState(false);
  const toGalaxy = () => { setArrived(true); setFromCockpit(stage === "cockpit"); setMapOpen(false); setTarget(null); setStage("toEarth"); };
  const toOrbit = () => { setMapOpen(false); setFirstOrbit(false); setStage("toOrbit"); };
  // orbit map: any scroll / swipe = pick the first planet in the list
  useScrollIntent((d) => (d === 1 ? travel(planets[0].id) : toGalaxy()), { enabled: stage === "system" && !mapOpen, flipArrows: true });

  useEffect(() => {
    if (stage !== "travel") return;
    const r = reduced();
    const t1 = setTimeout(() => { warp.rate = 0.06; warp.target = 1; }, r ? 0 : 2300);
    // Streaks stay at full speed until the stage ends, then fade out with the cockpit (section exit).
    const t3 = setTimeout(() => { warp.rate = 0.2; warp.target = 0; setStage("planet"); }, r ? 300 : 3600);
    return () => { clearTimeout(t1); clearTimeout(t3); };
  }, [stage]);

  useEffect(() => {
    if (stage !== "toOrbit" && stage !== "toEarth") return;
    const r = reduced();
    const next: Stage = stage === "toOrbit" ? "system" : "boot";
    const t1 = setTimeout(() => { warp.rate = 0.06; warp.target = 1; }, r ? 0 : 2300);
    // Streaks stay at full speed until the stage ends, then fade out with the cockpit (section exit).
    const t3 = setTimeout(() => { warp.rate = 0.2; warp.target = 0; setStage(next); }, r ? 300 : 3600);
    return () => { clearTimeout(t1); clearTimeout(t3); };
  }, [stage]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (document.body.dataset.settingsOpen) return;
      if (e.key === " " && !e.metaKey && !e.ctrlKey && !e.altKey && (stage === "cockpit" || stage === "system" || stage === "planet")
        && !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName)))) { e.preventDefault(); setMapOpen((o) => !o); return; }
      if (e.key === "Backspace" && !mapOpen && !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) {
        if (stage === "planet") { e.preventDefault(); toOrbit(); return; }
        if (stage === "system") { e.preventDefault(); toGalaxy(); return; }
        if (stage === "cockpit") { e.preventDefault(); toGalaxy(); return; }
      }
      if (e.key === "Escape") { if (mapOpen) setMapOpen(false); else if (stage === "planet") toOrbit(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [stage, mapOpen]);

  // Scene-change sounds; engine ambience once the visitor boards.
  const prev = useRef<Stage>("boot");
  useEffect(() => {
    const from = prev.current; prev.current = stage;
    if (from === stage) return;
    if (stage !== "boot") startAmbience();
    if (stage === "cockpit") playWhoosh(1.4);
    else if (stage === "travel") { playSwitch(); setTimeout(() => playWhoosh(2.2, true), reduced() ? 0 : 2200); }
    else if (stage === "planet") playWhoosh(1.1);
    else if (stage === "system" && from !== "cockpit") playWhoosh(1);
    else if (stage === "boot") playWhoosh(1.2);
    else if (stage === "toOrbit" || stage === "toEarth") { playSwitch(); setTimeout(() => playWhoosh(2, true), reduced() ? 0 : 2200); }
  }, [stage]);

  // Keep the address bar in step with where the visitor is.
  useEffect(() => {
    const path = stage === "planet" && target ? `/planets/${target}` : stage === "system" ? "/orbit" : stage === "cockpit" ? "/cockpit" : stage === "boot" ? "/" : null;
    if (path && path !== loc.pathname) { synced.current = path; nav(path); }
  }, [stage, target]);

  // Browser Back / Forward: travel to wherever the address now points, in visit order.
  const synced = useRef(loc.pathname);
  useEffect(() => {
    if (loc.pathname === synced.current) return;
    synced.current = loc.pathname;
    const m = loc.pathname.match(/^\/planets\/([a-z]+)/);
    if (m && planets.some((p) => p.id === m[1])) { if (!(stage === "planet" && target === m[1])) travel(m[1] as PlanetId); }
    else if (loc.pathname.startsWith("/orbit") || loc.pathname.startsWith("/map")) { if (stage !== "system") toOrbit(); }
    else if (loc.pathname.startsWith("/cockpit")) { setMapOpen(false); setStage("cockpit"); }
    else if (stage !== "boot") toGalaxy();
  }, [loc.pathname]);

  const inSpace = stage === "system" || stage === "planet" || stage === "travel" || stage === "toOrbit";
  const where = stage === "planet" && target ? planetById(target).name : stage === "travel" ? "In transit" : "Universe of PV";
  const pageSeo = stage === "planet" && target ? getSeoPage(`/planets/${target}`) : null;

  return (
    <div className="fixed inset-0 overflow-hidden bg-background text-foreground">
      <SpaceCanvas />
      {pageSeo && (
        <Helmet>
          <title>{pageSeo.title}</title>
          <meta name="description" content={pageSeo.description} />
          <link rel="canonical" href={getCanonicalUrl(pageSeo.path)} />
          <meta property="og:title" content={pageSeo.title} />
          <meta property="og:description" content={pageSeo.description} />
          <meta property="og:url" content={getCanonicalUrl(pageSeo.path)} />
          <meta property="og:image" content={shareImage} />
          <meta name="twitter:url" content={getCanonicalUrl(pageSeo.path)} />
          <meta name="twitter:title" content={pageSeo.title} />
          <meta name="twitter:description" content={pageSeo.description} />
          <meta name="twitter:image" content={shareImage} />
        </Helmet>
      )}
      {stage !== "cockpit" && <SoundToggle />}

      <AnimatePresence mode="sync" custom={stage}>
        {stage === "boot" && <Boot key="boot" arrived={arrived} onEnter={() => setStage("cockpit")} />}
        {stage === "cockpit" && <Cockpit key="cockpit" scrollGo={!mapOpen} onLaunched={() => setStage("system")} onMap={() => setMapOpen(true)} onHome={toGalaxy} />}
        {stage === "system" && <SystemMap key="system" intro={firstOrbit} visited={visited.current} onSelect={travel} />}
        {stage === "travel" && target && <Travel key="travel" id={target} />}
        {(stage === "toOrbit" || stage === "toEarth") && <Transit key={stage} still={fromCockpit} label={stage === "toOrbit" ? "Universe of PV" : "Earth"} />}
        {stage === "planet" && target && <PlanetWorld key={`p-${target}`} id={target} onReturn={toOrbit} paused={mapOpen}
          onStep={(d, v) => { const cur = planets.findIndex((x) => x.id === target); const i = cur + d; if (i < 0 || i >= planets.length) toOrbit(); else travel(planets[i].id); }} />}
      </AnimatePresence>

      {inSpace && (
        <header className={`${mono} fixed top-0 inset-x-0 z-40 h-14 px-4 sm:px-8 grid grid-cols-[1fr_auto_1fr] gap-2 sm:gap-3 whitespace-nowrap items-center text-[0.56rem] text-muted-foreground bg-gradient-to-b from-background/80 to-transparent`}>
          <SignalReadout />
          <span className="justify-self-center truncate min-w-0"><span className="hidden sm:inline">Location · </span>{where}</span>
          <button onClick={() => setMapOpen((o) => !o)} aria-expanded={mapOpen} className="justify-self-end inline-flex items-center gap-2 text-foreground/80 hover:text-primary border border-border px-2.5 sm:px-3 py-1.5 min-h-[36px]">
            <MapIcon className="h-3.5 w-3.5" aria-hidden />{mapOpen ? "Close" : "Resume"}
          </button>
        </header>
      )}

      <AnimatePresence>
        {mapOpen && <MapOverlay inCockpit={stage === "cockpit"} current={stage === "planet" ? target : null} onPick={(id) => { if (stage === "planet" && id === target) setMapOpen(false); else travel(id); }} onOrbit={() => { setMapOpen(false); toOrbit(); }} onGalaxy={toGalaxy} onClose={() => setMapOpen(false)} />}
      </AnimatePresence>
    </div>
  );
};

/** Cockpit frame that zooms out around the view, holds during the jump, then zooms through the glass. */
const CockpitPass = ({ duration, still = false }: { duration: number; still?: boolean }) => {
  const r = reduced() || still;
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-10" style={{ transformOrigin: "50% 37%" }}
      initial={still ? false : { scale: 2.6, opacity: 0 }}
      animate={r ? { scale: 1, opacity: 1 } : { scale: [1.8, 1, 1], opacity: [0, 1, 1] }}
      transition={{ duration: r ? 0.3 : duration, times: r ? undefined : [0, 0.1, 1], ease: "easeInOut" }}>
      <Cockpit display onLaunched={() => {}} />
    </motion.div>
  );
};

/** Heads-up lock-on projected on the windscreen; fully clears before the jump. */
const HudLock = ({ kicker, title, sub }: { kicker: string; title: string; sub: string }) => {
  const show = { initial: { opacity: 0 }, animate: { opacity: [0, 1, 1, 0] }, transition: { delay: 0.4, duration: 1.9, times: [0, 0.3, 0.85, 1] } };
  return (
    <motion.div {...show} className={`${mono} pointer-events-none absolute left-1/2 top-[37%] z-20 -translate-x-1/2 -translate-y-1/2 w-[min(78vw,26rem)] text-center [text-shadow:0_0_10px_hsl(var(--primary)/.55)]`}>
      <motion.div className="relative px-6 py-5 sm:px-8 sm:py-6" initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ delay: 0.6, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
          <span key={c} className={`absolute ${c} h-4 w-4 border-primary`} />
        ))}
        <p className="flex items-center justify-center gap-2 text-[0.55rem] tracking-[0.3em] text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />{kicker}
        </p>
        <p className="mt-2 text-2xl sm:text-4xl font-semibold tracking-[-0.02em] normal-case text-foreground">{title}</p>
        <div className="mt-3 h-px w-full bg-primary/20 overflow-hidden">
          <motion.div className="h-full bg-primary" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ delay: 0.7, duration: 1, ease: "easeOut" }} />
        </div>
        <p className="mt-2 flex justify-between text-[0.5rem] text-primary/70"><span>{sub}</span><span>Lock 100%</span></p>
      </motion.div>
    </motion.div>
  );
};

const Transit = ({ label, still = false }: { label: string; still?: boolean }) => (
  <motion.section className="fixed inset-0 z-20" style={{ transformOrigin: "50% 37%" }} initial={{ opacity: 1 }} animate={{ opacity: 1 }}
    exit={reduced() ? { opacity: 0, transition: { duration: 0.35 } } : { zIndex: 30, scale: 5, opacity: [1, 1, 0], transition: { duration: 1.2, ease: [0.6, 0, 0.9, 0.3], opacity: { duration: 1.2, times: [0, 0.85, 1] } } }}
    transition={{ duration: 0.3 }} aria-live="polite">
    <CockpitPass duration={3.6} still={still} />
    <HudLock kicker="Course set" title={label} sub="Return vector" />
  </motion.section>
);

/* Destination locked → hyperdrive → planet grows → atmosphere. */
const Travel = ({ id }: { id: PlanetId }) => {
  const p = planetById(id);
  const r = reduced();
  return (
    <motion.section className="fixed inset-0 z-20 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeIn" } }} transition={{ duration: 0.3 }} aria-live="polite">
      <motion.div
        className="absolute left-1/2 top-[38%] -ml-[30px] -mt-[30px] rounded-full"
        style={{ width: 60, height: 60, ...sphere(p.hue, p.bands) }}
        initial={{ scale: 0.2, opacity: 0 }}
        animate={r ? { scale: 1, opacity: 1 } : { scale: [0.2, 0.2, 0.6, 30], opacity: [0, 0, 1, 1] }}
        transition={{ duration: r ? 0.2 : 3.6, times: [0, 0.62, 0.82, 1], ease: "easeIn" }}
      />
      <CockpitPass duration={3.6} />
      <HudLock kicker="Destination locked" title={p.name} sub="Hyperdrive ready" />
    </motion.section>
  );
};

const PlanetWorld = ({ id, onReturn, onStep, paused }: { id: PlanetId; onReturn: () => void; onStep: (d: 1 | -1, v: boolean) => void; paused: boolean }) => {
  const p = planetById(id);
  const World = worlds[id];
  const box = useRef<HTMLDivElement>(null);
  // scrolling past the bottom = next planet, past the top = previous planet
  useScrollIntent(onStep, { el: box, enabled: !paused });
  // reading progress + "end of planet" hint so visitors know there is more below
  const [prog, setProg] = useState(0);
  const onScroll = () => { const b = box.current; if (!b) return; const max = b.scrollHeight - b.clientHeight; setProg(max > 2 ? b.scrollTop / max : 1); };
  useEffect(() => { const t = setTimeout(onScroll, 300); return () => clearTimeout(t); }, [id]);
  return (
    <motion.section
      className="fixed inset-0 z-20"
      initial={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label={p.name}
    >
      {/* Atmosphere + horizon */}
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(120% 70% at 50% 120%, hsl(var(${p.hue}) / .28), transparent 60%)` }} />
      <div aria-hidden className="absolute left-1/2 -translate-x-1/2 top-[78vh] w-[260vw] sm:w-[180vw] aspect-square rounded-full opacity-70" style={sphere(p.hue, p.bands)} />
      <div aria-hidden className="absolute inset-0 bg-background/55" />

      <div aria-hidden className="absolute top-0 inset-x-0 z-30 h-0.5 bg-primary/15"><div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${prog * 100}%` }} /></div>
      <div ref={box} onScroll={onScroll} className="relative h-full overflow-y-auto overscroll-contain">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-24 pb-28">
          <World />
          <PlanetBeyond id={id} last={id === "contact"} />
          <p className={`${mono} mt-20 text-center text-[0.56rem] text-muted-foreground`}>End of {p.name} · scroll again or press → to travel to the next planet</p>
        </div>
      </div>
      <AnimatePresence>
        {prog < 0.97 && (
          <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`${mono} pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center text-[0.52rem] text-muted-foreground`}>
            More on this planet
            <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.6, repeat: Infinity }} className="text-primary">↓</motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};


/** Resume: back in the cockpit, destinations projected on the windscreen. */
const MapOverlay = ({ current, inCockpit = false, onPick, onOrbit, onGalaxy, onClose }: { current: PlanetId | null; inCockpit?: boolean; onPick: (id: PlanetId) => void; onOrbit: () => void; onGalaxy: () => void; onClose: () => void }) => {
  const ws = useWindscreenRect();
  const compact = ws.style.height < 240 || ws.style.width < 280;
  return (
  <motion.div className={`fixed inset-0 z-50 ${inCockpit ? "pointer-events-none" : "bg-background"}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} role="dialog" aria-label="Navigation">
    {!inCockpit && <motion.div className="absolute inset-0" style={{ transformOrigin: "50% 37%" }} initial={{ scale: 1.6 }} animate={{ scale: 1 }} exit={{ scale: 1.6, transition: { duration: 0.35, ease: "easeIn" } }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
      <Cockpit onLaunched={onClose} onGo={onClose} onMap={onClose} onHome={onGalaxy} />
    </motion.div>}
    <div className="pointer-events-auto absolute z-[100] isolate flex bg-background/85 backdrop-blur-md" style={ws.style}>
    <motion.div initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: inCockpit ? 0.1 : 0.45, duration: 0.4 }}
      className={`${mono} w-full h-full overflow-hidden text-[0.62rem] [text-shadow:0_0_8px_hsl(var(--primary)/.5)]`}>
      <div className="relative h-full" style={ws.pad}><FitBox>
        <p className="flex items-center justify-between text-primary tracking-[0.25em]">
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />{compact ? "Go to" : "Select destination"}</span>
          <button onClick={onClose} className="text-foreground/60 hover:text-primary tracking-normal" aria-label="Close">✕</button>
        </p>
        <ul className={compact ? "mt-2 grid grid-cols-5 gap-1" : "mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6"}>
          {planets.map((p) => (
            <li key={p.id}>
              <button onClick={() => onPick(p.id)} aria-label={p.name} title={p.name} className={compact ? `group w-full flex flex-col items-center gap-1 py-1.5 border ${current === p.id ? "border-primary" : "border-primary/15"}` : "group w-full flex items-center gap-2.5 py-1.5 border-b border-primary/15 text-left"}>
                <span className={`${compact ? "h-4 w-4" : "h-2.5 w-2.5"} rounded-full shrink-0`} style={sphere(p.hue, p.bands)} />
                <span className="text-primary/60">{p.n}</span>
                {!compact && <span className={`flex-1 normal-case text-[0.7rem] ${current === p.id ? "text-primary" : "text-foreground/85 group-hover:text-primary"}`}>{p.name}</span>}
                {!compact && current === p.id && <span className="text-primary">Here</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <button onClick={onOrbit} className="flex-1 border border-primary/40 py-2 text-foreground/85 hover:text-primary hover:border-primary inline-flex items-center justify-center gap-1.5" aria-label="Return to orbit" title="Return to orbit"><Orbit className="h-3.5 w-3.5" aria-hidden />{!compact && "Return to orbit"}</button>
          <a href={links.resume} target="_blank" rel="noreferrer" download className="flex-1 inline-flex items-center justify-center gap-1.5 border border-border py-2 text-muted-foreground hover:text-primary hover:border-primary"><Download className="h-3.5 w-3.5" aria-hidden />{compact ? <span className="sr-only">Resume</span> : "Resume"}</a>
          <button onClick={onGalaxy} className="flex-1 border border-border py-2 text-muted-foreground hover:text-primary hover:border-primary inline-flex items-center justify-center gap-1.5" aria-label="Return to Earth" title="Return to Earth"><Globe2 className="h-3.5 w-3.5" aria-hidden />{!compact && "Return to Earth"}</button>
        </div>
      </FitBox></div>
    </motion.div>
    </div>
  </motion.div>
  );
};

export default Experience;
