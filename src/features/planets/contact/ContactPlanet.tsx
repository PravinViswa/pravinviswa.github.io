import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { links } from "@/data/site";
import { about, areas, career, certifications, educationInfo, lab, logEntries, logbook, milestones, progression, recognition, skills, youtube } from "@/data/universe";
import { Brackets, Decode, Spectrum, Waveform, giant, mono, serif } from "@/lib/animations";
import Title from "@/components/planets/PlanetHeader";
import { Bullets, Label, Panel, Quote } from "@/components/planets/PlanetShell";

// Simple brand marks drawn inline (decorative; the link text carries the name).
const brand: Record<string, JSX.Element> = {
  Email: <path d="M3 5h18v14H3z M3 6l9 7 9-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  LinkedIn: <path d="M4 9h3.5v11H4zM5.75 3.5a2 2 0 110 4 2 2 0 010-4zM10 9h3.3v1.6c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.2 2.4 4.2 5.5V20h-3.5v-5.1c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H10z" fill="currentColor" />,
  GitHub: <path d="M12 2.5a9.5 9.5 0 00-3 18.5c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.2-3.3-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.1-.2-4.4-1.1-4.4-4.8 0-1 .4-1.9 1-2.6-.1-.3-.4-1.2.1-2.6 0 0 .8-.3 2.6 1a9 9 0 014.8 0c1.8-1.3 2.6-1 2.6-1 .5 1.4.2 2.3.1 2.6.6.7 1 1.6 1 2.6 0 3.7-2.3 4.6-4.4 4.8.3.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A9.5 9.5 0 0012 2.5z" fill="currentColor" />,
  "YouTube / Vlogs": <><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></>,
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" /></>,
  Facebook: <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 00-2.4-.1c-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21z" fill="currentColor" />,
  Threads: <path d="M16.6 11.2c-.1 0-.2-.1-.3-.1-.2-3-1.8-4.7-4.5-4.7-1.6 0-3 .7-3.8 2l1.5 1c.6-.9 1.5-1.1 2.3-1.1 1 0 1.7.3 2.2.9.3.4.5 1 .6 1.7a11 11 0 00-2.5-.1c-2.5.1-4.1 1.6-4 3.7.1 2 1.9 3.3 4.1 3.2 1.6-.1 2.8-.7 3.6-1.9.6-.9 1-2 1.1-3.3.7.4 1.2 1 1.5 1.7.5 1.2.5 3.1-1 4.6-1.3 1.3-2.9 1.9-5.3 1.9-2.6 0-4.6-.9-5.9-2.5C5.1 16.6 4.5 14.6 4.5 12s.6-4.6 1.8-6.1C7.6 4.3 9.6 3.5 12.2 3.5c2.6 0 4.6.8 6 2.4.7.8 1.2 1.8 1.5 2.9l1.8-.5c-.4-1.4-1-2.6-1.9-3.7C17.9 2.6 15.4 1.6 12.2 1.6 9 1.6 6.6 2.6 4.9 4.7 3.4 6.5 2.6 9 2.6 12s.8 5.5 2.3 7.3c1.7 2.1 4.1 3.1 7.3 3.1 2.8 0 4.8-.7 6.5-2.4 2.2-2.2 2.1-4.9 1.4-6.6-.5-1.1-1.5-2.1-2.7-2.7zm-4.2 4.3c-1 .1-2.1-.4-2.1-1.3 0-.7.5-1.5 2.2-1.6h.6c.6 0 1.2.1 1.7.2-.2 2.4-1.3 2.7-2.4 2.7z" fill="currentColor" />,
  X: <path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z" fill="currentColor" />,
};
const Mark = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" className="shrink-0">{brand[name]}</svg>
);

const ContactPlanet = () => (
  <div>
    <div className="flex items-center gap-4">
      <p className={`${mono} text-primary`}>Planet 09 · Final transmission</p>
      <Spectrum bars={12} className="h-3" />
    </div>
    <p className="mt-6 max-w-xl text-lg text-foreground/75">You've reached the edge of U OF PV. If something here caught your attention, let's start a conversation.</p>
    <h2 className={`${giant} mt-10 text-[clamp(2.8rem,9vw,8.5rem)]`}>Have something<br /><span className="text-outline">worth building?</span></h2>
    <p className={`${serif} mt-8 text-[clamp(2.2rem,5vw,4.5rem)] text-primary`}>Let's talk.</p>
    <Waveform energy={0.3} className="h-10 mt-8 max-w-xl" />
    <ul className="mt-8 max-w-2xl border-t border-border">
      {[
        { l: "Email", d: "For direct conversations.", h: links.email, v: links.emailLabel },
        { l: "LinkedIn", d: "For professional connections.", h: links.linkedin, v: "pravin-viswanathan" },
        { l: "GitHub", d: "For code and experiments.", h: links.github, v: "PravinViswa" },
        { l: "YouTube / Vlogs", d: "For the things happening outside the code.", h: youtube, v: "@life_views" },
        { l: "Instagram", d: "For photos and everyday moments.", h: "https://instagram.com/pravin__viswa", v: "@pravin__viswa" },
        { l: "Facebook", d: "For friends and updates.", h: "https://www.facebook.com/pravin.viswa.3", v: "pravin.viswa.3" },
        { l: "Threads", d: "For quick thoughts.", h: "https://www.threads.net/@pravin__viswa", v: "@pravin__viswa" },
        { l: "X", d: "For short posts.", h: "https://x.com/pravin_viswa", v: "@pravin_viswa" },
      ].map((x) => (
        <li key={x.l}>
          {x.h ? (
            <a href={x.h} target={x.l === "Email" ? undefined : "_blank"} rel="noopener noreferrer" data-cursor="Open" aria-label={x.l === "Email" ? `Email Pravin at ${x.v}` : `${x.l.replace(" / Vlogs", "")}: ${x.v} (opens in a new tab)`} className="group flex min-h-[64px] justify-between items-center gap-4 py-5 border-b border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <span className="flex items-center gap-4"><span className="text-foreground/70 group-hover:text-primary group-focus-visible:text-primary"><Mark name={x.l} /></span><span><span className={`${mono} block text-muted-foreground group-hover:text-primary`}>{x.l}</span><span className="text-sm text-foreground/55">{x.d}</span></span></span>
              <span aria-hidden="true" className="flex items-center gap-3 text-foreground/80 group-hover:text-primary break-all">{x.v} <ArrowUpRight size={14} /></span>
            </a>
          ) : (
            <div className="flex justify-between items-center gap-4 py-5 border-b border-border">
              <span><span className={`${mono} block text-muted-foreground`}>{x.l}</span><span className="text-sm text-foreground/55">{x.d}</span></span>
              <span className={`${mono} text-[0.56rem] text-muted-foreground`}>{x.v}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
    <div className={`${mono} mt-12 text-primary`}>
      <p><Decode text="TRANSMISSION CHANNEL OPEN." duration={900} /></p>
      <p className="mt-2 text-muted-foreground">Waiting for your signal.</p>
    </div>
  </div>
);

export default ContactPlanet;
