import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

const LogbookPlanet = () => (
  <div>
    <Title kicker="Planet 08 · Personal blogs & vlogs" lines={<>Log<span className={`${serif} text-primary`}>book</span></>} />
    <Quote>Not everything worth documenting is code.</Quote>
    <div className="mt-12 grid sm:grid-cols-2 gap-6">
      {logbook.map((l) => (
        <Panel key={l.t}>
          <Label>{l.t}</Label>
          <p className="mt-3 text-foreground/75">{l.d}</p>
          {l.tags && <ul className={`${mono} mt-4 flex flex-wrap gap-2 text-[0.52rem]`}>{l.tags.map((t) => <li key={t} className="border border-border px-2 py-1 text-foreground/60">{t}</li>)}</ul>}
          {l.url && <a href={l.url} target="_blank" rel="noopener noreferrer" className={`${mono} mt-4 inline-flex min-h-[44px] items-center gap-1 text-foreground/70 hover:text-primary`}>Open {l.t.toLowerCase()} <ArrowUpRight size={12} /></a>}
        </Panel>
      ))}
    </div>
    <div className="mt-12">
      <Label>Entries</Label>
      {logEntries.length ? (
        <ul className="mt-4 border-t border-border">
          {logEntries.map((e, k) => (
            <li key={e.title}>
              <a href={e.url} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[auto_1fr_auto] gap-4 items-baseline py-4 border-b border-border">
                <span className={`${mono} text-[0.54rem] text-primary`}>Log {String(k + 1).padStart(3, "0")} · {e.date}</span>
                <span className="text-lg group-hover:text-primary">{e.title}</span>
                <span className={`${mono} text-[0.54rem] text-muted-foreground`}>{e.category} · Open transmission →</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${mono} mt-4 border border-dashed border-border px-4 py-5 text-[0.56rem] text-muted-foreground`}>Log 001 · First entries to be added</p>
      )}
    </div>
  </div>
);

export default LogbookPlanet;
