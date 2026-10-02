import { Map as MapIcon } from "lucide-react";
import { useScrollIntent } from "@/hooks/useUniverseNavigation";
import SoundToggle from "@/components/cockpit/SystemStatus";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { planets } from "@/data/planets";
import { warp } from "@/components/space/SpaceBackground";
import { mono } from "@/lib/animations";
import Shell from "@/components/cockpit/CockpitHud";
import { playBeep, playSwitch, playWhoosh } from "@/lib/sound";

const systems = ["Power", "Nav", "Life", "Comms", "Thrust"];
type Panel = "navigate" | "scan" | "comms" | "systems" | "map" | null;

const readouts: Record<Exclude<Panel, null>, { title: string; lines: string[] }> = {
  navigate: { title: "Course plotter", lines: ["Destination · Universe of PV", `${planets.length} worlds charted`, "Awaiting launch"] },
  scan: { title: "Deep-space scan", lines: [...planets].sort((a, b) => a.n.localeCompare(b.n)).map((p) => `${p.n} · ${p.name}`) },
  comms: { title: "Comms array", lines: ["Channel · open", "Reach Pravin at the Communication Array", "Planet 06 · Contact"] },
  systems: { title: "Ship systems", lines: ["Languages · Frontend · Backend", "Data · Infrastructure · AI", "All systems nominal"] },
  map: { title: "Star chart", lines: ["Star chart locked until launch", "Press LAUNCH to enter the system"] },
};

const switchLabels = { navigate: "Course", scan: "Scanner", comms: "Comms", systems: "Systems", map: "Star chart" } as const;

/** Seamless vertical loop when the readout is taller than the screen. */
const AutoScroll = ({ className, children }: { className: string; children: React.ReactNode }) => {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  useEffect(() => {
    const measure = () => {
      if (!box.current || !inner.current) return;
      const cs = getComputedStyle(box.current);
      const avail = box.current.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const content = inner.current.scrollHeight;
      setH(content > avail + 1 ? content : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, [children]);
  const gap = 16;
  return (
    <div ref={box} className={className} aria-live="polite">
      <div style={h ? { animation: `readout-scroll ${Math.max(6, (h + gap) / 12)}s linear infinite`, ["--scroll" as string]: `-${h + gap}px` } : undefined}>
        <div ref={inner}>{children}</div>
        {h > 0 && <div aria-hidden style={{ paddingTop: gap }}>{children}</div>}
      </div>
    </div>
  );
};

/** Small screen built into the console — replaces floating cards. */
const Screen = ({ panel, seq }: { panel: Panel; seq: number }) => {
  const launching = seq >= 0;
  return (
    <div className="relative h-full overflow-hidden rounded-[18px] border border-border bg-background shadow-[inset_0_0_24px_hsl(var(--primary)/.08),inset_0_2px_10px_hsl(var(--background)),0_0_0_4px_hsl(var(--card)),0_0_0_5px_hsl(var(--border)),0_6px_16px_hsl(var(--background))]">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30 [background:repeating-linear-gradient(0deg,hsl(var(--foreground)/.06)_0_1px,transparent_1px_3px)]" />
      <div aria-hidden className="pointer-events-none absolute -top-1/2 -left-1/4 h-full w-[150%] rotate-6 bg-gradient-to-b from-foreground/[.05] to-transparent" />
      <div className={`${mono} relative flex h-full flex-col px-4 pt-3 pb-2 text-[0.5rem] leading-relaxed`}>
        <p className={`shrink-0 border-b border-border/60 pb-1 ${launching || panel ? "text-primary" : "text-signal"}`}>
          {launching ? "Launch sequence" : panel ? readouts[panel].title : "Standby"}
        </p>
        <AutoScroll className="relative min-h-0 flex-1 overflow-hidden pt-1">
          {launching ? (
            <>
              {systems.map((s, i) => (
                <p key={s} className="flex justify-between">
                  <span className="text-foreground/70">{s}</span>
                  <span className={seq >= i ? "text-signal" : "text-foreground/20"}>{seq >= i ? "OK" : "··"}</span>
                </p>
              ))}
            </>
          ) : panel ? (
            <ul className="text-foreground/75">
              {readouts[panel].lines.map((l) => <li key={l} className="break-words">{l}</li>)}
            </ul>
          ) : (
            <>
              <p className="text-foreground/50">Flip a switch to read out</p>
              <p className="mt-2 text-foreground/30">Hull · sealed<br />O₂ · 98%</p>
            </>
          )}
        </AutoScroll>
      </div>
    </div>
  );
};

/** State 02 — the spaceship interior. */
const Cockpit = ({ onLaunched, onGo, onMap, onHome, display = false, scrollGo = false }: { onLaunched: () => void; onGo?: () => void; onMap?: () => void; onHome?: () => void; display?: boolean; scrollGo?: boolean }) => {
  const [panel, setPanel] = useState<Panel>(null);
  const [seq, setSeq] = useState(-1); // -1 idle, 0..4 checks, 5 thrust, 6 ignition, 7 warp
  const launching = display || seq >= 0;

  const launch = () => {
    if (launching) return;
    window.dispatchEvent(new Event("close-settings"));
    if (onGo) { playSwitch(); onGo(); return; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPanel(null);
    playSwitch();
    const step = reduce ? 60 : 340;
    systems.forEach((_, i) => setTimeout(() => { setSeq(i); playBeep(620 + i * 90); }, step * (i + 1)));
    const t = step * 6;
    setTimeout(() => setSeq(5), t);
    setTimeout(() => setSeq(6), t + (reduce ? 80 : 900));
    setTimeout(() => { setSeq(7); warp.rate = 0.06; warp.target = 1; playWhoosh(2.4, true); }, t + (reduce ? 160 : 2000));
    setTimeout(() => { warp.rate = 0.06; warp.target = 0; onLaunched(); }, t + (reduce ? 360 : 3900));
  };
  // scrolling / swiping down in the cockpit = press Go
  useScrollIntent((d) => { if (d === 1) launch(); else onHome?.(); }, { enabled: scrollGo && !display && !panel, flipArrows: true });


  const countdown = seq < 0 || seq === 5 ? null : seq >= 6 ? "IGNITION" : String(5 - seq);

  return (
    <motion.section
      className={`${display ? "absolute pointer-events-none" : "fixed"} inset-0 z-20 ${seq === 7 ? "ship-shake" : ""}`}
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{ transformOrigin: "50% 37%" }}
      variants={{ leave: (next?: string) => next === "toEarth"
        ? { opacity: 0, transition: { duration: 0 } }
        : { zIndex: 30, scale: 5, opacity: [1, 1, 0], transition: { duration: 1.2, ease: [0.6, 0, 0.9, 0.3], opacity: { duration: 1.2, times: [0, 0.85, 1] } } } }}
      exit="leave"
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={`absolute inset-0 ${seq === 7 ? "" : "ship-float"}`}>
        <Shell active={launching} />

        {/* Top status */}
        <div className={`${mono} absolute top-3 inset-x-0 flex justify-center text-[0.52rem] text-muted-foreground`}>
          <span className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${launching ? "bg-primary" : "bg-signal"} pulse-dot`} />{display ? "In transit" : launching ? "Launching" : "Docked"}</span>
        </div>

        {/* Heads-up display projected on glass */}
        <div style={{ opacity: display || seq >= 7 ? 0 : 1, transition: "opacity .45s ease" }} className="pointer-events-none absolute left-1/2 top-[37%] -translate-x-1/2 -translate-y-1/2 text-center [text-shadow:0_0_8px_hsl(var(--primary)/.6)]">
          <div className="relative mx-auto h-40 w-40 sm:h-52 sm:w-52">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full transition-opacity duration-500" style={{ opacity: seq >= 6 ? 0 : 1 }}>
              <circle cx="50" cy="50" r="46" fill="none" stroke="hsl(var(--primary) / .3)" strokeWidth=".4" />
              {/* Progress arc during launch */}
              <circle cx="50" cy="50" r="46" fill="none" stroke="hsl(var(--primary))" strokeWidth="1"
                strokeDasharray={`${launching ? Math.min(seq + 1, 6) * 48.2 : 0} 290`} transform="rotate(-90 50 50)"
                style={{ transition: "stroke-dasharray .3s ease" }} />
              <path d="M50 2 V12 M50 88 V98 M2 50 H12 M88 50 H98" stroke="hsl(var(--primary) / .7)" strokeWidth=".6" />
              <path d="M38 50 H46 M54 50 H62 M50 50 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0" stroke="hsl(var(--primary))" strokeWidth=".6" fill="none" />
              {/* Pitch ladder */}
              {[-16, -8, 8, 16].map((y) => <path key={y} d={`M${y % 16 ? 40 : 36} ${50 + y} H${y % 16 ? 60 : 64}`} stroke="hsl(var(--primary) / .25)" strokeWidth=".4" />)}
            </svg>
            <AnimatePresence mode="wait">
              {countdown && (
                <motion.span key={countdown} initial={{ opacity: 0, scale: 1.3 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className={`${mono} absolute inset-0 flex items-center justify-center text-primary ${seq >= 6 ? "text-lg sm:text-2xl tracking-[0.35em]" : "text-3xl"}`}>
                  {countdown}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <p className={`${mono} mt-2 text-[0.52rem] text-primary/80 transition-opacity duration-300 ${seq >= 6 ? "opacity-0" : ""}`}>
            {display ? "Hyperdrive engaged" : launching ? (seq >= 5 ? "Thrust 100%" : `${systems[Math.max(seq, 0)]} · online`) : `Target · Universe of PV · ${planets.length} worlds`}
          </p>
        </div>

        {/* Dashboard console */}
        <div className="absolute bottom-0 inset-x-0 h-[34%] [@media(max-height:500px)]:h-[46%] [@media(max-height:500px)]:[zoom:0.78] [perspective:900px]">
          <div className="absolute inset-x-[2%] sm:inset-x-[8%] bottom-0 top-3 origin-bottom [transform:rotateX(18deg)] [border-radius:50%_50%_0_0/42px_42px_0_0] border border-b-0 border-border bg-gradient-to-b from-card to-background shadow-[inset_0_1px_0_hsl(var(--foreground)/.1),0_-20px_40px_hsl(var(--background))]">
            {/* Screws */}
            <svg aria-hidden className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              {[18, 40, 65, 90].map((y, i) => (
                <path key={y} d={`M0 ${y + 12} Q50 ${y - 14} 100 ${y + 12}`} fill="none" stroke={`hsl(var(--foreground) / ${i ? 0.05 : 0.12})`} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              ))}
              {[20, 35, 50, 65, 80].map((x) => (
                <path key={x} d={`M${x} 8 Q${50 + (x - 50) * 1.25} 55 ${50 + (x - 50) * 1.5} 100`} fill="none" stroke="hsl(var(--foreground) / .04)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {["left-[12%] top-4", "right-[12%] top-4"].map((p) => <span key={p} aria-hidden className={`absolute ${p} h-1.5 w-1.5 rounded-full bg-foreground/20`} />)}
            <div className="flex h-full items-center gap-2 sm:gap-6 px-3 sm:px-[7%] pt-8 sm:pt-12 pb-4 sm:pb-6">
              {/* Screen + gauges */}
              <div className="hidden sm:flex h-28 min-w-0 basis-0 flex-[1.2] [@media(max-height:500px)]:flex-[0.7] gap-4 items-center">
                <div className="min-w-0 flex-1 h-full"><Screen panel={panel} seq={seq} /></div>
                <div className="hidden md:flex [@media(max-height:500px)]:hidden flex-col justify-center gap-3">
                  {[["Fuel", 0], ["Core", 1.3]].map(([l, d]) => (
                    <div key={l as string} className="text-center">
                      <div className="relative h-12 w-12 rounded-full border-2 border-background bg-background shadow-[0_0_0_1px_hsl(var(--border)),inset_0_2px_6px_hsl(var(--foreground)/.05)]">
                        <span className="absolute left-1/2 bottom-1/2 h-4 w-px origin-bottom bg-primary" style={{ animation: `needle ${4 + (d as number)}s ease-in-out infinite` }} />
                        <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/60" />
                      </div>
                      <span className={`${mono} mt-1 block text-[0.45rem] text-muted-foreground`}>{l}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Switch bank */}
              <div className="min-w-0 basis-0 flex-[1.4] [@media(max-height:500px)]:flex-[2.2] flex flex-col gap-2">
                <div className="sm:hidden h-24 px-1"><Screen panel={panel} seq={seq} /></div>
                <div className="relative grid grid-cols-5 gap-x-0.5 sm:gap-x-5 [@media(max-height:500px)]:gap-x-2 [border-radius:50%_50%_10px_10px/22px_22px_10px_10px] border border-background bg-background/60 px-1 sm:px-5 [@media(max-height:500px)]:px-3 pt-4 pb-2.5 shadow-[inset_0_2px_6px_hsl(var(--background))]">
                  {(["navigate", "scan", "comms", "systems", "map"] as const).map((k, idx) => {
                    const on = panel === k;
                    return (
                      <button key={k} onClick={() => { playSwitch(!on); setPanel(on ? null : k); }} disabled={launching} aria-pressed={on} aria-label={switchLabels[k]} title={switchLabels[k]} style={{ transform: `translateY(${[8, 2, 0, 2, 8][idx]}px)` }} className="group flex min-h-[44px] min-w-[32px] [@media(max-height:500px)]:min-h-[64px] [@media(max-height:500px)]:w-full [@media(max-height:500px)]:rounded-lg [@media(max-height:500px)]:active:bg-foreground/5 flex-col items-center justify-center gap-1.5 disabled:opacity-40">
                        <span className={`h-1.5 w-1.5 rounded-full transition-colors ${on ? "bg-primary shadow-[0_0_8px_hsl(var(--primary))]" : "bg-foreground/15"}`} />
                        <span className="relative h-9 w-5 [@media(max-height:500px)]:h-11 [@media(max-height:500px)]:w-8 rounded-full border border-border bg-card shadow-[inset_0_2px_4px_hsl(var(--background))]">
                          <span className={`absolute left-1/2 -translate-x-1/2 h-3.5 w-3.5 [@media(max-height:500px)]:h-5 [@media(max-height:500px)]:w-5 rounded-full bg-gradient-to-b transition-all duration-200 ${on ? "top-0.5 from-foreground to-muted-foreground" : "top-[calc(100%-1rem)] [@media(max-height:500px)]:top-[calc(100%-1.4rem)] from-muted-foreground to-card group-hover:from-foreground"}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Throttle + launch */}
              <div className="flex shrink-0 items-center gap-2 sm:gap-5">
                <SoundToggle inPanel />
                {onMap && (
                  <button onClick={() => { playSwitch(); window.dispatchEvent(new Event("close-settings")); onMap(); }} disabled={launching} aria-label="Resume · star map" title="Resume" className="group flex flex-col items-center gap-1.5 disabled:opacity-40">
                    <span className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-[inset_0_2px_4px_hsl(var(--background)),0_2px_0_hsl(var(--background))] group-hover:ring-1 group-hover:ring-primary">
                      <MapIcon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className={`${mono} text-[0.44rem] sm:text-[0.5rem] text-muted-foreground group-hover:text-foreground`}>Resume</span>
                  </button>
                )}
                <div aria-hidden className="relative hidden sm:block h-16 sm:h-24 w-5 sm:w-6 rounded-full border border-border bg-background shadow-[inset_0_2px_6px_hsl(var(--background))]">
                  <span className="absolute inset-x-1 bottom-1 rounded-full bg-primary/40 transition-all ease-out" style={{ height: launching ? "calc(100% - .5rem)" : "0%", transitionDuration: "2000ms" }} />
                  <span className="absolute left-1/2 -translate-x-1/2 h-4 w-9 rounded bg-gradient-to-b from-muted-foreground to-card border border-border transition-all ease-out"
                    style={{ bottom: launching ? "calc(100% - 1rem)" : "2px", transitionDuration: launching ? "2000ms" : "600ms", boxShadow: launching ? "0 0 12px hsl(var(--primary) / .6)" : undefined }} />
                </div>
                <div className="flex flex-col items-center">
                  <div className="rounded-full p-1 [background:repeating-linear-gradient(45deg,hsl(var(--primary)/.5)_0_4px,hsl(var(--background))_4px_8px)]">
                    <button onClick={launch} disabled={launching} data-cursor="Go" aria-label="Go"
                      className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-background p-1.5">
                      <span className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-primary to-primary/70 text-primary-foreground ${mono} text-[0.52rem] transition-all active:translate-y-0.5 ${launching ? "brightness-125 shadow-[0_0_30px_hsl(var(--primary))]" : "shadow-[inset_0_-4px_6px_hsl(var(--background)/.45),0_3px_0_hsl(var(--background)),0_0_14px_hsl(var(--primary)/.4)] hover:brightness-110"}`}>
                        Go
                      </span>
                    </button>
                  </div>
                  <span className={`${mono} mt-1.5 text-[0.46rem] text-muted-foreground`}>{launching ? "Ignition" : "Armed"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {seq === 7 && <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,hsl(var(--primary)/0.16),transparent_60%)]" />}
        {/* Interior vignette */}
        <div aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_40px_hsl(var(--background))]" />
      </div>
    </motion.section>
  );
};

export default Cockpit;
