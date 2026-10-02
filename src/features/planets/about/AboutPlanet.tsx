import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const AboutPlanet = () => (
  <div>
    <Title kicker="Planet 01 · Who I am" lines={<>Who is<br />Pravin<span className="text-primary">?</span></>} sub={about.tagline} />
    <div className="grid lg:grid-cols-12 gap-10">
      <div className="lg:col-span-7 space-y-5 text-lg sm:text-xl font-light leading-snug text-foreground/80">
        {about.paras.map((p, i) => <p key={i} className={i > 1 ? "text-foreground/60" : ""}>{p}</p>)}
      </div>
      <div className="lg:col-span-5 space-y-6">
        <Panel>
          <Label>What I care about</Label>
          <dl className="mt-4 space-y-4">{about.cares.map((c) => <div key={c.t}><dt className="text-lg uppercase tracking-tight">{c.t}</dt><dd className="text-sm text-foreground/65">{c.d}</dd></div>)}</dl>
        </Panel>
        <Panel>
          <Label>A little more personal</Label>
          <p className="mt-4 text-foreground/75">{about.personal}</p>
        </Panel>
      </div>
    </div>
  </div>
);

export default AboutPlanet;
