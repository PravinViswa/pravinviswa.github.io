import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const LabPlanet = () => (
    <div>
      <Title kicker="Planet 07 · Experiments & side projects" lines={<>The <span className={`${serif} text-primary`}>lab</span></>} sub="Things I build out of curiosity" />
      <div className="max-w-2xl space-y-2 text-lg text-foreground/70 mb-8">
        <p>Not everything needs a requirement. Some projects begin with a problem. Some begin with a question. Some begin with:</p>
        <div className="pt-2"><Quote>"What happens if I try this?"</Quote></div>
      </div>
      {/* Index: every project at a glance, tap to jump */}
      <nav aria-label="Lab projects" className="mb-10">
        <p className={`${mono} text-[0.56rem] text-muted-foreground`}>{lab.length} projects · tap one to jump, or keep scrolling</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {lab.map((it, k) => (
            <li key={it.name}>
              <button onClick={() => document.getElementById(`lab-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" })} className={`${mono} min-h-[40px] border border-border px-3 text-[0.56rem] text-foreground/70 hover:border-primary hover:text-primary`}>
                {String(k + 1).padStart(2, "0")} · {it.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <ul className="grid md:grid-cols-2 gap-5">
        {lab.map((p, k) => (
          <motion.li id={`lab-${k}`} key={p.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5 }} className="scroll-mt-24">
            <Panel className="h-full">
              <Label>{String(k + 1).padStart(2, "0")} · {p.kind}</Label>
              <p className="mt-3 text-2xl tracking-tight">{p.name}</p>
              <div className="mt-4 space-y-3 text-foreground/75">{p.body.map((b) => <p key={b}>{b}</p>)}</div>
              {p.flow && (
                <ol className={`${mono} mt-6 space-y-1 text-[0.6rem]`}>
                  {p.flow.map((f, i) => <li key={f} className="text-foreground/80">{i > 0 && <span className="block text-primary pl-1">↓</span>}{f}</li>)}
                </ol>
              )}
              {(p.live || p.repo || p.guide) && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {[{ h: p.live, t: "Open hosted project" }, { h: p.repo, t: "Source code" }, { h: p.guide, t: "User guide" }].filter((x) => x.h).map((x) => (
                    <a key={x.t} href={x.h} target="_blank" rel="noopener noreferrer" aria-label={`${p.name}: ${x.t} (opens in a new tab)`} className={`${mono} inline-flex min-h-[44px] items-center gap-1 border border-border px-3 text-foreground/75 hover:border-primary hover:text-primary`}>{x.t} <ArrowUpRight size={12} /></a>
                  ))}
                </div>
              )}
              {p.focus && <ul className={`${mono} mt-6 flex flex-wrap gap-2 text-[0.54rem]`}>{p.focus.map((c) => <li key={c} className="border border-border px-2 py-1 text-foreground/65">{c}</li>)}</ul>}
            </Panel>
          </motion.li>
        ))}
      </ul>
      <div className={`${giant} mt-16 text-[clamp(1.6rem,4vw,3rem)] leading-tight`}>
        <p>Build it.</p><p className="text-foreground/60">Break it.</p><p className="text-foreground/60">Understand it.</p><p className="text-primary">Build it better.</p>
      </div>
    </div>
);

export default LabPlanet;
