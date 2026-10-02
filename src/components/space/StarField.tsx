import { useEffect, useRef } from "react";

/** Lightweight procedural star field on one fixed canvas.
 * Three depth layers drift slowly, parallax with scroll and pointer,
 * and fade out as the visitor reaches the final section. */
const Starfield = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const count = mobile ? 90 : 220;
    let w = 0, h = 0, raf = 0;
    let mx = 0, my = 0, tx = 0, ty = 0;

    type S = { x: number; y: number; z: number; r: number; tw: number; red: boolean };
    let stars: S[] = [];
    const seed = () => {
      stars = Array.from({ length: count }, () => {
        const z = Math.random() < 0.6 ? 0.25 : Math.random() < 0.75 ? 0.55 : 1;
        return { x: Math.random() * w, y: Math.random() * h * 3, z, r: (Math.random() * 0.8 + 0.3) * (0.6 + z), tw: Math.random() * Math.PI * 2, red: Math.random() < 0.03 };
      });
    };
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      c.style.width = w + "px"; c.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    const move = (e: PointerEvent) => { tx = (e.clientX / w - 0.5) * 2; ty = (e.clientY / h - 0.5) * 2; };

    const fg = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim();
    const pr = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();

    let t = 0;
    const draw = () => {
      t += 1;
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      const sy = window.scrollY;
      const doc = document.documentElement.scrollHeight - h;
      const progress = doc > 0 ? sy / doc : 0;
      const fade = progress > 0.85 ? Math.max(0.15, 1 - (progress - 0.85) / 0.15) : 1;
      ctx.clearRect(0, 0, w, h);
      const span = h * 3;
      for (const s of stars) {
        const drift = reduce ? 0 : t * 0.02 * s.z;
        let y = (s.y - sy * 0.25 * s.z - drift) % span;
        if (y < 0) y += span;
        if (y > h + 4) continue;
        const x = s.x + mx * 12 * s.z;
        const yy = y + my * 12 * s.z;
        const a = (0.35 + 0.45 * s.z) * (reduce ? 1 : 0.75 + 0.25 * Math.sin(t * 0.02 + s.tw)) * fade;
        ctx.fillStyle = `hsl(${s.red ? pr : fg} / ${a})`;
        ctx.beginPath();
        ctx.arc(x, yy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!mobile) window.addEventListener("pointermove", move);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div aria-hidden className="fixed inset-0 -z-0 pointer-events-none">
      <div className="absolute inset-0 nebula" />
      <canvas ref={ref} className="absolute inset-0 animate-[starsIn_2.4s_ease-out_both]" />
    </div>
  );
};

export default Starfield;
