import { useEffect, useMemo, useRef, useState } from "react";
import { tilt } from "@/lib/tilt";
import { motion, useReducedMotion } from "framer-motion";
import { viewSize, toLocal, localRect } from "@/lib/orientation";

const NOISE = "▓▒░<>/\\=+#*ΔΣΞ01";
const r = (a: number, b: number) => a + Math.random() * (b - a);

/** Decodes a line: characters arrive displaced + blurred, scramble, then resolve in random order. */
export const Decode = ({ text, delay = 0, duration = 0.9, className = "" }: { text: string; delay?: number; duration?: number; className?: string }) => {
  const reduce = useReducedMotion();
  const chars = useMemo(() => [...text], [text]);
  const order = useMemo(() => chars.map((_, i) => i).sort(() => Math.random() - 0.5), [chars]);
  const [resolved, setResolved] = useState(reduce ? chars.length : -1);
  const [, force] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let n = 0, id: number;
    const start = window.setTimeout(() => {
      setResolved(0);
      const stepMs = (duration * 1000) / chars.length;
      id = window.setInterval(() => {
        n++; setResolved(n); force((x) => x + 1);
        if (n >= chars.length) clearInterval(id);
      }, stepMs);
    }, delay * 1000);
    return () => { clearTimeout(start); clearInterval(id); };
  }, [reduce, delay, duration, chars.length]);

  const done = new Set(order.slice(0, Math.max(0, resolved)));
  return (
    <span aria-label={text} className={className}>
      {chars.map((c, i) => {
        const ok = reduce || done.has(i) || c === " " || c === "\n";
        if (c === "\n") return <br key={i} />;
        return (
          <motion.span key={i} aria-hidden className="inline-block whitespace-pre"
            initial={reduce ? false : { opacity: 0, x: r(-14, 14), y: r(-8, 8), filter: "blur(6px)" }}
            animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
            transition={{ delay: delay + (i / chars.length) * duration * 0.6, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            style={ok ? undefined : { color: "hsl(var(--primary))" }}>
            {ok ? c : resolved < 0 ? c : NOISE[Math.floor(Math.random() * NOISE.length)]}
          </motion.span>
        );
      })}
    </span>
  );
};

/** Small monospace label revealed by a horizontal scan mask. */
export const ScanLabel = ({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <span className={`relative inline-block ${className}`}>
      <motion.span className="inline-block"
        initial={reduce ? false : { clipPath: "inset(0 100% 0 0)", letterSpacing: "0.6em", opacity: 0.4 }}
        animate={{ clipPath: "inset(0 0% 0 0)", letterSpacing: "0.3em", opacity: 1 }}
        transition={{ delay, duration: 0.9, ease: [0.6, 0, 0.2, 1] }}>{text}</motion.span>
    </span>
  );
};

/** Title assembled from scattered signal fragments; locks, pulses once, then rests. */
export const SignalTitle = ({ delay = 0, className = "" }: { delay?: number; className?: string }) => {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLSpanElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const [formed, setFormed] = useState(!!reduce);

  useEffect(() => {
    if (reduce) return;
    const host = wrap.current!, canvas = cvs.current!;
    const ctx = canvas.getContext("2d")!;
    type P = { x: number; y: number; sx: number; sy: number; tx: number; ty: number; vx: number; vy: number; bx: number; by: number; dur: number; arrived: boolean; s: number; d: number; tw: number };
    let parts: P[] = [], raf = 0, t0 = 0, W = 0, H = 0, color = "#000";
    const mouse = { x: -9999, y: -9999, r: 50 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const build = () => {
      const rect = localRect(host);
      const ox = rect.left, oy = rect.top;
      const vs = viewSize(); W = Math.ceil(vs.w); H = Math.ceil(vs.h);
      canvas.style.left = `${-ox}px`; canvas.style.top = `${-oy}px`;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      const cs = getComputedStyle(host);
      color = cs.color;
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const o = off.getContext("2d")!;
      o.fillStyle = "#000"; o.textBaseline = "alphabetic";
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      host.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
        const b = localRect(el);
        const m = o.measureText(el.textContent || "");
        o.fillText(el.textContent || "", b.left, b.top + (b.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      });
      const data = o.getImageData(0, 0, W, H).data;
      const gap = Math.max(3, Math.round(parseFloat(cs.fontSize) / 28));
      const old = parts;
      parts = [];
      for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          const prev = old[parts.length];
          const a = r(0, Math.PI * 2), rr = r(20, 70), sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
          parts.push(prev ? { ...prev, tx: x, ty: y } : {
            x: sx, y: sy, sx, sy, tx: x, ty: y, vx: 0, vy: 0, arrived: false,
            // bend of the glide path + slow, staggered timing
            bx: 0, by: 0, dur: r(1.2, 1.8),
            s: r(0.8, 1.9) * (gap / 3), d: r(0, 0.8), tw: r(0, Math.PI * 2),
          });
        }
      }
    };

    const ease = (k: number) => 1 - Math.pow(1 - k, 3);

    const lastTilt = { x: tilt.x, y: tilt.y };
    let energy = 0;
    const frame = (now: number) => {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000 - dl;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      color = getComputedStyle(host).color;
      ctx.fillStyle = color; ctx.strokeStyle = color;
      let settled = true;
      // device tilt: stars only shimmer within their own letter (max ~1.5px), text stays readable
      const rdx = tilt.active ? tilt.x - lastTilt.x : 0, rdy = tilt.active ? tilt.y - lastTilt.y : 0;
      lastTilt.x += rdx * 0.15; lastTilt.y += rdy * 0.15;
      energy += (Math.min(1, Math.hypot(rdx, rdy) * 25) - energy) * 0.04;
      const amp = energy * 1.5;
      for (const p of parts) {
        if (t < p.d) { settled = false; continue; }
        if (!p.arrived) {
          // smooth glide along a gentle curve from the sky to its place
          const k = Math.min(1, (t - p.d) / p.dur), e = ease(k), inv = 1 - e;
          const nx = inv * inv * p.sx + 2 * inv * e * ((p.sx + p.tx) / 2 + p.bx) + e * e * p.tx;
          const ny = inv * inv * p.sy + 2 * inv * e * ((p.sy + p.ty) / 2 + p.by) + e * e * p.ty;
                    p.x = nx; p.y = ny;
          if (k >= 1) p.arrived = true; else settled = false;
                    ctx.globalAlpha = e * 0.9;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        const dx = p.x - mouse.x, dy = p.y - mouse.y, dist2 = dx * dx + dy * dy, R2 = mouse.r * mouse.r;
        if (dist2 < R2) { const f = (R2 - dist2) / R2 * 1.4; const dd = Math.sqrt(dist2) || 1; p.vx += (dx / dd) * f; p.vy += (dy / dd) * f; }
        p.vx += (p.tx - p.x) * 0.03; p.vy += (p.ty - p.y) * 0.03;
        p.vx *= 0.85; p.vy *= 0.85;
        p.x += p.vx; p.y += p.vy;
        const a = p.tw * 7.3 + now / 700;
        const jx = Math.cos(a) * amp, jy = Math.sin(a * 1.3) * amp;
        ctx.globalAlpha = 0.85 + 0.15 * Math.sin(now / 1400 + p.tw);
        ctx.beginPath(); ctx.arc(p.x + jx, p.y + jy, p.s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (settled && t > 0) setFormed(true);
      raf = requestAnimationFrame(frame);
    };

    let dl = delay;
    // replay the star formation whenever the day/night theme flips
    const replay = () => {
      t0 = 0; dl = 0.4;
      for (const p of parts) {
        const a = r(0, Math.PI * 2), rr = r(20, 70);
        p.sx = p.tx + Math.cos(a) * rr; p.sy = p.ty + Math.sin(a) * rr;
        p.x = p.sx; p.y = p.sy; p.vx = p.vy = 0; p.arrived = false; p.d = r(0, 0.8);
      }
    };
    let wasDark = document.documentElement.classList.contains("earth-dark");
    const mo = new MutationObserver(() => {
      const d = document.documentElement.classList.contains("earth-dark");
      if (d !== wasDark) { wasDark = d; replay(); }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    let clearT = 0;
    const at = (cx: number, cy: number, rad: number) => { const b = localRect(canvas), p = toLocal(cx, cy); mouse.x = p.x - b.left; mouse.y = p.y - b.top; mouse.r = rad; };
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") at(e.clientX, e.clientY, 50); };
    const leave = () => { mouse.x = mouse.y = -9999; };
    // touch: a tap or drag scatters stars with a larger, finger-sized radius, then releases
    const touch = (e: TouchEvent) => { const tt = e.touches[0]; if (!tt) return; clearTimeout(clearT); at(tt.clientX, tt.clientY, 45); };
    const touchEnd = () => { clearTimeout(clearT); clearT = window.setTimeout(leave, 350); };
    document.fonts?.ready.then(() => { build(); raf = requestAnimationFrame(frame); });
    const ro = new ResizeObserver(() => build());
    ro.observe(host);
    const onResize = () => build();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", touchEnd);
    window.addEventListener("touchcancel", touchEnd);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); clearTimeout(clearT);
      window.removeEventListener("pointermove", move); window.removeEventListener("resize", onResize); document.removeEventListener("pointerleave", leave);
      window.removeEventListener("touchstart", touch); window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", touchEnd); window.removeEventListener("touchcancel", touchEnd);
    };
  }, [reduce, delay]);

  return (
    <span ref={wrap} aria-label="Universe of PV" className={`relative block ${className}`}>
      {/* real text defines layout; hidden while stars draw it */}
      <span aria-hidden className={reduce ? "" : "invisible"}>
        <span data-line className="block whitespace-nowrap tracking-[-0.02em]">UNIVERSE</span>
        <span data-line className="block whitespace-nowrap tracking-[-0.02em]">OF PV</span>
      </span>
      {!reduce && <canvas ref={cvs} aria-hidden className="pointer-events-none absolute" data-formed={formed} />}
    </span>
  );
};
