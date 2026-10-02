import { useLayoutEffect, useRef, useState } from "react";

/** Shrinks its content (never scrolls) so it always fits the box it sits in. */
const FitBox = ({ children }: { children: React.ReactNode }) => {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    const measure = () => {
      if (!box.current || !inner.current) return;
      const h = inner.current.offsetHeight, H = box.current.clientHeight;
      setS(h > H && h > 0 ? H / h : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="relative h-full w-full overflow-hidden flex items-center justify-center">
      <div ref={inner} className="w-full shrink-0" style={{ transform: `scale(${s})`, transformOrigin: "center" }}>{children}</div>
    </div>
  );
};

export default FitBox;
