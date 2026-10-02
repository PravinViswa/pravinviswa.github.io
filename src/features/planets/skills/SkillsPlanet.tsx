import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const SkillsPlanet = () => (
  <div>
    <Title kicker="Planet 02 · What I work with" lines={<>The systems<br />I <span className={`${serif} text-primary`}>work</span> with</>} />
    <p className="max-w-2xl text-lg text-foreground/70 mb-10">I don't see a technology stack as a fixed list. It's a toolbox. Different problems require different tools.</p>
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {skills.map((g, k) => (
        <motion.li key={g.group} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5 }}>
          <Panel className="h-full">
            <p className={`${mono} text-[0.52rem] text-primary`}>SYS-0{k + 1}</p>
            <p className="mt-2 text-xl font-semibold uppercase tracking-tight">{g.group}</p>
            <ul className="mt-3 divide-y divide-border">
              {g.items.map((i) => (
                <li key={i.n} className="py-2.5">
                  <p className="text-lg tracking-tight">{i.n}</p>
                  {i.d && <p className="text-sm text-foreground/60">{i.d}</p>}
                </li>
              ))}
            </ul>
          </Panel>
        </motion.li>
      ))}
    </ul>
    <div className="mt-12">
      <Label>Engineering areas</Label>
      <ul className={`${mono} mt-4 flex flex-wrap gap-2 text-[0.56rem]`}>{areas.map((a) => <li key={a} className="border border-border px-2.5 py-1.5 text-foreground/70">{a}</li>)}</ul>
    </div>
  </div>
);

export default SkillsPlanet;
