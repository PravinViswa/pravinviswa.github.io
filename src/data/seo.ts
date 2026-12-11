import { allProjects, person } from "./site";
import { planets, type PlanetId } from "./planets";

export const SITE_URL = "https://pravinviswa.github.io";
export const shareImage = `${SITE_URL}/og-brand.jpg`;

export type SeoPage = {
  path: string;
  title: string;
  description: string;
  heading: string;
  noindex?: boolean;
};

const homepage: SeoPage = {
  path: "/",
  title: "Pravin Viswa | Software Engineer Portfolio",
  description: `Explore the portfolio of Pravin Viswa, a ${person.role.toLowerCase()} in ${person.location} building full-stack products, backend systems, and AI experiments.`,
  heading: "Pravin Viswa",
};

const planetDescriptions: Record<PlanetId, string> = {
  about: "Learn about Pravin Viswa, a software development engineer building full-stack products and backend systems in Bengaluru, India.",
  skills: "Explore Pravin Viswa's skills across full-stack development, backend systems, system design, AI, and cloud.",
  career: "Review Pravin Viswa's software engineering experience at UNLOX, Igeeks Technologies, and Temenos.",
  education: "View Pravin Viswa's engineering education at Sri Krishna College of Technology and academic background.",
  achievements: "Explore Pravin Viswa's professional achievements and recognition in software engineering.",
  certifications: "Review Pravin Viswa's software engineering certifications and professional credentials.",
  lab: "Explore Pravin Viswa's software projects, prototypes, and engineering experiments.",
  logbook: "Read Pravin Viswa's blogs, watch vlogs, and explore notes about software engineering and personal projects.",
  contact: "Contact Pravin Viswa about software engineering opportunities and collaboration.",
};

const planetPages: SeoPage[] = planets.map((planet) => ({
  path: `/planets/${planet.id}`,
  title: `${planet.name} | Pravin Viswa`,
  description: planetDescriptions[planet.id],
  heading: planet.name,
}));

const projectPages: SeoPage[] = allProjects.map((project) => ({
  path: `/lab/${project.slug}`,
  title: `${project.name} | Projects | Pravin Viswa`,
  description: project.line,
  heading: project.name,
}));

const journeyPages: SeoPage[] = [
  {
    path: "/cockpit",
    title: "Cockpit | Pravin Viswa",
    description: "Start the interactive portfolio journey through Pravin Viswa's software engineering work.",
    heading: "Cockpit",
    noindex: true,
  },
  {
    path: "/orbit",
    title: "Orbit Map | Pravin Viswa",
    description: "Navigate the interactive portfolio journey through Pravin Viswa's experience and projects.",
    heading: "Orbit Map",
    noindex: true,
  },
  {
    path: "/map",
    title: "Portfolio Map | Pravin Viswa",
    description: "Navigate the interactive portfolio journey through Pravin Viswa's experience and projects.",
    heading: "Portfolio Map",
    noindex: true,
  },
];

export const seoPages: SeoPage[] = [homepage, ...planetPages, ...projectPages, ...journeyPages];

export const getSeoPage = (path: string): SeoPage => {
  const page = seoPages.find((item) => item.path === path);
  if (!page) throw new Error(`Missing SEO metadata for route: ${path}`);
  return page;
};

export const getCanonicalUrl = (path: string) =>
  `${SITE_URL}${path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`}`;

export const getPersonStructuredData = () => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: person.name,
    alternateName: "Pravin Viswa",
    jobTitle: person.role,
    address: {
      "@type": "PostalAddress",
      addressLocality: person.location,
      addressCountry: "IN",
    },
    url: getCanonicalUrl("/"),
    sameAs: [
      "https://github.com/PravinViswa",
      "https://www.linkedin.com/in/pravin-viswanathan/",
    ],
  },
});
