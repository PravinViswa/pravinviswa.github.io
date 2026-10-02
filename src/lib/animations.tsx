import { useEffect, useRef, useState } from "react";

export const mono = "font-mono text-[0.64rem] tracking-[0.22em] uppercase";
export const giant = "font-semibold uppercase tracking-[-0.05em] leading-[0.88]";
export const serif = "font-display italic normal-case font-normal tracking-normal";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*";

/** Characters resolve left-to-right from noise into the final text. */
export const useDecode = (text: string, run = true, duration = 900) => {
  const [out, setOut] = useState(run ? "" : text);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOut(text); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const n = Math.floor(p * text.length);
      setOut(text.slice(0, n) + text.slice(n).replace(/[^\s]/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]).slice(0, Math.max(0, text.length - n)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, run, duration]);
  return out;
};

export const Decode = ({ text, run = true, duration, className = "" }: { text: string; run?: boolean; duration?: number; className?: string }) => {
  const out = useDecode(text, run, duration);
  return <span className={className} aria-label={text}><span aria-hidden>{out || "\u00a0"}</span></span>;
};

/** Canvas waveform: layered sines with a touch of noise. `energy` 0..1. */
export const Waveform = ({ energy = 0.6, className = "", seed = 1 }: { energy?: number; className?: string; seed?: number }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const e = useRef(energy);
  e.current = energy;
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const col = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
    const fg = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim();
    let raf = 0, t = seed * 10;
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      t += reduce ? 0 : 0.035;
      [[col, 1, 1.4], [fg, 0.35, 1]].forEach(([stroke, alpha, lw], layer) => {
        ctx.strokeStyle = `hsl(${stroke} / ${alpha})`;
        ctx.lineWidth = lw as number;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const u = x / w;
          const env = Math.sin(u * Math.PI);
          const y = h / 2 + env * e.current * h * 0.38 * (
            Math.sin(u * 18 + t * (layer ? 1.3 : 2) + seed) * 0.55 +
            Math.sin(u * 47 - t * 3) * 0.25 +
            (Math.random() - 0.5) * 0.18
          );
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [seed]);
  return <canvas ref={ref} aria-hidden className={`block w-full ${className}`} />;
};

export const Spectrum = ({ bars = 24, className = "" }: { bars?: number; className?: string }) => (
  <div aria-hidden className={`flex items-end gap-[2px] h-6 ${className}`}>
    {Array.from({ length: bars }, (_, i) => (
      <span key={i} className="w-[3px] h-full bg-primary/70 origin-bottom" style={{ animation: `bar ${0.7 + ((i * 37) % 9) / 10}s ease-in-out ${(i * 53) % 700}ms infinite` }} />
    ))}
  </div>
);

export const Brackets = ({ className = "" }: { className?: string }) => (
  <>
    {["top-0 left-0 border-t border-l", "top-0 right-0 border-t border-r", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
      <span key={c} aria-hidden className={`absolute h-3 w-3 border-primary/80 ${c} ${className}`} />
    ))}
  </>
);
