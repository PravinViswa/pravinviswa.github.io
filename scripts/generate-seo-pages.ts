import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  getCanonicalUrl,
  getPersonStructuredData,
  seoPages,
  shareImage,
  SITE_URL,
} from "../src/data/seo";

const root = process.cwd();
const output = path.join(root, "dist");
const template = await readFile(path.join(output, "index.html"), "utf8");

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

const upsertMeta = (html: string, attribute: "name" | "property", key: string, value: string) => {
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  const pattern = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, "i");
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `  ${tag}\n  </head>`);
};

const setCanonical = (html: string, url: string) => {
  const tag = `<link rel="canonical" href="${url}" />`;
  const pattern = /<link\s+rel="canonical"[^>]*>/i;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `  ${tag}\n  </head>`);
};

const makePage = (page: (typeof seoPages)[number]) => {
  const canonical = getCanonicalUrl(page.path);
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  html = upsertMeta(html, "name", "description", page.description);
  html = upsertMeta(html, "property", "og:title", page.title);
  html = upsertMeta(html, "property", "og:description", page.description);
  html = upsertMeta(html, "property", "og:url", canonical);
  html = upsertMeta(html, "property", "og:image", shareImage);
  html = upsertMeta(html, "name", "twitter:title", page.title);
  html = upsertMeta(html, "name", "twitter:description", page.description);
  html = upsertMeta(html, "name", "twitter:image", shareImage);
  html = upsertMeta(html, "name", "twitter:url", canonical);
  html = setCanonical(html, canonical);

  if (page.noindex) {
    html = upsertMeta(html, "name", "robots", "noindex,follow");
  } else {
    html = html.replace(/\s*<meta\s+name="robots"[^>]*>/i, "");
  }

  const structuredData = /<script type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (page.path === "/") {
    html = html.replace(
      structuredData,
      `<script type="application/ld+json">${JSON.stringify(getPersonStructuredData())}</script>`,
    );
  } else {
    html = html.replace(structuredData, "");
  }

  const links = seoPages
    .filter((item) => !item.noindex && item.path !== page.path)
    .map((item) => `<li><a href="${getCanonicalUrl(item.path)}">${escapeHtml(item.heading)}</a></li>`)
    .join("") + `<li><a href="${SITE_URL}/resume/">Resume</a></li>`;
  const fallback = `<main style="min-height:100vh;padding:clamp(2rem,8vw,7rem);background:#0a0a0c;color:#e8e5de;font-family:system-ui,sans-serif"><a href="${SITE_URL}/" style="color:#e8e5de">Pravin Viswa</a><h1 style="margin-top:3rem">${escapeHtml(page.heading)}</h1><p>${escapeHtml(page.description)}</p><nav aria-label="Portfolio pages"><ul>${links}</ul></nav></main>`;
  const rootMarkup = '<div id="root"></div>';
  if (!html.includes(rootMarkup)) throw new Error("Could not find the app root in the built HTML.");
  return html.replace(rootMarkup, `<div id="root">${fallback}</div>`);
};

for (const page of seoPages) {
  if (page.path === "/") {
    await writeFile(path.join(output, "index.html"), makePage(page));
    continue;
  }
  const routeDirectory = path.join(output, ...page.path.slice(1).split("/"));
  await mkdir(routeDirectory, { recursive: true });
  await writeFile(path.join(routeDirectory, "index.html"), makePage(page));
}

await mkdir(path.join(output, "resume"), { recursive: true });
await copyFile(
  path.join(root, "resume", "index.html"),
  path.join(output, "resume", "index.html"),
);
await mkdir(path.join(output, "assets"), { recursive: true });
await copyFile(
  path.join(root, "assets", "Resume_PV.pdf"),
  path.join(output, "assets", "Resume_PV.pdf"),
);

const indexableUrls = [
  ...seoPages.filter((page) => !page.noindex).map((page) => getCanonicalUrl(page.path)),
  `${SITE_URL}/resume/`,
  `${SITE_URL}/assets/Resume_PV.pdf`,
];
const urlEntries = indexableUrls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
await writeFile(path.join(output, "sitemap.xml"), sitemap);
await writeFile(
  path.join(output, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);
