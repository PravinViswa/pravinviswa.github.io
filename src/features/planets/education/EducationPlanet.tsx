import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const EducationPlanet = () => (
  <div>
    <Title kicker="Planet 04 · Where I learned" lines={<>Where the<br />journey <span className={`${serif} text-primary`}>started</span></>} />
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-6">
        <Panel>
          <Label>{educationInfo.period}</Label>
          <p className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight">{educationInfo.school}</p>
          <p className="mt-3 text-lg text-foreground/75">{educationInfo.degree}</p>
          <p className={`${mono} mt-6 text-[0.6rem] text-foreground/70`}>{educationInfo.grade}</p>
          <div className="mt-6 space-y-2 text-foreground/75">{educationInfo.paras.map((p) => <p key={p}>{p}</p>)}</div>
        </Panel>
        <div className="space-y-4 pt-4">
          <Label>The first builds</Label>
          <p className="text-foreground/70">Some of those early projects were less about perfect architecture and more about answering a simple question:</p>
          <Quote>Can I build this?</Quote>
          <p className="text-foreground/70">That curiosity eventually became:</p>
          <Quote>How can I build this better?</Quote>
        </div>
      </div>
      <div className="lg:col-span-5 space-y-6">
        <Panel>
          <Label>Early exploration</Label>
          <Bullets items={educationInfo.areas} />
        </Panel>
        <Panel>
          <Label>Projects</Label>
          <Bullets items={educationInfo.projects} />
        </Panel>
      </div>
    </div>
  </div>
);

export default EducationPlanet;
