import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

export const destinations = [
  { label: "Origin", href: "/#origin" },
  { label: "Constellation", href: "/#constellation" },
  { label: "Lab", href: "/#lab" },
  { label: "Transmissions", href: "/#transmissions" },
  { label: "Toolkit", href: "/#toolkit" },
  { label: "Notes", href: "/#notes" },
  { label: "Contact", href: "/#contact" },
];

const SpaceNav = () => {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (y < 80) setHidden(false);
      else if (y > last + 6) setHidden(true);
      else if (y < last - 6) setHidden(false);
      if (Math.abs(y - last) > 6) last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-transform duration-500 ${hidden && !open ? "-translate-y-full" : ""}`}>
      <div className="max-w-[1600px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex min-h-[44px] items-center font-mono text-xs tracking-[0.3em] text-foreground">
          PRAVIN<span className="text-primary">.</span>
        </Link>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-h-[44px] items-center gap-3 font-mono text-[0.68rem] tracking-[0.25em] uppercase text-foreground/80 hover:text-foreground"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${open ? "bg-primary" : "bg-foreground/60"}`} />
          {open ? "Close" : "Explore"}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Main"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="absolute right-5 sm:right-8 top-16 w-[min(20rem,calc(100vw-2.5rem))] border border-border bg-background/85 backdrop-blur-xl p-5"
          >
            <p className="font-mono text-[0.6rem] tracking-[0.25em] uppercase text-muted-foreground mb-4">Explore the system</p>
            <ul>
              {destinations.map((d, i) => (
                <li key={d.label}>
                  <a href={d.href} onClick={() => setOpen(false)} className="group flex items-baseline justify-between py-2.5 border-t border-border/60 text-foreground/85 hover:text-foreground">
                    <span className="text-xl tracking-tight">{d.label}</span>
                    <span className="font-mono text-[0.6rem] text-muted-foreground group-hover:text-primary">0{i + 1}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default SpaceNav;
