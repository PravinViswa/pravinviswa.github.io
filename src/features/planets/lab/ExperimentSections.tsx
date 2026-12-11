import { useRef, useState, MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { achievements, featured, links, notes, personal, principles, toolbox } from "@/data/site";
import type { Project } from "@/data/site";
import { Label, MaskLines, Reveal, SectionTag } from "@/features/planets/lab/experimentPrimitives";
import SystemGraph from "@/features/planets/lab/ExperimentGraph";

const wrap = "max-w-[1600px] mx-auto px-5 sm:px-8";
const giant = "font-semibold uppercase tracking-[-0.05em] leading-[0.9]";
const serif = "font-display italic normal-case font-normal tracking-normal text-primary";

export const About = () => (
  <section id="about" className="py-32 sm:py-44 border-t border-border scroll-mt-16">
    <div className={wrap}>
      <SectionTag index="01" label="A little about me" />
      <div className="grid md:grid-cols-12 gap-10">
        <h2 className={`md:col-span-6 ${giant} text-[clamp(2.8rem,7vw,7rem)]`}>
          <MaskLines lines={["Who's", "building", <span key="t" className={serif}>this?</span>]} />
        </h2>
        <Reveal className="md:col-span-5 md:col-start-8 self-end space-y-6 text-lg sm:text-xl font-light leading-snug text-foreground/80">
          <p>I'm Pravin Viswanathan, a Software Development Engineer focused on building full-stack applications, backend systems and product platforms.</p>
          <p className="text-foreground/60">My work spans frontend engineering, backend architecture, databases, cloud infrastructure, automation and AI-assisted development.</p>
          <p className="text-foreground/60">I enjoy turning complex product requirements into systems that are understandable, maintainable and practical.</p>
        </Reveal>
      </div>
    </div>
  </section>
);

// Full-screen wipe from the clicked preview into the case study.
const useWipe = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [w, setW] = useState<{ r: DOMRect; name: string } | null>(null);
  const go = (e: MouseEvent<HTMLElement>, p: Project) => {
    e.preventDefault();
    if (reduce) return navigate(`/lab/${p.slug}`);
    setW({ r: e.currentTarget.getBoundingClientRect(), name: p.name });
    setTimeout(() => { navigate(`/lab/${p.slug}`); window.scrollTo(0, 0); }, 650);
  };
  const overlay = w && createPortal(
    <motion.div
      className="fixed z-[55] bg-card flex items-end p-8 overflow-hidden"
      initial={{ top: w.r.top, left: w.r.left, width: w.r.width, height: w.r.height }}
      animate={{ top: 0, left: 0, width: "100vw", height: "100vh" }}
      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
    >
      <span className={`${giant} text-[clamp(3.4rem,13vw,12rem)] opacity-20`}>{w.name}</span>
    </motion.div>,
    document.body,
  );
  return { go, overlay };
};

const WorkPiece = ({ p, i, go }: { p: Project; i: number; go: (e: MouseEvent<HTMLElement>, p: Project) => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [50, -50]);
  const num = String(i + 1).padStart(2, "0");
  const meta = (
    <div className="flex items-center gap-4">
      <span className="font-mono text-xs text-primary">{num}</span>
      <span className="h-px w-10 bg-border" />
      <Label>{p.category}</Label>
    </div>
  );
  const title = (cls = "") => (
    <h3 className={`${giant} text-[clamp(3.2rem,10vw,9.5rem)] transition-transform duration-700 group-hover:translate-x-4 ${cls}`}>
      <MaskLines lines={[p.name]} />
    </h3>
  );
  const hoverMeta = (
    <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 max-w-xl opacity-60 group-hover:opacity-100 transition-opacity duration-500">
      {p.concepts.map((c) => <li key={c} className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted-foreground">{c}</li>)}
    </ul>
  );
  const diagram = (horizontal = false) => (
    <motion.div style={{ y }} className="relative min-w-0 max-w-full border border-border grid-bg p-8 overflow-x-auto transition-colors duration-500 group-hover:border-primary/50">
      <span className="absolute top-3 left-4 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground">Fig. {num} — Architecture</span>
      <div className="pt-6 flex justify-center min-w-max"><SystemGraph rows={p.arch} size="sm" horizontal={horizontal} /></div>
    </motion.div>
  );

  const layouts = [
    // 01 — text left, tall vertical diagram right
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-7">{meta}{title("mt-6")}<p className="mt-6 text-xl font-light text-foreground/75 max-w-lg">{p.line}</p>{hoverMeta}</div>
      <div className="lg:col-span-4 lg:col-start-9">{diagram()}</div>
    </div>,
    // 02 — oversized outlined title, offset right, serif line
    <div className="lg:pl-[20%]">
      {meta}
      <h3 className={`${giant} mt-6 text-[clamp(5rem,20vw,18rem)] text-outline group-hover:text-primary transition-all duration-700 group-hover:-translate-x-4`}>{p.name}</h3>
      <p className="mt-4 font-display italic text-3xl text-foreground/75 max-w-lg">{p.line}</p>
      {hoverMeta}
    </div>,
    // 03 — horizontal flow across the width
    <div>
      <div className="flex flex-wrap justify-between items-end gap-6">{title()}<div className="text-right">{meta}<p className="mt-4 text-lg font-light text-foreground/75 max-w-sm ml-auto">{p.line}</p></div></div>
      <div className="mt-10">{diagram(true)}</div>
      {hoverMeta}
    </div>,
    // 04 — diagram left, text right, compact
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
      <div className="lg:col-span-5 order-2 lg:order-1">{diagram(true)}</div>
      <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2 lg:text-right">
        <div className="lg:flex lg:justify-end">{meta}</div>
        {title("mt-6")}
        <p className="mt-6 text-xl font-light text-foreground/75 max-w-lg lg:ml-auto">{p.line}</p>
      </div>
    </div>,
  ];

  return (
    <article ref={ref} className="border-t border-border py-20 sm:py-28">
      <a href={`/lab/${p.slug}`} onClick={(e) => go(e, p)} data-cursor="View" className="group block">
        {layouts[i % layouts.length]}
        <span className="mt-10 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground group-hover:text-primary transition-colors">
          Case study <ArrowUpRight size={14} className="group-hover:rotate-45 transition-transform" />
        </span>
      </a>
      {(p.live || p.repo) && (
        <div className="mt-4 flex flex-wrap gap-3">
          {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: Open hosted project (opens in a new tab)`} className="inline-flex min-h-[40px] items-center gap-1 border border-border px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] hover:border-primary">Open hosted project <ArrowUpRight size={12} /></a>}
          {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: Source code (opens in a new tab)`} className="inline-flex min-h-[40px] items-center gap-1 border border-border px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] hover:border-primary">Source code <ArrowUpRight size={12} /></a>}
        </div>
      )}
    </article>
  );
};

export const Work = () => {
  const { go, overlay } = useWipe();
  return (
    <section id="work" className="pt-28 sm:pt-40 pb-12 border-t border-border scroll-mt-16">
      <div className={wrap}>
        <SectionTag index="02" label="Selected work" />
        <h2 className={`${giant} text-[clamp(2.6rem,6vw,5.5rem)] max-w-4xl mb-10`}>
          <MaskLines lines={["What I", <span key="s">build, <span className={serif}>and how.</span></span>]} />
        </h2>
        {featured.map((p, i) => <WorkPiece key={p.slug} p={p} i={i} go={go} />)}
      </div>
      {overlay}
    </section>
  );
};

export const Principles = () => (
  <section id="think" className="py-28 sm:py-40 border-t border-border scroll-mt-16">
    <div className={wrap}>
      <SectionTag index="04" label="How I work" />
      <ol>
        {principles.map((p, i) => (
          <li key={p.t} className="group py-6 sm:py-10 grid md:grid-cols-12 gap-4 items-end" style={{ paddingLeft: `${(i % 3) * 8}%` }}>
            <h3 className={`md:col-span-8 ${giant} text-[clamp(2.2rem,6.5vw,6rem)] text-foreground/30 group-hover:text-foreground transition-colors duration-500`}>
              <MaskLines lines={[p.t]} />
            </h3>
            <Reveal className="md:col-span-4" delay={0.1}>
              <p className="text-muted-foreground font-light max-w-xs"><span className="font-mono text-xs text-primary mr-2">{String(i + 1).padStart(2, "0")}</span>{p.d}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export const Lab = () => {
  const { go, overlay } = useWipe();
  const tilt = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-0", "-rotate-2", "rotate-1", "-rotate-1"];
  return (
    <section id="lab" className="py-28 sm:py-40 border-t border-border scroll-mt-16 bg-card">
      <div className={wrap}>
        <SectionTag index="05" label="The lab" />
        <h2 className={`${giant} text-[clamp(2.6rem,6.5vw,6rem)] max-w-5xl mb-20`}>
          <MaskLines lines={["Things I build when", <span key="u" className={serif}>nobody asks me to.</span>]} />
        </h2>
        <div className="flex flex-wrap gap-6 sm:gap-10 justify-center">
          {personal.map((p, i) => (
            <div key={p.slug} className={`w-[15rem] sm:w-[17rem] ${i % 2 ? "sm:mt-14" : ""}`}>
              <a
                href={`/lab/${p.slug}`}
                onClick={(e) => go(e, p)}
                data-cursor="Open"
                className={`group relative aspect-square border border-border bg-background p-5 flex flex-col justify-between ${tilt[i % tilt.length]} hover:rotate-0 hover:-translate-y-2 hover:border-primary/60 transition-all duration-500`}
              >
                <div className="flex justify-between">
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-primary">#{String(i + 1).padStart(3, "0")}</span>
                  <ArrowUpRight size={14} className="text-muted-foreground group-hover:text-primary group-hover:rotate-45 transition-all" />
                </div>
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-muted-foreground/70">{p.arch.map((r) => r.join("/")).join(" → ")}</p>
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.04em] uppercase leading-none">{p.name}</h3>
                  <p className="mt-2 text-xs text-muted-foreground">{p.line}</p>
                </div>
              </a>
              {(p.live || p.repo) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: Open hosted project (opens in a new tab)`} className="inline-flex min-h-[40px] items-center gap-1 border border-border px-2.5 font-mono text-[0.54rem] uppercase tracking-[0.1em] hover:border-primary">Open hosted project <ArrowUpRight size={11} /></a>}
                  {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: Source code (opens in a new tab)`} className="inline-flex min-h-[40px] items-center gap-1 border border-border px-2.5 font-mono text-[0.54rem] uppercase tracking-[0.1em] hover:border-primary">Source code <ArrowUpRight size={11} /></a>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {overlay}
    </section>
  );
};

export const Stack = () => (
  <section id="stack" className="py-28 sm:py-40 border-t border-border scroll-mt-16">
    <div className={wrap}>
      <SectionTag index="06" label="Tools of the trade" />
      <div className="divide-y divide-border border-y border-border">
        {toolbox.map((g) => (
          <Reveal key={g.group}>
            <div className="group grid md:grid-cols-12 gap-4 py-6 items-baseline">
              <Label className="md:col-span-3 text-foreground/70 group-hover:text-primary transition-colors">{g.group}</Label>
              <ul className="md:col-span-9 flex flex-wrap gap-x-6 sm:gap-x-9 gap-y-1">
                {g.items.map((t) => (
                  <li key={t} className="text-[clamp(1.5rem,3.4vw,2.8rem)] font-medium tracking-[-0.04em] text-foreground/35 hover:text-primary hover:-translate-y-0.5 transition-all duration-300">{t}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const Notes = () => (
  <section id="notes" className="py-28 sm:py-40 border-t border-border scroll-mt-16">
    <div className={wrap}>
      <SectionTag index="07" label="Notes from the build room" />
      <div className="grid lg:grid-cols-12 gap-14">
        <ul className="lg:col-span-8 border-t border-border">
          {notes.map((n, i) => (
            <Reveal key={n.t} delay={i * 0.03}>
              <li className="group grid grid-cols-[1fr_auto] md:grid-cols-12 items-baseline gap-4 py-6 border-b border-border" data-cursor="Soon">
                <Label className="hidden md:block md:col-span-2 text-primary">{n.tag}</Label>
                <span className="md:col-span-8 font-display text-2xl sm:text-4xl leading-tight text-foreground/80 group-hover:text-foreground group-hover:translate-x-2 transition-all duration-500">{n.t}</span>
                <Label className="md:col-span-2 text-right">In draft</Label>
              </li>
            </Reveal>
          ))}
        </ul>
        <aside className="lg:col-span-3 lg:col-start-10 self-end">
          <Label className="block mb-4 text-foreground/70">Along the way</Label>
          <ul className="space-y-2">
            {achievements.map((a) => (
              <li key={a} className="flex items-center gap-3 text-sm text-foreground/70"><span className="w-1 h-1 bg-primary rounded-full" />{a}</li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  </section>
);

export const Contact = () => (
  <section id="contact" className="relative pt-32 sm:pt-48 pb-16 border-t border-border scroll-mt-16 overflow-hidden">
    <div className={wrap}>
      <h2 className={`${giant} text-[clamp(3.4rem,13vw,13rem)]`}>
        <MaskLines lines={["Let's build", <span key="s" className="block sm:pl-[14vw] text-outline">something</span>, <span key="b">interesting<span className="text-primary">.</span></span>]} />
      </h2>
      <div className="mt-20 grid md:grid-cols-12 gap-10 items-end">
        <div className="md:col-span-7">
          <p className="font-display italic text-[clamp(2rem,5vw,4rem)] leading-none">Pravin Viswanathan</p>
          <a href={links.email} data-cursor="Write" className="mt-4 inline-block text-lg text-foreground/75 hover:text-primary border-b border-border hover:border-primary transition-colors pb-1">{links.emailLabel}</a>
        </div>
        <ul className="md:col-span-4 md:col-start-9 border-t border-border">
          {[
            { l: "Email", h: links.email },
            { l: "LinkedIn", h: links.linkedin },
            { l: "GitHub", h: links.github },
          ].map((x) => (
            <li key={x.l}>
              <a href={x.h} target={x.l === "Email" ? undefined : "_blank"} rel="noopener noreferrer" data-cursor="Open" className="group flex justify-between items-center py-4 border-b border-border font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-primary transition-colors">
                {x.l} <ArrowUpRight size={14} className="group-hover:rotate-45 transition-transform" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export const Footer = () => (
  <footer className="border-t border-border">
    <div className={`${wrap} py-8 flex flex-col sm:flex-row justify-between gap-3`}>
      <Label>© {new Date().getFullYear()} Pravin Viswanathan</Label>
      <Label>Handmade in Bengaluru</Label>
    </div>
  </footer>
);
