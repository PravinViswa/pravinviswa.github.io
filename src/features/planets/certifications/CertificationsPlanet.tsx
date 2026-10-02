import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { certificatesFolder } from "@/data/contact";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const CertificationsPlanet = () => (
  <div>
    <Title kicker="Planet 06 · Knowledge verified" lines={<>Certifi<wbr />cations</>} />
    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {certifications.map((c, k) => (
        <li key={c.t}>
          <Panel className="h-full">
            <p className={`${mono} text-[0.54rem] text-muted-foreground`}>Cert-{String(k + 1).padStart(2, "0")} · {c.by}</p>
            <p className="mt-3 text-lg font-semibold tracking-tight">{c.t}</p>
            {c.d && <p className="mt-2 text-sm text-foreground/65">{c.d}</p>}
            {c.url
              ? <a href={c.url} target="_blank" rel="noopener noreferrer" className={`${mono} mt-4 inline-flex items-center gap-1 text-foreground/70 hover:text-primary`}>Credential <ArrowUpRight size={12} /></a>
              : <a href={certificatesFolder} target="_blank" rel="noopener noreferrer" className={`${mono} mt-4 inline-flex min-h-[44px] items-center gap-1 text-foreground/70 hover:text-primary`}>View certificates <ArrowUpRight size={12} /></a>}
          </Panel>
        </li>
      ))}
    </ul>
  </div>
);

export default CertificationsPlanet;
