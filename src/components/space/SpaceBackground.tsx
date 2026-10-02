import { viewSize, toLocal } from "@/lib/orientation";
import { tilt } from "@/lib/tilt";
import { useEffect, useRef } from "react";

/** Shared warp controller: set `warp.target` 0..1 and the canvas eases toward it. */
export const warp = { target: 0, value: 0, rate: 0.06 };

/** One full-screen canvas: 3D-projected stars in depth layers. At rest they drift
 * gently and lean with the pointer; with warp they stretch into light streaks. */
const SpaceCanvas = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const N = mobile ? 260 : 650;
    const root = getComputedStyle(document.documentElement);
    const fg = root.getPropertyValue("--foreground").trim();
    const pr = root.getPropertyValue("--primary").trim();
    let w = 0, h = 0, raf = 0, last = performance.now();
    let mx = 0, my = 0, tx = 0, ty = 0;
    type S = { x: number; y: number; z: number; pz: number; tint: boolean };
    const rnd = (): S => { const z = Math.random() * 0.95 + 0.05; return { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z, pz: z, tint: Math.random() < 0.025 }; };
    const stars: S[] = Array.from({ length: N }, rnd);

    const resize = () => {
      ({ w, h } = viewSize());
      c.width = w * dpr; c.height = h * dpr;
      c.style.width = w + "px"; c.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (e: PointerEvent) => { const p = toLocal(e.clientX, e.clientY); tx = (p.x / w - 0.5); ty = (p.y / h - 0.5); };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3); last = now;
      warp.value += (warp.target - warp.value) * (1 - Math.exp(-warp.rate * dt));
      if (tilt.active) { tx = tilt.x * 0.6; ty = tilt.y * 0.6; }
      mx += (tx - mx) * 0.04 * dt; my += (ty - my) * 0.04 * dt;
      const v = reduce ? Math.min(warp.value, 0.15) : warp.value;
      const speed = (reduce ? 0 : 0.00035) + v * 0.035;
      const f = Math.max(w, h) * 0.55;
      const lean = 1 - Math.min(1, v * 2);
      const cx = w / 2 - mx * 40 * lean, cy = h * (0.5 - 0.12 * Math.min(1, v * 1.5)) - my * 40 * lean;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      if (v > 0.04) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
        g.addColorStop(0, `hsl(${fg} / ${0.18 * v})`);
        g.addColorStop(0.15, `hsl(${pr} / ${0.1 * v})`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed * dt;
        if (s.z <= 0.02) { Object.assign(s, rnd(), { z: 1, pz: 1 }); continue; }
        const sx = cx + (s.x / s.z) * f * 0.5, sy = cy + (s.y / s.z) * f * 0.5;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
        const a = Math.min(1, (1 - s.z) * 1.3);
        const col = `hsl(${s.tint ? pr : fg} / ${a})`;
        if (v > 0.04) {
          const px = cx + (s.x / s.pz) * f * 0.5, py = cy + (s.y / s.pz) * f * 0.5;
          const k = 1 + v * 16;
          const ex = sx + (px - sx) * k, ey = sy + (py - sy) * k;
          const grad = ctx.createLinearGradient(sx, sy, ex, ey);
          grad.addColorStop(0, col);
          grad.addColorStop(1, `hsl(${s.tint ? pr : fg} / 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = (1 - s.z) * (1.2 + v * 1.8);
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        } else {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(sx, sy, (1 - s.z) * 1.4 + 0.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    resize();
    window.addEventListener("resize", resize);
    if (!mobile) window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); };
  }, []);

  return (
    <div aria-hidden className="fixed inset-0 pointer-events-none">
      <div className="absolute inset-0 nebula" />
      <canvas ref={ref} className="absolute inset-0" />
    </div>
  );
};

export default SpaceCanvas;
