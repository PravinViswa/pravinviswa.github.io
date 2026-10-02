// Planet content for U OF PV, taken from the user's content document.
// Links come from pravinviswa.github.io.
import { blog, galleries, youtube } from "./contact";

export const logbook: { t: string; d: string; tags?: string[]; url?: string }[] = [
  { t: "Blogs", d: "Thoughts, technical discoveries, lessons, experiments and things I'm curious about.", tags: ["Technology", "Software Engineering", "AI", "Development", "Experiments", "Learning", "Personal thoughts"], url: blog },
  { t: "Vlogs", d: "A visual record of the journey. Things I build. Things I explore. Places I visit. Experiences I want to remember.", url: youtube },
  { t: "Moments", d: "Small pieces of life that don't belong in a resume. Photos. Videos. Ideas. Random discoveries.", url: galleries },
  { t: "Beyond code", d: "The things that make up the person behind the screen." },
];

// Add entries here: { date, title, category: "Blog" | "Vlog" | "Moment", url }

export const logEntries: { date: string; title: string; category: string; url?: string }[] = [];
