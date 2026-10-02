import { isRotated } from "@/lib/orientation";

/** Device tilt, -1..1 on each axis, in the app's own left/right & up/down. */
export const tilt = { x: 0, y: 0, active: false };

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
let base: { b: number; g: number } | null = null;

const onTilt = (e: DeviceOrientationEvent) => {
  if (e.beta == null || e.gamma == null) return;
  if (!base) base = { b: e.beta, g: e.gamma }; // the way the visitor first holds it = neutral
  let dx = (e.gamma - base.g) / 40, dy = (e.beta - base.b) / 40;
  const ang = (screen.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0) % 360;
  if (ang === 90) [dx, dy] = [dy, -dx];
  else if (ang === 270 || ang === -90) [dx, dy] = [-dy, dx];
  else if (ang === 180) [dx, dy] = [-dx, -dy];
  if (isRotated()) [dx, dy] = [dy, -dx];
  // ignore small hand wobble, then aim for the raw value; the loop below eases toward it
  const dz = (v: number) => (Math.abs(v) < 0.08 ? 0 : v - Math.sign(v) * 0.08);
  target.x = clamp(dz(dx)); target.y = clamp(dz(dy)); tilt.active = true;
  if (!raf) raf = requestAnimationFrame(loop);
};

const target = { x: 0, y: 0 };
let raf = 0;
const loop = () => {
  tilt.x += (target.x - tilt.x) * 0.05;
  tilt.y += (target.y - tilt.y) * 0.05;
  const r = document.documentElement.style;
  r.setProperty("--tilt-x", tilt.x.toFixed(3));
  r.setProperty("--tilt-y", tilt.y.toFixed(3));
  raf = Math.abs(target.x - tilt.x) + Math.abs(target.y - tilt.y) > 0.001 ? requestAnimationFrame(loop) : 0;
};

const start = () => window.addEventListener("deviceorientation", onTilt);

if (typeof window !== "undefined" && "DeviceOrientationEvent" in window
  && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
  if (typeof DOE.requestPermission === "function") {
    // iPhone/iPad: needs a tap before tilt can be read
    const ask = () => { DOE.requestPermission!().then((s) => s === "granted" && start()).catch(() => {}); };
    window.addEventListener("touchend", ask, { once: true });
  } else start();
  window.addEventListener("orientationchange", () => { base = null; });
}
