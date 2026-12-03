import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { getProjectRoutes } from "./lib/routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const SITE_URL = "https://www.ayush.info";

const escapeXml = (value) => value.replace(/&/g, "&amp;");

// Google only trusts <lastmod> when it matches real changes, and ignores
// <changefreq>/<priority> entirely. So lastmod = last commit touching the
// page's source; if git history isn't available (shallow or missing clone on
// the build host), it's omitted rather than faked.
const git = (args) =>
  execFileSync("git", args, {
    cwd: rootDir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();

function lastCommitDate(sources) {
  try {
    if (git(["rev-parse", "--is-shallow-repository"]) !== "false") return null;
    return git(["log", "-1", "--format=%cs", "--", ...sources]) || null;
  } catch {
    return null;
  }
}

const PROJECT_SOURCES = ["src/utils/ProjectList.js", "src/pages/ProjectDetail.jsx"];

const staticRoutes = [
  {
    loc: "/",
    sources: [
      "src/pages/Home.jsx",
      "src/components/home",
      "src/components/experience",
      "src/utils/ProjectList.js",
    ],
  },
  { loc: "/about", sources: ["src/pages/About.jsx", "src/components/about"] },
  { loc: "/projects", sources: ["src/pages/Projects.jsx", ...PROJECT_SOURCES] },
];

const projectRoutes = getProjectRoutes().map((loc) => ({
  loc,
  sources: PROJECT_SOURCES,
}));

const allRoutes = [...staticRoutes, ...projectRoutes];

const urlEntries = allRoutes
  .map(({ loc, sources }) => {
    const lastmod = lastCommitDate(sources);
    return `  <url>
    <loc>${escapeXml(SITE_URL + loc)}</loc>${
      lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""
    }
  </url>`;
  })
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

// Renamed from sitemap.xml: Search Console was erroring on repeated
// submissions of the old URL, so this ships as a fresh endpoint instead of
// fighting whatever Google cached for the old one.
const SITEMAP_FILENAME = "sitemap-v2.xml";
const outPath = path.join(rootDir, "public", SITEMAP_FILENAME);
fs.writeFileSync(outPath, sitemap);

console.log(
  `generate-sitemap: wrote ${allRoutes.length} URLs (${staticRoutes.length} static, ${projectRoutes.length} projects) to public/${SITEMAP_FILENAME}`
);
