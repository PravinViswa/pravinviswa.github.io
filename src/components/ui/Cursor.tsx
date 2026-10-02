import { useEffect, useState } from "react";
import { toLocal } from "@/lib/orientation";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

// Desktop-only cursor: small dot that expands into a label over elements with
// data-cursor (or "Open" over plain links).
const Cursor = () => {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      const p = toLocal(e.clientX, e.clientY);
      x.set(p.x);
      y.set(p.y);
      const el = (e.target as HTMLElement)?.closest?.("[data-cursor], a") as HTMLElement | null;
      setLabel(el ? el.dataset.cursor ?? "Open" : null);
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [reduce, x, y]);

  if (!enabled) return null;
  return (
    <motion.div className="fixed top-0 left-0 z-[9999] pointer-events-none" style={{ x: sx, y: sy }} aria-hidden>
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-mono uppercase tracking-[0.14em] text-[0.6rem] whitespace-nowrap overflow-hidden"
        animate={label ? { width: label.length * 7 + 26, height: 26 } : { width: 8, height: 8 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {label && <span>{label}</span>}
      </motion.div>
    </motion.div>
  );
};

export default Cursor;
