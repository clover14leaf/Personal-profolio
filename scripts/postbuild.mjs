import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { absoluteUrl, normalizeBase, publicSiteUrl } from "./site-base.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const site = JSON.parse(readFileSync(resolve(root, "src/data/site.json"), "utf8"));
const siteBase = normalizeBase();
const siteUrl = publicSiteUrl(site.siteUrl);

function canonicalFor(filePath) {
  if (filePath.endsWith("/index.html") && filePath.includes("/labs/")) {
    const id = filePath.split("/labs/")[1].split("/")[0];
    return absoluteUrl(`/labs/${id}/`, siteUrl, siteBase);
  }
  if (filePath.endsWith("/404.html")) return absoluteUrl("/404.html", siteUrl, siteBase);
  return absoluteUrl("/", siteUrl, siteBase);
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

if (!existsSync(dist)) {
  throw new Error("dist/ is missing");
}

const assetsDir = resolve(dist, "assets");
if (existsSync(assetsDir)) {
  for (const name of readdirSync(assetsDir)) {
    if (name.endsWith(".html")) unlinkSync(resolve(assetsDir, name));
  }
}

for (const file of walk(dist).filter((path) => path.endsWith(".html"))) {
  let html = readFileSync(file, "utf8");
  const canonical = canonicalFor(file.replaceAll("\\", "/"));
  html = html.replace(
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${canonical}">`,
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${canonical}">`,
  );
  if (siteUrl) {
    html = html.replace(
      /<meta property="og:image" content="[^"]*">/,
      `<meta property="og:image" content="${siteUrl}/og.jpg">`,
    );
  }
  writeFileSync(file, html);
}

console.log("Post-build SEO cleanup complete");
