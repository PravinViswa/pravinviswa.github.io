import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const CareerPlanet = () => {
  return (
    <div>
      <Title kicker="Planet 03 · What I've built and worked on" lines={<>Career<span className="text-primary">.</span></>} />
      <p className="max-w-2xl text-lg text-foreground/70">My career has moved through different environments, but the underlying theme has stayed the same:</p>
      <p className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight">Understand the problem → build the system → make it work better.</p>
      <p className={`${mono} mt-8 text-[0.56rem] text-muted-foreground`}>{career.length} roles · newest first · scroll to read each</p>
      <ol className="mt-6 max-w-4xl border-l border-primary/40 pl-5 sm:pl-8 space-y-10">
        {career.map((e) => (
          <motion.li key={e.company} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5 }} className="relative">
            <span aria-hidden className="absolute -left-[1.6rem] sm:-left-[2.35rem] top-3 h-2.5 w-2.5 rounded-full bg-primary" />
            <Panel>
              <Label>{e.role} · {e.period}</Label>
              <p className={`${giant} mt-4 text-[clamp(2rem,5vw,3.6rem)]`}>{e.company}</p>
              <div className="mt-6 grid sm:grid-cols-2 gap-8">
                <div className="space-y-3 text-foreground/80">{e.intro.map((p) => <p key={p}>{p}</p>)}</div>
                <div><p className={`${mono} text-[0.56rem] text-muted-foreground`}>{e.label}</p><Bullets items={e.items} /></div>
              </div>
            </Panel>
          </motion.li>
        ))}
      </ol>
      <div className="mt-14 max-w-2xl space-y-2 text-foreground/70">
        <Label>The common thread</Label>
        <p className="pt-2">Different products. Different environments. Different technologies.</p>
        <p>But the same question:</p>
        <div className="pt-3"><Quote>How do we build this properly?</Quote></div>
      </div>
    </div>
  );
};

export default CareerPlanet;
