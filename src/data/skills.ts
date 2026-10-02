// Planet content for U OF PV, taken from the user's content document.
// Links that were not provided stay undefined and render as "to be added".

export const skills: { group: string; items: { n: string; d?: string }[] }[] = [
  { group: "Languages", items: [
    { n: "Java", d: "Backend development, enterprise applications and API development." },
    { n: "JavaScript / ES6+", d: "Web applications, frontend and backend development." },
    { n: "TypeScript", d: "Type-safe application development and scalable frontend/backend codebases." },
    { n: "Python", d: "AI/ML experimentation, automation and supporting services." },
  ] },
  { group: "Frontend", items: [
    { n: "React", d: "Interactive product interfaces and reusable component systems." },
    { n: "Next.js", d: "Modern application architecture, routing, server-side capabilities and full-stack web experiences." },
    { n: "HTML / CSS", d: "The foundation behind the interfaces." },
    { n: "Tailwind CSS", d: "Rapid, consistent and maintainable interface styling." },
  ] },
  { group: "Backend", items: [
    { n: "Node.js", d: "Backend services and API development." },
    { n: "Express.js", d: "REST APIs, middleware and service architecture." },
    { n: "Spring Boot", d: "Enterprise backend services and Java-based application development." },
    { n: "REST APIs", d: "Designing communication layers between products and services." },
  ] },
  { group: "Data", items: [
    { n: "MongoDB", d: "Document-oriented application data and aggregation." },
    { n: "PostgreSQL", d: "Relational application data and structured backend systems." },
    { n: "MySQL", d: "Application databases and project development." },
    { n: "Redis", d: "Caching, fast-access data and backend infrastructure." },
    { n: "Oracle", d: "Enterprise database environments." },
  ] },
  { group: "Infrastructure", items: [{ n: "AWS" }, { n: "Docker" }, { n: "Jenkins" }, { n: "CI/CD" }, { n: "Git / Bitbucket" }] },
  { group: "AI", items: [{ n: "AI / ML" }, { n: "LLM APIs" }, { n: "Prompt Engineering" }, { n: "AI-assisted Development" }] },
];

export const areas = ["Full-stack development", "Backend engineering", "REST API development", "Authentication & RBAC", "Database design", "Caching", "CI/CD", "Automation", "System architecture", "Product engineering", "AI-assisted development"];
