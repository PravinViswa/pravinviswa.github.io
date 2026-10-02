import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const AchievementsPlanet = () => (
  <div>
    <Title kicker="Planet 05 · Milestones along the way" lines={<>Achieve<wbr />ments</>} />
    <div className="grid sm:grid-cols-2 gap-6 max-w-4xl">
      {milestones.map((m, k) => (
        <Panel key={m.t}>
          <p className={`${mono} text-[0.54rem] text-muted-foreground`}>Record 00{k + 1} · Discovered</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight">{m.t}</p>
          <p className="mt-2 text-foreground/65">{m.d}</p>
        </Panel>
      ))}
    </div>
    <div className="mt-12 grid lg:grid-cols-12 gap-10">
      <div className="lg:col-span-6">
        <Label>Professional recognition</Label>
        <p className="mt-3 text-foreground/70">Feedback from colleagues has highlighted:</p>
        <Bullets items={recognition} />
      </div>
      <div className="lg:col-span-6">
        <Label>The real milestone</Label>
        <p className="mt-3 text-foreground/70">For me, the most meaningful progression isn't a title. It's moving from:</p>
        <ol className="mt-5 space-y-2">
          {progression.map((p, k) => (
            <li key={p} className="flex items-center gap-4">
              <span className={`${mono} text-[0.54rem] text-primary`}>0{k + 1}</span>
              <span className={`text-lg sm:text-xl tracking-tight ${k === progression.length - 1 ? "text-foreground font-semibold" : "text-foreground/70"}`}>{p}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </div>
);

export default AchievementsPlanet;
