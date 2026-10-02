export type PlanetId = "about" | "skills" | "career" | "education" | "achievements" | "certifications" | "lab" | "logbook" | "contact";

export type Planet = {
  id: PlanetId;
  n: string;
  name: string;
  label: string; // short line shown inside the world
  hue: string; // CSS var name
  size: number; // px at desktop
  orbit: number; // fraction of the system radius
  speed: number; // radians per second
  phase: number;
  bands?: boolean;
  ring?: boolean;
};

export const planets: Planet[] = [
  { id: "about", n: "01", name: "About", label: "Who I am", hue: "--planet-about", size: 28, orbit: 0.28, speed: 0.07, phase: 0.4 },
  { id: "skills", n: "02", name: "Skills", label: "What I work with", hue: "--planet-skills", size: 34, orbit: 0.37, speed: 0.06, phase: 3.0, ring: true },
  { id: "career", n: "03", name: "Career", label: "What I've built and worked on", hue: "--planet-career", size: 46, orbit: 0.47, speed: 0.05, phase: 2.2, bands: true },
  { id: "education", n: "04", name: "Education", label: "Where I learned", hue: "--planet-education", size: 22, orbit: 0.57, speed: 0.042, phase: 4.1 },
  { id: "achievements", n: "05", name: "Achievements", label: "Milestones along the way", hue: "--planet-achievements", size: 26, orbit: 0.67, speed: 0.035, phase: 1.1 },
  { id: "certifications", n: "06", name: "Certifications", label: "Knowledge verified", hue: "--planet-certifications", size: 22, orbit: 0.77, speed: 0.029, phase: 5.3 },
  { id: "lab", n: "07", name: "Lab", label: "Experiments & side projects", hue: "--planet-lab", size: 28, orbit: 0.87, speed: 0.024, phase: 3.3 },
  { id: "logbook", n: "08", name: "Logbook", label: "Personal blogs & vlogs", hue: "--planet-logbook", size: 24, orbit: 0.97, speed: 0.02, phase: 0.2, bands: true },
  { id: "contact", n: "09", name: "Contact", label: "Connect", hue: "--planet-contact", size: 30, orbit: 1.08, speed: 0.016, phase: 2.7 },
];

export const planetById = (id: PlanetId) => planets.find((p) => p.id === id)!;

/** Sphere shading from a hue var: lit from the central star (upper-left). */
export const sphere = (hue: string, bands?: boolean) => ({
  background: `${bands ? `repeating-linear-gradient(-18deg, hsl(var(${hue}) / 0) 0 6%, hsl(var(${hue}) / .25) 6% 9%),` : ""}
    radial-gradient(circle at 32% 30%, hsl(var(${hue}) / 1) 0%, hsl(var(${hue}) / .75) 28%, hsl(var(${hue}) / .25) 58%, hsl(var(--background)) 78%)`,
  boxShadow: `inset -6px -8px 18px hsl(var(--background) / .9), 0 0 24px -6px hsl(var(${hue}) / .45)`,
});
