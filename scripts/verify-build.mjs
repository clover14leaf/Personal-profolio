import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const site = JSON.parse(readFileSync(resolve(root, "src/data/site.json"), "utf8"));

function fail(message) {
  throw new Error(message);
}

function read(path) {
  if (!existsSync(path)) fail(`Missing ${path}`);
  return readFileSync(path, "utf8");
}

function textContent(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

if (!existsSync(dist)) fail("dist/ is missing; run the production build first");

const home = read(resolve(dist, "index.html"));
const homeText = textContent(home);

function htmlHomeHasLabLink(id) {
  return home.includes(`/labs/${id}/index.html`) || home.includes(`/labs/${id}/`);
}

if (!home.includes(site.profile.name)) fail("Home page is missing the profile name");
if (!home.includes(site.profile.links.github)) fail("Home page is missing the GitHub link");
if (!home.includes("https://www.credly.com/users/caleb-lee.4eb0f2c6")) {
  fail("Certificates section is missing the Credly profile URL");
}
const headerHtml = home.slice(home.indexOf("<header"), home.indexOf("</header>"));
const heroHtml = home.slice(home.indexOf('id="about"'), home.indexOf('id="networking"'));
if (headerHtml.includes("credly.com") || heroHtml.includes("credly.com")) {
  fail("Credly profile link must not appear in the header or hero");
}
if (!home.includes("Currently building foundational cybersecurity skills")) {
  fail("Cybersecurity coming-soon copy is missing");
}

const credlyIndex = home.indexOf('id="certificates"');
const credlyLinkIndex = home.indexOf("https://www.credly.com/users/caleb-lee.4eb0f2c6");
if (credlyIndex === -1 || credlyLinkIndex < credlyIndex) {
  fail("Credly profile link must appear only inside the Certificates section");
}

for (const badge of site.sections.find((section) => section.id === "certificates").items) {
  if (!home.includes(badge.title)) fail(`Missing badge title ${badge.title}`);
  if (!home.includes(badge.badgeUrl)) fail(`Missing badge URL ${badge.badgeUrl}`);
  if (!home.includes(badge.image)) fail(`Missing local badge image ${badge.image}`);
  if (!existsSync(resolve(dist, badge.image.replace(/^\//, "")))) {
    fail(`Built badge image missing: ${badge.image}`);
  }
}

if (!home.includes('rel="noopener noreferrer"')) fail("External links must use rel=noopener noreferrer");
if (home.includes("<script>") && !home.includes('type="module"')) fail("Unexpected inline script on home page");

let imageTotal = 0;
for (const section of site.sections.filter((entry) => entry.kind === "labs")) {
  for (const item of section.items || []) {
    const pagePath = resolve(dist, "labs", item.id, "index.html");
    if (!htmlHomeHasLabLink(item.id)) {
      fail(`Home page is missing lab link for ${item.id}`);
    }
    const html = read(pagePath);
    const markdown = readFileSync(resolve(root, item.markdown), "utf8");
    const pageText = textContent(html);

    for (const line of markdown.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("![")) continue;
      const needle = trimmed.replace(/\s+/g, " ");
      if (!pageText.includes(needle)) {
        fail(`Lab ${item.id} is missing original line: ${trimmed.slice(0, 120)}`);
      }
    }

    const images = [...markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)];
    if (images.length !== item.imageCount) {
      fail(`Lab ${item.id} image count mismatch`);
    }
    for (const match of images) {
      const src = `/labs/${match[1].replace(/^\.\//, "")}`;
      if (!html.includes(src)) fail(`Lab ${item.id} is missing image ${src}`);
      const file = resolve(dist, src.replace(/^\//, ""));
      if (!existsSync(file)) fail(`Built lab image missing: ${src}`);
      imageTotal += 1;
    }

    if (!html.includes('class="toc"')) fail(`Lab ${item.id} is missing a table of contents`);
    if (!html.includes("copy-btn")) fail(`Lab ${item.id} is missing copyable code blocks`);
  }
}

if (imageTotal !== 46) fail(`Expected 46 lab images in pages, found ${imageTotal}`);

for (const file of ["robots.txt", "sitemap.xml", "_headers", "favicon.svg"]) {
  if (!existsSync(resolve(dist, file))) fail(`Missing ${file} in dist`);
}

const headers = read(resolve(dist, "_headers"));
for (const required of [
  "Content-Security-Policy",
  "X-Frame-Options: DENY",
  "X-Content-Type-Options: nosniff",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "Permissions-Policy: camera=(), microphone=(), geolocation=()",
]) {
  if (!headers.includes(required)) fail(`_headers missing ${required}`);
}

const labIds = site.sections
  .filter((section) => section.kind === "labs")
  .flatMap((section) => (section.items || []).map((item) => item.id));
const builtHtml = [home, ...labIds.map((id) => read(resolve(dist, "labs", id, "index.html")))];
for (const html of builtHtml) {
  if (/<script(?![^>]*src=)/i.test(html)) fail("Inline script found");
  if (html.includes("javascript:")) fail("javascript: URL found");
}

console.log("Build verification passed: home, 3 full labs, 46 images, 3 badges, headers, and SEO files.");
