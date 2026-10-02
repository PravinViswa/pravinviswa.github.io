import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useWindscreenRect } from "@/hooks/useWindscreenRect";
import FitBox from "@/components/cockpit/FitBox";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize, Minimize, Monitor, Moon, RotateCw, SlidersHorizontal as Settings, Smartphone, Sun, Volume2, VolumeX } from "lucide-react";
import { getOrient, onOrient, setOrient, type OrientPref } from "@/lib/orientation";
import { getTheme, onTheme, setTheme, type ThemePref } from "@/lib/theme";
import { canFullscreen, isFullscreen, onFullscreen, setFullscreen } from "@/lib/fullscreen";
import { mono } from "@/lib/animations";
import { getVolumes, isMuted, onMute, setVolume, playSwitch, setMuted, startAmbience } from "@/lib/sound";

/** One settings panel used everywhere: sound, theme, orientation, fullscreen. */
const SettingsPanel = ({ className, full = false, compact = false }: { className: string; full?: boolean; compact?: boolean }) => {
  const L = (t: string) => (compact ? <span className="sr-only">{t}</span> : <> {t}</>);
  const [m, setM] = useState(isMuted());
  useEffect(() => onMute(setM), []);
  const [vol, setVol] = useState(getVolumes());
  const [t, setT] = useState<ThemePref>(getTheme());
  useEffect(() => onTheme(setT), []);
  const [o, setO] = useState<OrientPref>(getOrient());
  useEffect(() => onOrient(setO), []);
  const [fs, setFs] = useState(isFullscreen());
  useEffect(() => onFullscreen(setFs), []);
  const change = (k: "engine" | "fx", v: number) => { setVolume(k, v); setVol((x) => ({ ...x, [k]: v })); if (k === "fx") playSwitch(); };

  const row = `flex ${compact ? "" : "flex-wrap"} items-center justify-between gap-x-3 gap-y-1.5 py-2 border-t border-border first:border-t-0`;
  const seg = (on: boolean) => `min-h-[36px] [@media(pointer:coarse)]:min-h-[44px] px-2.5 border ${on ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`;
  const Toggle = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={seg(on)}>{on ? "On" : "Off"}</button>
  );

  return (
    <div role="dialog" aria-label="Settings" className={`${mono} ${className} ${full ? "w-full text-[0.62rem]" : "w-[min(19rem,calc(100vw-2rem))] border border-border bg-background/95 backdrop-blur p-3 text-[0.56rem]"} text-muted-foreground`}>
      {!compact && <p className="pb-2 text-primary">Settings</p>}
      <div className={row}>
        <span className="flex items-center gap-2 text-foreground">{m ? <VolumeX size={14} /> : <Volume2 size={14} className="text-primary" />}{L("Sound")}</span>
        <Toggle on={!m} label="Sound" set={(on) => { setMuted(!on); if (on) startAmbience(); }} />
      </div>
      {!m && (
        <div className={compact ? "pb-2 flex gap-3" : "pb-2 space-y-2"}>
          {([["engine", "Engine ambience"], ["fx", "Cockpit effects"]] as const).map(([k, l]) => (
            <label key={k} className="block flex-1">
              <span className="flex justify-between"><span>{compact ? (k === "engine" ? "ENG" : "FX") : l}</span><span className="text-foreground">{Math.round(vol[k] * 100)}%</span></span>
              <input type="range" min={0} max={1} step={0.05} value={vol[k]} onChange={(e) => change(k, parseFloat(e.target.value))} className="mt-1 w-full accent-primary" aria-label={`${l} volume`} />
            </label>
          ))}
        </div>
      )}
      <div className={row}>
        <span className="flex items-center gap-2 text-foreground">{t === "light" ? <Sun size={14} /> : t === "dark" ? <Moon size={14} /> : <Monitor size={14} />}{L("Theme")}</span>
        <div role="radiogroup" aria-label="Theme" className="flex">
          {(["system", "light", "dark"] as const).map((x) => <button key={x} role="radio" aria-checked={t === x} onClick={() => setTheme(x)} className={`${seg(t === x)} -ml-px`}>{compact ? (x === "system" ? <Monitor size={14} aria-label="Auto" /> : x === "light" ? <Sun size={14} aria-label="Day" /> : <Moon size={14} aria-label="Night" />) : x === "system" ? "Auto" : x === "light" ? "Day" : "Night"}</button>)}
        </div>
      </div>
      <div className={row}>
        <span className="flex items-center gap-2 text-foreground">{o === "auto" ? <RotateCw size={14} /> : <Smartphone size={14} className={o === "landscape" ? "rotate-90" : ""} />}{L("Orientation")}</span>
        <div role="radiogroup" aria-label="Orientation" className="flex">
          {(["auto", "portrait", "landscape"] as const).map((x) => <button key={x} role="radio" aria-checked={o === x} onClick={() => setOrient(x)} className={`${seg(o === x)} -ml-px`}>{compact ? (x === "auto" ? <RotateCw size={14} aria-label="Auto" /> : <Smartphone size={14} aria-label={x === "portrait" ? "Up" : "Side"} className={x === "landscape" ? "rotate-90" : ""} />) : x === "auto" ? "Auto" : x === "portrait" ? "Up" : "Side"}</button>)}
        </div>
      </div>
      {canFullscreen() && (
        <div className={row}>
          <span className="flex items-center gap-2 text-foreground">{fs ? <Minimize size={14} /> : <Maximize size={14} />}{L("Full screen")}</span>
          <Toggle on={fs} label="Full screen" set={setFullscreen} />
        </div>
      )}
    </div>
  );
};

const useEsc = (open: boolean, close: () => void) => (e: React.KeyboardEvent) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } };

/** Moves focus into the panel on open and back to the trigger on close. */
const useFocusReturn = (open: boolean, panel: React.RefObject<HTMLElement>, trigger: React.RefObject<HTMLElement>) => {
  const was = useRef(false);
  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => {
        const el = panel.current?.querySelector<HTMLElement>('[aria-checked="true"], button, input, [tabindex]:not([tabindex="-1"])');
        el?.focus();
      }, 50);
      was.current = true;
      return () => clearTimeout(t);
    }
    if (was.current) { was.current = false; trigger.current?.focus(); }
  }, [open, panel, trigger]);
  // While open, keys belong to Settings only: page shortcuts (arrows, Space, Enter, Backspace…) are blocked.
  useEffect(() => {
    if (!open) return;
    const el = panel.current;
    document.body.dataset.settingsOpen = "1";
    const stop = (e: KeyboardEvent) => { if (e.key !== "Escape") e.stopPropagation(); };
    el?.addEventListener("keydown", stop);
    const guard = (e: KeyboardEvent) => {
      const t = e.target as Node;
      if (e.key === "Escape" || e.key === "Tab") return;
      if (panel.current?.contains(t) || trigger.current?.contains(t)) return;
      e.preventDefault(); e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", guard, true);
    return () => { delete document.body.dataset.settingsOpen; el?.removeEventListener("keydown", stop); window.removeEventListener("keydown", guard, true); };
  }, [open, panel, trigger]);
};

/** Cockpit dashboard button (inPanel) or floating gear on every other screen. */
const SoundToggle = ({ inPanel = false }: { inPanel?: boolean }) => {
  const [open, setOpen] = useState(false);
  const ws = useWindscreenRect();
  useEffect(() => { const c = () => setOpen(false); window.addEventListener("close-settings", c); return () => window.removeEventListener("close-settings", c); }, []);
  const esc = useEsc(open, () => setOpen(false));
  const panelRef = useRef<HTMLDivElement>(null);
  const trigRef = useRef<HTMLButtonElement>(null);
  useFocusReturn(open && inPanel, panelRef, trigRef);
  useEffect(() => {
    if (!open || !inPanel) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [open, inPanel]);
  if (inPanel) return (
    <div className="relative flex flex-col items-center" onKeyDown={esc}>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div key="cockpit-settings" className="fixed z-[120] flex bg-background/90 backdrop-blur-md" style={ws.style}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              <motion.div initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1, duration: 0.4 }}
                className="w-full h-full overflow-hidden">
                <div ref={panelRef} role="dialog" aria-label="Settings" className="relative h-full" style={ws.pad}>
                  <button onClick={() => setOpen(false)} className={`${mono} absolute right-0 top-0 z-10 m-1 flex h-11 w-11 items-center justify-center text-foreground/60 hover:text-primary`} style={{ marginRight: ws.pad.padding.split(" ")[1] }} aria-label="Close settings">✕</button>
                  <FitBox><SettingsPanel full compact={ws.style.height < 240 || ws.style.width < 280} className="" /></FitBox>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
      <button ref={trigRef} onClick={() => { playSwitch(); setOpen((x) => !x); startAmbience(); }} aria-expanded={open} aria-label="Settings" className="group flex flex-col items-center gap-1.5">
        <span className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-border bg-card shadow-[inset_0_2px_4px_hsl(var(--background)),0_2px_0_hsl(var(--background))] ${open ? "ring-1 ring-primary" : ""}`}>
          <Settings className={`h-4 w-4 transition-transform ${open ? "text-primary" : "text-muted-foreground"}`} />
        </span>
        <span className={`${mono} text-[0.44rem] sm:text-[0.5rem] ${open ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}>Settings</span>
      </button>
    </div>
  );
  return <FloatingSettings open={open} setOpen={setOpen} esc={esc} />;
};

const FloatingSettings = ({ open, setOpen, esc }: { open: boolean; setOpen: (f: (x: boolean) => boolean) => void; esc: (e: React.KeyboardEvent) => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const trigRef = useRef<HTMLButtonElement>(null);
  useFocusReturn(open, panelRef, trigRef);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(() => false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(() => false); } };
    document.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerdown", down, true); window.removeEventListener("keydown", key, true); };
  }, [open, setOpen]);
  return (
    <div ref={ref} className="fixed bottom-4 left-4 z-50" onKeyDown={esc}>
      {open && <div ref={panelRef} role="dialog" aria-label="Settings" className="absolute bottom-full left-0 mb-2"><SettingsPanel className="" /></div>}
      <button ref={trigRef} onClick={() => setOpen((x) => !x)} aria-expanded={open} aria-label="Settings" title="Settings"
        className="flex h-8 w-8 [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11 items-center justify-center rounded-full border border-border bg-background/70 backdrop-blur text-muted-foreground hover:text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary">
        <Settings className={`h-3.5 w-3.5 transition-transform ${open ? "text-primary" : ""}`} />
      </button>
    </div>
  );
};

export default SoundToggle;
