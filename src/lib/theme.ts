export type ThemePref = "system" | "light" | "dark";
const KEY = "pv-theme";
const subs = new Set<(t: ThemePref) => void>();
const mq = () => window.matchMedia("(prefers-color-scheme: dark)");
export const getTheme = (): ThemePref => (localStorage.getItem(KEY) as ThemePref) || "system";
let autoDark: boolean | null = null; // Auto-mode cycle override (not saved)
export const applyTheme = () => {
  const t = getTheme();
  const dark = t === "dark" || (t === "system" && (autoDark ?? mq().matches));
  document.documentElement.classList.toggle("earth-dark", dark);
};
export const setTheme = (t: ThemePref) => { autoDark = null; localStorage.setItem(KEY, t); applyTheme(); subs.forEach((f) => f(t)); };
/** Auto-mode day/night flip that keeps the "Auto" preference. */
export const flipAuto = () => {
  if (getTheme() !== "system") return;
  autoDark = !document.documentElement.classList.contains("earth-dark");
  applyTheme();
};
export const onTheme = (f: (t: ThemePref) => void) => { subs.add(f); return () => { subs.delete(f); }; };
if (typeof window !== "undefined") { localStorage.setItem(KEY, "system"); applyTheme(); mq().addEventListener("change", applyTheme); }
