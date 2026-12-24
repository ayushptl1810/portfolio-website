import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getAllRoutes } from "./lib/routes.js";
import { getProjects } from "./lib/projects.js";
import { PROJECT_OVERVIEWS } from "../src/utils/projectOverviews.js";
import { loadManifest, resolveAssetUrl } from "./lib/manifest.js";
import {
  SITE_URL,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  HOME_H1,
  PERSON_SCHEMA,
  WEBSITE_SCHEMA,
  PROFILE_PAGE_SCHEMA,
  STATIC_PAGE_META,
  buildProjectSchema,
} from "../src/utils/seoDefaults.js";
import {
  EXPERIENCE,
  ACHIEVEMENTS,
} from "../src/components/experience/experienceTimelineData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toJsonLdScript(schema) {
  // Guard against a "</script>" sequence inside stringified data (e.g. a
  // description containing that literal text) closing the tag early.
  const json = JSON.stringify(schema).replace(/<\//g, "<\\/");
  return `<script type="application/ld+json">${json}</script>`;
}

function setMetaContent(html, attr, attrValue, newContent) {
  const re = new RegExp(
    `(<meta[^>]*${attr}="${attrValue}"[^>]*content=")[^"]*(")`,
    "i"
  );
  if (!re.test(html)) {
    throw new Error(
      `prerender: expected <meta ${attr}="${attrValue}"> in base dist/index.html but didn't find it.`
    );
  }
  return html.replace(re, `$1${escapeHtml(newContent)}$2`);
}

function setLinkHref(html, rel, newHref) {
  const re = new RegExp(`(<link[^>]*rel="${rel}"[^>]*href=")[^"]*(")`, "i");
  if (!re.test(html)) {
    throw new Error(
      `prerender: expected <link rel="${rel}"> in base dist/index.html but didn't find it.`
    );
  }
  return html.replace(re, `$1${escapeHtml(newHref)}$2`);
}

function setTitle(html, newTitle) {
  return html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(newTitle)}</title>`
  );
}

function injectBeforeHeadClose(html, markup) {
  return html.replace("</head>", `${markup}</head>`);
}

// The fallback below is the real page content in plain HTML. React replaces
// it on load, but crawlers that don't run JS (GPTBot, ClaudeBot,
// PerplexityBot...) only ever see this, so it carries the facts and links.
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
];

const anchor = ({ href, label }) =>
  `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;

const section = (heading, items) =>
  items.length
    ? `<section><h2>${escapeHtml(heading)}</h2><ul>${items
        .map((item) => `<li>${item}</li>`)
        .join("")}</ul></section>`
    : "";

const formatMonth = (ym) => {
  const [year, month] = ym.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1)).toLocaleString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const experienceSection = () =>
  section(
    "Experience",
    EXPERIENCE.map(
      ({ org, role, start, end, desc }) =>
        `<strong>${escapeHtml(role)}</strong>, ${escapeHtml(org)} (${formatMonth(
          start
        )} – ${end ? formatMonth(end) : "Present"}). ${escapeHtml(desc)}`
    )
  );

const achievementsSection = () =>
  section(
    "Achievements & Publications",
    ACHIEVEMENTS.map(
      ({ event, result, venue, link, date, desc }) =>
        `<strong>${
          link ? anchor({ href: link, label: event }) : escapeHtml(event)
        }</strong>: ${escapeHtml(result)}${
          venue ? `, ${escapeHtml(venue)}` : ""
        } (${formatMonth(date)}). ${escapeHtml(desc)}`
    )
  );

const projectsSection = (projects) =>
  section(
    "Projects",
    projects.map(
      (p) =>
        `${anchor({ href: `/projects/${p.slug}`, label: p.name })}: ${escapeHtml(
          p.description
        )}`
    )
  );

const profilesSection = () =>
  section(
    "Profiles",
    PERSON_SCHEMA.sameAs.map((href) =>
      anchor({ href, label: new URL(href).hostname.replace(/^www\./, "") })
    )
  );

function renderFallbackContent({ h1, description, sections = [] }) {
  const nav = `<nav>${NAV_LINKS.map(anchor).join(" · ")}</nav>`;
  return `<div id="root"><main data-prerender>${nav}<h1>${escapeHtml(
    h1
  )}</h1><p>${escapeHtml(description)}</p>${sections.join("")}</main></div>`;
}

function buildRouteData({ manifest, projects }) {
  const projectBySlugAndBase = new Map();
  for (const project of projects) {
    projectBySlugAndBase.set(`/projects/${project.slug}`, project);
  }

  const staticMetaByRoute = {
    "/about": STATIC_PAGE_META.about,
    "/projects": STATIC_PAGE_META.projects,
  };

  return function getRouteData(route) {
    if (route === "/") {
      return {
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        image: DEFAULT_IMAGE,
        jsonLd: [PERSON_SCHEMA, WEBSITE_SCHEMA],
        fallback: renderFallbackContent({
          h1: HOME_H1,
          description: DEFAULT_DESCRIPTION,
          sections: [
            experienceSection(),
            achievementsSection(),
            profilesSection(),
          ],
        }),
      };
    }

    const project = projectBySlugAndBase.get(route);
    if (project) {
      const overview = PROJECT_OVERVIEWS[project.slug];
      if (!overview) {
        throw new Error(`prerender: no overview for "${project.slug}" in projectOverviews.js`);
      }
      const image = project.imageManifestKey
        ? `${SITE_URL}${resolveAssetUrl(manifest, project.imageManifestKey) ?? ""}`
        : DEFAULT_IMAGE;
      return {
        title: `${project.name} | Ayush Patel`,
        description: project.description,
        image: resolveAssetUrl(manifest, project.imageManifestKey)
          ? image
          : DEFAULT_IMAGE,
        jsonLd: [PERSON_SCHEMA, buildProjectSchema(project, route)],
        fallback: renderFallbackContent({
          h1: project.name,
          description: project.description,
          sections: [
            `<section><h2>Overview</h2>${overview
              .map((text) => `<p>${escapeHtml(text)}</p>`)
              .join("")}</section>`,
            section("Highlights", project.points.map(escapeHtml)),
            section("Tech Stack", project.tags.map(escapeHtml)),
            section(
              "Links",
              [
                project.github_url && {
                  href: project.github_url,
                  label: "Source Code",
                },
                project.deployed_url && {
                  href: project.deployed_url,
                  label: "Live Demo",
                },
                { href: "/projects", label: "All projects by Ayush Patel" },
              ]
                .filter(Boolean)
                .map(anchor)
            ),
          ],
        }),
      };
    }

    const staticMeta = staticMetaByRoute[route];
    if (staticMeta) {
      const isAbout = route === "/about";
      return {
        title: `${staticMeta.title} | Ayush Patel`,
        description: staticMeta.description,
        image: DEFAULT_IMAGE,
        jsonLd: [isAbout ? PROFILE_PAGE_SCHEMA : PERSON_SCHEMA],
        fallback: renderFallbackContent({
          h1: staticMeta.title,
          description: staticMeta.description,
          sections: isAbout
            ? [profilesSection()]
            : [projectsSection(projects)],
        }),
      };
    }

    throw new Error(`prerender: no metadata mapping found for route "${route}"`);
  };
}

function routeToOutputPath(route) {
  const trimmed = route.replace(/^\//, "");
  return trimmed === ""
    ? path.join(distDir, "index.html")
    : path.join(distDir, trimmed, "index.html");
}

function renderRouteHtml(baseHtml, route, data) {
  const canonicalUrl = `${SITE_URL}${route}`;
  let html = baseHtml;

  html = setTitle(html, data.title);
  html = setMetaContent(html, "name", "description", data.description);
  html = setLinkHref(html, "canonical", canonicalUrl);

  html = setMetaContent(html, "property", "og:title", data.title);
  html = setMetaContent(html, "property", "og:description", data.description);
  html = setMetaContent(html, "property", "og:url", canonicalUrl);
  html = setMetaContent(html, "property", "og:image", data.image);

  html = setMetaContent(html, "property", "twitter:title", data.title);
  html = setMetaContent(
    html,
    "property",
    "twitter:description",
    data.description
  );
  html = setMetaContent(html, "property", "twitter:url", canonicalUrl);
  html = setMetaContent(html, "property", "twitter:image", data.image);

  html = injectBeforeHeadClose(
    html,
    data.jsonLd.map(toJsonLdScript).join("")
  );

  html = html.replace('<div id="root"></div>', data.fallback);

  return html;
}

function main() {
  const baseIndexPath = path.join(distDir, "index.html");
  if (!fs.existsSync(baseIndexPath)) {
    throw new Error(
      "prerender: dist/index.html not found — run `vite build` before prerendering."
    );
  }

  const baseHtml = fs.readFileSync(baseIndexPath, "utf8");
  const manifest = loadManifest(rootDir);
  const projects = getProjects();
  const getRouteData = buildRouteData({ manifest, projects });
  const routes = getAllRoutes();

  console.log(`prerender: rendering ${routes.length} routes...`);

  for (const route of routes) {
    const data = getRouteData(route);
    const html = renderRouteHtml(baseHtml, route, data);
    const outPath = routeToOutputPath(route);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html);
    console.log(`  ✓ ${route}`);
  }
}

main();
