import { useEffect, useState } from "react";
import { viewSize } from "@/lib/orientation";

/** Screen rect of the windscreen glass (matches Shell's slice-scaled SVG canopy). */
export const useWindscreenRect = () => {
  const calc = () => {
    const { w: W, h: H } = viewSize();
    const land = W > H;
    const [w, h] = land ? [1600, 900] : [900, 1600];
    const win: [number, number][] = land
      ? [[390, 110], [1210, 110], [1380, 300], [1290, 590], [310, 590], [220, 300]]
      : [[230, 250], [670, 250], [770, 520], [720, 1010], [180, 1010], [130, 520]];
    const xs = win.map((p) => p[0]), ys = win.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.max(W / w, H / h), ox = (W - w * k) / 2, oy = (H - h * k) / 2;
    const clip = `polygon(${win.map(([x, y]) => `${((x - x0) / (x1 - x0)) * 100}% ${((y - y0) / (y1 - y0)) * 100}%`).join(", ")})`;
    // Inset padding keeps text inside the slanted edges.
    const padX = (land ? 190 : 110) * k, padY = 30 * k;
    return { style: { left: ox + x0 * k, top: oy + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k, clipPath: clip }, pad: { padding: `${padY}px ${padX}px` } };
  };
  const [r, setR] = useState(calc);
  useEffect(() => { const f = () => setR(calc()); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return r;
};
