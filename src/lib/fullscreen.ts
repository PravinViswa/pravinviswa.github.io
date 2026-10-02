/** Fullscreen: entered on the visitor's first tap (browsers need a gesture) unless they switched it off in Settings. */
const KEY = "pv-fullscreen";
type D = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
const d = () => document as D;

export const isFullscreen = () => !!(d().fullscreenElement || d().webkitFullscreenElement);
export const canFullscreen = () => {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  return !!(el.requestFullscreen || el.webkitRequestFullscreen);
};

const enter = () => {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (isFullscreen()) return;
  try {
    if (el.requestFullscreen) el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    else el.webkitRequestFullscreen?.();
  } catch { /* unsupported (e.g. iPhone Safari) */ }
};
const exit = () => {
  try { if (document.exitFullscreen) document.exitFullscreen().catch(() => {}); else d().webkitExitFullscreen?.(); } catch { /* ignore */ }
};

/** Call from a click handler. Remembers the choice for the next visit. */
export const setFullscreen = (on: boolean) => { localStorage.setItem(KEY, on ? "on" : "off"); on ? enter() : exit(); };
export const onFullscreen = (f: (on: boolean) => void) => {
  const h = () => f(isFullscreen());
  document.addEventListener("fullscreenchange", h); document.addEventListener("webkitfullscreenchange", h);
  return () => { document.removeEventListener("fullscreenchange", h); document.removeEventListener("webkitfullscreenchange", h); };
};

if (typeof window !== "undefined" && window.self === window.top) {
  const once = () => {
    if (localStorage.getItem(KEY) !== "off" && !matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches) enter();
    window.removeEventListener("pointerup", once);
    window.removeEventListener("keydown", once);
  };
  window.addEventListener("pointerup", once);
  window.addEventListener("keydown", once);
}
