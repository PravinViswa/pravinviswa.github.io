// Extra, more personal content for each planet, from the user's second content document.
// It adds to the existing planet content; nothing here replaces it.
import type { PlanetId } from "./planets";

export type BeyondSection =
  | { kind: "cards"; label: string; items: { t: string; d: string }[] }
  | { kind: "list"; label: string; items: string[]; note?: string }
  | { kind: "flow"; label: string; items: string[]; note?: string }
  | { kind: "quote"; label: string; text: string };

export const identity = { line: "Build. Fix. Explore. Understand.", sub: "Software is what I do. Curiosity is what drives it." };

export const beyond: Record<PlanetId, { question: string; sections: BeyondSection[] }> = {
  about: { question: "What kind of person is this?", sections: [
    // "I'm Pravin — a software engineer…" opener and the Build / Learn cards are left out:
    // the About intro and "What I care about" (Building, Learning) already say this.
    { kind: "quote", label: "Primary transmission", text: "I'm Pravin — a builder, problem solver, and someone who has a habit of asking, “How does this actually work?” I spend most of my professional life building software, but curiosity doesn't really stop at the edge of a screen. I like taking things apart, figuring out why something isn't working, experimenting with unfamiliar technology, researching things that randomly catch my attention, and turning ideas into something I can actually see or use." },
    { kind: "cards", label: "Beyond the code", items: [
      { t: "Fix", d: "If something isn't working, I want to know why." },
      { t: "Explore", d: "New technology, hardware, systems, animals, random ideas." },
      { t: "Document", d: "Some discoveries deserve to be remembered." },
    ] },
    { kind: "list", label: "Currently curious about", items: ["AI & intelligent applications", "System architecture", "Hardware & electronics", "Gadgets & troubleshooting", "Animals & behaviour", "New technologies", "Creative ways of building software"] },
    { kind: "quote", label: "The short version", text: "Software Engineer by profession. Curious human by default." },
  ] },
  skills: { question: "What can he do?", sections: [
    { kind: "list", label: "Engineering mindset", items: ["Problem solving", "Debugging", "System thinking", "API design", "Database design", "Automation", "Performance investigation", "Testing", "Research", "Learning by experimenting"] },
    { kind: "list", label: "Hands-on", note: "Things I enjoy figuring out.", items: ["Gadget troubleshooting", "Electronics curiosity", "Home networking", "CCTV / camera systems", "Power & inverter systems", "Hardware + software troubleshooting", "Figuring out how things work"] },
    { kind: "quote", label: "My unofficial skill", text: "If something stops working, I usually want to know why before I want to replace it." },
  ] },
  career: { question: "Where has he applied it?", sections: [
    // Only the chapter lessons are added; each role's description already appears in the timeline above.
    { kind: "cards", label: "What each chapter taught me", items: [
      { t: "Temenos", d: "Complex systems require patience. Small data problems can become big system problems. Understanding the system matters as much as writing code. Enterprise software teaches you to think beyond the screen." },
      { t: "Igeeks", d: "Don't just learn the technology. Learn where it can actually be useful." },
    ] },
    { kind: "flow", label: "The evolution", items: ["Enterprise systems", "Web + AI/ML", "Product engineering", "Building complete systems"], note: "Still learning. Still building. Still breaking things occasionally." },
  ] },
  education: { question: "Where did it begin?", sections: [
    { kind: "quote", label: "Before the professional world", text: "College wasn't just a degree. It was where experimenting started." },
    { kind: "cards", label: "The early years", items: [
      { t: "Bharath Scout", d: "Scout · 2013 — 2019" },
      { t: "National Service Scheme", d: "Social services · 2019 — 2023" },
    ] },
    { kind: "quote", label: "Worth remembering", text: "My world didn't start with programming." },
  ] },
  achievements: { question: "What milestones happened?", sections: [
    { kind: "list", label: "Professional", items: ["Top Performer — UNLOX", "T-Stars recognition — Temenos", "Project delivery recognition — Wealth module releases"] },
    { kind: "flow", label: "Personal milestones", items: ["First software project", "First professional role", "Enterprise software", "AI / ML", "Full-stack product engineering", "Building products"] },
    { kind: "quote", label: "The achievement I actually care about", text: "Knowing more today than I knew yesterday." },
  ] },
  certifications: { question: "What has he formally learned?", sections: [
    { kind: "quote", label: "A small distinction", text: "Certifications represent what I've formally studied. The Lab represents what I continue to learn on my own." },
  ] },
  lab: { question: "What does he do when nobody asks him to?", sections: [
    { kind: "quote", label: "Things I build, investigate & get curious about", text: "The Lab is where I follow curiosity." },
    { kind: "list", label: "Game systems", note: "Exploring runtime architectures, matchmaking, bots, sessions, realtime communication and scalable game systems.", items: ["Chess", "Ludo", "Snake & Ladder", "Scribble", "Word Rush", "Tap Rush", "Memory Grid"] },
    { kind: "quote", label: "2048", text: "Sometimes you just build a game because you want to understand how it works." },
    { kind: "quote", label: "Gadget repair", text: "When a device stops working, the first instinct isn't always “buy another one.” Sometimes it's: What failed?" },
    { kind: "list", label: "Electronics", items: ["Understanding circuits", "Testing components", "Troubleshooting devices", "Understanding power delivery", "Figuring out why something isn't behaving normally"] },
    { kind: "list", label: "Home technology", items: ["Networking", "CCTV", "Camera systems", "Storage", "Routers", "Power backup", "Inverters", "Solar"] },
    { kind: "list", label: "Animal & pet observations", note: "Not everything worth researching lives inside a computer.", items: ["Bird behaviour", "Feeding patterns", "Nesting", "Egg & chick development", "Environment", "Behavioural observations"] },
    { kind: "quote", label: "Observation + curiosity + research", text: "Sometimes the laboratory has feathers." },
  ] },
  logbook: { question: "What does he think about and document?", sections: [
    { kind: "list", label: "Tech logs", items: ["Things I learned", "Architecture decisions", "Debugging stories", "Experiments", "Things that broke", "Things I finally understood"] },
    { kind: "list", label: "Build logs", items: ["What I'm building", "Why I'm building it", "What went wrong", "What changed", "What I learned"] },
    { kind: "list", label: "Field notes", items: ["Hardware", "Gadgets", "Home technology", "Interesting systems", "Things I investigate"] },
    { kind: "list", label: "Life logs", items: ["Things outside work", "Interesting moments", "Places", "Personal observations", "Random discoveries"] },
    { kind: "list", label: "Vlog transmissions", items: ["Transmission 001", "Transmission 002", "Transmission 003"] },
  ] },
  contact: { question: "Can I talk to him?", sections: [
    { kind: "quote", label: "Open channel", text: "You've reached the edge of U OF PV. If you've got an idea worth building, a problem worth solving, or simply want to say hello — send a transmission." },
    { kind: "quote", label: "Final line", text: "No coordinates required. Just send a signal." },
  ] },
};
