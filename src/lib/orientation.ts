export type OrientPref = "auto" | "portrait" | "landscape";
const KEY = "pv-orientation";
const subs = new Set<(p: OrientPref) => void>();

export const getOrient = (): OrientPref => {
  try { return (localStorage.getItem(KEY) as OrientPref) || "auto"; } catch { return "auto"; }
};

let lastAngle = typeof screen !== "undefined" ? screen.orientation?.angle ?? 0 : 0;
/** Smoothly swing the whole app from its old angle to upright. */
const spin = (from: number) => {
  const el = document.body;
  if (!el?.animate) return;
  from = Math.max(-90, Math.min(90, ((from + 540) % 360) - 180)) || from;
  el.animate(
    [{ rotate: `${from}deg`, scale: "0.7", opacity: 0.6 }, { rotate: "0deg", scale: "1", opacity: 1 }],
    { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" },
  );
};

const apply = () => {
  if (typeof window === "undefined") return;
  const pref = getOrient();
  const isPortrait = window.innerHeight >= window.innerWidth;
  const root = document.documentElement;
  root.dataset.orientation = isPortrait ? "portrait" : "landscape";
  const rotate = (pref === "portrait" && !isPortrait) || (pref === "landscape" && isPortrait);
  const was = root.classList.contains("orient-rotate");
  root.classList.toggle("orient-rotate", rotate);
  const ang = screen.orientation?.angle ?? 0;
  let delta = ((ang - lastAngle + 540) % 360) - 180;
  if (was !== rotate) delta += rotate ? 90 : -90;
  lastAngle = ang;
  if (delta && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) spin(-delta);
  if (was !== rotate) requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
};

export const setOrient = (p: OrientPref) => {
  try { localStorage.setItem(KEY, p); } catch { /* ignore */ }
  const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void>; unlock?: () => void };
  if (p === "auto") so?.unlock?.();
  else so?.lock?.(p).catch(() => {});
  apply();
  subs.forEach((f) => f(p));
};

export const onOrient = (f: (p: OrientPref) => void) => { subs.add(f); return () => { subs.delete(f); }; };

if (typeof window !== "undefined") {
  apply();
  window.addEventListener("orientationchange", () => setTimeout(apply, 50));
  screen.orientation?.addEventListener?.("change", apply);
  let t: number | undefined;
  window.addEventListener("resize", () => { clearTimeout(t); t = window.setTimeout(apply, 100); });
}

/** True when the app is being drawn turned 90° inside the screen. */
export const isRotated = () => typeof document !== "undefined" && document.documentElement.classList.contains("orient-rotate");
/** Size of the app's own drawing area (swapped while rotated). */
export const viewSize = () => isRotated()
  ? { w: window.innerHeight, h: window.innerWidth }
  : { w: window.innerWidth, h: window.innerHeight };
/** Convert a screen point (clientX/Y) to the app's own coordinates. */
export const toLocal = (x: number, y: number) => isRotated() ? { x: y, y: window.innerWidth - x } : { x, y };
/** Element rect in the app's own coordinates. */
export const localRect = (el: Element) => {
  const b = el.getBoundingClientRect();
  if (!isRotated()) return { left: b.left, top: b.top, width: b.width, height: b.height };
  return { left: b.top, top: window.innerWidth - b.left - b.width, width: b.height, height: b.width };
};

/* Keep each scrolled area at the same relative spot when the screen turns. */
if (typeof window !== "undefined") {
  const ratios = new Map<Element, number>();
  const ratio = (el: Element) => { const m = el.scrollHeight - el.clientHeight; return m > 0 ? el.scrollTop / m : 0; };
  let turning = false;
  document.addEventListener("scroll", (e) => {
    if (turning) return;
    const el = (e.target === document ? document.scrollingElement : e.target) as Element | null;
    if (el) ratios.set(el, ratio(el));
  }, { capture: true, passive: true });
  const restore = () => {
    turning = true;
    let n = 0;
    const tick = () => {
      ratios.forEach((r, el) => {
        if (!el.isConnected) { ratios.delete(el); return; }
        const m = el.scrollHeight - el.clientHeight;
        if (m > 0) el.scrollTop = r * m;
      });
      if (++n < 12) requestAnimationFrame(tick); else turning = false;
    };
    requestAnimationFrame(tick);
  };
  window.addEventListener("orientationchange", restore);
  screen.orientation?.addEventListener?.("change", restore);
  onOrient(restore);
}
