import { motion, useReducedMotion } from "framer-motion";
import { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export const Reveal = ({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/** Masked line-by-line typography reveal. The observer sits on the wrapper
 * because clipped children never report as intersecting. */
export const MaskLines = ({ lines, className = "", lineClassName = "", delay = 0, animateNow = false }: { lines: ReactNode[]; className?: string; lineClassName?: string; delay?: number; animateNow?: boolean }) => {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={`block ${className}`}
      initial={reduce ? false : "hidden"}
      {...(animateNow ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "-40px" } })}
    >
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`block ${lineClassName}`}
            variants={{ hidden: { y: "110%" }, show: { y: 0 } }}
            transition={{ duration: 0.9, delay: delay + i * 0.09, ease }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export const Label = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`font-mono text-[0.68rem] tracking-[0.18em] uppercase text-muted-foreground ${className}`}>{children}</span>
);

export const SectionTag = ({ index, label }: { index: string; label: string }) => (
  <div className="flex items-center gap-4 mb-14 sm:mb-20">
    <span className="font-mono text-xs text-primary">{index}</span>
    <span className="h-px w-16 bg-border" />
    <Label className="text-foreground/80">{label}</Label>
  </div>
);

export const StatusDot = ({ className = "" }: { className?: string }) => (
  <span className={`inline-block w-1.5 h-1.5 rounded-full bg-signal pulse-dot ${className}`} aria-hidden />
);

export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="font-mono text-[0.66rem] uppercase tracking-[0.12em] px-2 py-1 border border-border text-muted-foreground">{children}</span>
);
