import { motion, useReducedMotion } from "framer-motion";

// Architecture as numbered steps; vertical by default, horizontal on request.
// Connectors carry a moving pulse that speeds up on parent hover.
const SystemGraph = ({ rows, size = "md", horizontal = false }: { rows: string[][]; size?: "sm" | "md"; horizontal?: boolean }) => {
  const reduce = useReducedMotion();
  const node = size === "sm" ? "px-2.5 py-1.5 text-[0.6rem]" : "px-4 py-2.5 text-[0.7rem]";
  return (
    <div
      data-cursor="Explore"
      className={`flex ${horizontal ? "flex-row items-center" : "flex-col items-center"} font-mono uppercase tracking-[0.16em]`}
      role="img"
      aria-label={`Architecture: ${rows.map((r) => r.join(" and ")).join(", then ")}`}
    >
      {rows.map((r, i) => (
        <motion.div
          key={i}
          className={`flex ${horizontal ? "flex-row" : "flex-col"} items-center`}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.12 }}
        >
          <div className={`flex ${horizontal ? "flex-col gap-2" : "gap-4"} justify-center`}>
            {r.map((n) => (
              <span key={n} className={`${node} relative border border-border bg-background text-foreground/80 whitespace-nowrap transition-colors duration-300 group-hover:border-primary/60 group-hover:text-foreground`}>
                <span className="absolute -top-2 -left-2 text-[0.5rem] text-primary">{String(i + 1).padStart(2, "0")}</span>
                {n}
              </span>
            ))}
          </div>
          {i < rows.length - 1 && (
            <span className={`relative bg-border overflow-hidden ${horizontal ? "w-8 h-px" : "h-7 w-px"}`} aria-hidden>
              {!reduce && (
                <span
                  className={`absolute bg-primary ${horizontal ? "inset-y-0 w-2 animate-[flowX_1.6s_linear_infinite]" : "inset-x-0 h-2 animate-[flow_1.6s_linear_infinite]"} group-hover:[animation-duration:0.7s]`}
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              )}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default SystemGraph;
