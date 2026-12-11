// Source of truth for portfolio content. Facts come from the user's brief,
// the old site and public GitHub repos. Missing facts stay as explicit
// placeholders rather than being invented.

export const person = {
  name: "Pravin Viswanathan",
  role: "Software Development Engineer",
  location: "Bengaluru, India",
};

export const links = {
  github: "https://github.com/PravinViswa",
  linkedin: "https://www.linkedin.com/in/pravin-viswanathan/",
  email: "mailto:pravinviswa761@gmail.com",
  emailLabel: "pravinviswa761@gmail.com",
  resumePdf: "/assets/Resume_PV.pdf",
};

export const focus = ["Full Stack", "Backend", "System Design", "AI / ML", "Cloud"];

export type Experience = {
  company: string;
  role: string;
  period: string;
  themes: string[];
  work: string[];
  tech: string[];
  current?: boolean;
};

// Chronological, newest first.
export const experience: Experience[] = [
  {
    company: "UNLOX",
    role: "Software Development Engineer",
    period: "Nov 2025 — Present",
    current: true,
    themes: ["Full-Stack Development", "Product Engineering", "Backend Systems", "Real-Time Applications", "Cloud / Infrastructure"],
    work: [
      "Full-stack product engineering across frontend, APIs and backend services.",
      "Real-time application features, authentication and role-based access.",
      "Queues, caching and cloud infrastructure supporting product platforms.",
    ],
    tech: ["React", "TypeScript", "Node.js", "Java / Spring Boot", "REST APIs", "GraphQL", "MongoDB", "PostgreSQL", "Redis", "BullMQ", "Kafka", "AWS", "JWT", "RBAC", "Socket.io"],
  },
  {
    company: "Igeeks Technologies",
    role: "Associate Software Development Engineer",
    period: "Apr 2025 — Oct 2025",
    themes: ["AI / ML", "Web Development", "Microservices", "Application Performance"],
    work: [
      "AI/ML microservices.",
      "Web application development.",
      "Debugging and application performance work.",
    ],
    tech: ["Python", "AI/ML", "Microservices", "Web"],
  },
  {
    company: "Temenos",
    role: "Associate Product Engineer",
    period: "May 2023 — Apr 2025",
    themes: ["Enterprise Software", "Backend Development", "Banking APIs", "TAP / T24 / WSC", "Automation", "CI/CD", "Agile"],
    work: [
      "TAP module customization and enterprise system integration.",
      "REST / backend services and issue resolution.",
      "Selenium test automation with Jenkins and Bitbucket pipelines.",
      "Built an internal Java REST issue tracker.",
    ],
    tech: ["Java", "REST", "TAP", "T24", "WSC", "Selenium", "Jenkins", "Bitbucket", "Oracle"],
  },
];

export type Project = {
  slug: string;
  category: string;
  name: string;
  line: string;
  // Architecture: rows of nodes; a row with 2+ nodes renders as a branch.
  arch: string[][];
  concepts: string[];
  repo?: string;
  live?: string;
  context?: string;
  problem?: string;
  approach?: string;
  decisions?: string[];
  result?: string;
};

export const featured: Project[] = [
  {
    slug: "prepfree",
    category: "Product Platform · Full-stack / Systems",
    name: "Prepfree",
    line: "A multi-tenant product platform involving frontend routing, backend APIs, authentication, RBAC and infrastructure.",
    arch: [["Tenant"], ["Router"], ["Frontend"], ["API"], ["Backend"], ["Database"], ["Cache"]],
    concepts: ["Multi-tenant architecture", "Authentication", "RBAC", "Backend APIs", "Caching", "Scalable frontend structure"],
  },
  {
    slug: "blu",
    category: "Product Engineering",
    name: "Blu!",
    line: "Full-stack product engineering.",
    arch: [["Client"], ["Frontend"], ["API"], ["Data"]],
    concepts: ["Product engineering", "Full-stack development"],
  },
  {
    slug: "game-platform",
    category: "System Design / Realtime",
    name: "Game Platform",
    line: "Real-time multiplayer with matchmaking, lobbies and bot filling.",
    arch: [["Player"], ["Matchmaking"], ["Lobby"], ["Player / bot filling"], ["Game session"], ["Realtime game"]],
    concepts: ["Matchmaking", "Game sessions", "Runtime architecture", "Realtime systems", "Bot architecture", "State management"],
  },
  {
    slug: "temenos-enterprise",
    category: "Enterprise Software",
    name: "Temenos",
    line: "Backend development and customization on enterprise banking platforms.",
    arch: [["Client"], ["Application"], ["Services"], ["Data"], ["Automation"]],
    concepts: ["Backend development", "Banking platform customization", "REST APIs", "Integration", "Automation", "CI/CD", "Production problem solving"],
    context: "Associate Product Engineer at Temenos, May 2023 to April 2025.",
    decisions: [
      "TAP module customization and enterprise system integration.",
      "REST / backend services and issue resolution.",
      "Selenium test automation with Jenkins and Bitbucket pipelines.",
      "Built an internal Java REST issue tracker.",
    ],
  },
];

export const personal: Project[] = [
  { slug: "2048", category: "Experiment", name: "2048", line: "The classic sliding-tile puzzle in the browser.", arch: [["Input"], ["Game state"], ["Merge logic"], ["Render"]], concepts: ["Game state", "Input handling"], repo: "https://github.com/PravinViswa/Project-10", live: "https://pravinviswa.github.io/Project-10/" },
  { slug: "ai-resume-engine", category: "Experiment", name: "AI Resume Builder", line: "An AI-assisted resume builder.", arch: [["Client"], ["API"], ["LLM service"], ["Result"]], concepts: ["LLM APIs", "Prompt engineering"] },
  { slug: "game-runtime", category: "Experiment", name: "Game experiments", line: "Experiments in game runtime and session architecture.", arch: [["Input"], ["Runtime"], ["State"], ["Render"]], concepts: ["Runtime architecture"] },
  { slug: "price-tracker", category: "Experiment", name: "Price Tracker", line: "Live price tracking app using Node.js, MongoDB & Jenkins automation.", arch: [["Source"], ["Tracker"], ["Alert"]], concepts: ["Automation"], repo: "https://github.com/PravinViswa/Project-2" },
  { slug: "automation-tools", category: "Experiment", name: "Automation tools", line: "Small tools that automate repetitive work. Details coming soon.", arch: [["Trigger"], ["Script"], ["Result"]], concepts: [] },
  { slug: "architecture-experiments", category: "Experiment", name: "Architecture experiments", line: "Sketches of system boundaries and data flow. Details coming soon.", arch: [["Idea"], ["Design"], ["System"]], concepts: [] },
  { slug: "ai-slide-maker", category: "Experiment", name: "AI Slide Maker", line: "Generates presentation slides with AI.", arch: [["Client"], ["App"], ["AI model"], ["Slides"]], concepts: ["AI integration"], repo: "https://github.com/PravinViswa/Project-12", live: "https://project-12-wheat.vercel.app" },
  { slug: "closet-connect", category: "Project repository", name: "Closet Connect", line: "Closet Connect project repository.", arch: [["Closet Connect"]], concepts: [], repo: "https://github.com/PravinViswa/Project-11" },
  { slug: "production-ready-assessment", category: "Experiment", name: "Production Ready Assessment", line: "Production-ready engineering assessment in Java.", arch: [["Input"], ["Service"], ["Output"]], concepts: ["Clean code"], repo: "https://github.com/PravinViswa/Project-7" },
];

export const allProjects = [...featured, ...personal];

export const principles = [
  { t: "Make it simple.", d: "The best code is the code the next person understands on first read." },
  { t: "Understand the system.", d: "Before changing a part, know how the whole thing moves." },
  { t: "Design for change.", d: "Requirements move. Clear boundaries keep that movement cheap." },
  { t: "Automate the boring.", d: "Tests, pipelines and tooling free attention for real problems." },
  { t: "Optimize when it matters.", d: "Measure first. Speed up the part that actually slows people down." },
  { t: "Build for the next developer.", d: "Every system is inherited. Leave it readable and safe to modify." },
];

export const notes = [
  { tag: "Frontend", t: "Building scalable frontend architecture" },
  { tag: "Systems", t: "Designing matchmaking systems" },
  { tag: "Backend", t: "Backend caching strategies" },
  { tag: "AI", t: "AI-assisted development" },
  { tag: "Mobile", t: "React Native performance" },
  { tag: "Architecture", t: "System architecture experiments" },
];

export const toolbox: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Java", "JavaScript", "TypeScript", "Python"] },
  { group: "Frontend", items: ["React", "Next.js", "HTML", "CSS", "Tailwind"] },
  { group: "Backend", items: ["Node.js", "Express", "Spring Boot", "REST APIs"] },
  { group: "Data", items: ["MongoDB", "PostgreSQL", "MySQL", "Redis", "Oracle"] },
  { group: "Infrastructure", items: ["AWS", "Docker", "Jenkins", "CI/CD"] },
  { group: "AI", items: ["AI/ML", "LLM APIs", "AI-assisted development"] },
];

export const signals = [
  { quote: "Clean, efficient and scalable code.", by: "Former teammate" },
  { quote: "Strong technical expertise, problem-solving skills and understanding of the platform.", by: "Former teammate" },
];

export const education = {
  school: "Sri Krishna College of Technology",
  degree: "Bachelor's Degree in Engineering",
  period: "2019 — 2023",
  grade: "CGPA 8.35 / 10",
};

export const achievements = ["Top Performer — UNLOX", "T-Stars recognition", "Temenos certifications", "Agile certification"];
