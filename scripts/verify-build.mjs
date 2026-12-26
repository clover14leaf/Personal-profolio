import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { absoluteUrl, normalizeBase, publicSiteUrl, withBase } from "./site-base.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const site = JSON.parse(readFileSync(resolve(root, "src/data/site.json"), "utf8"));
const siteBase = normalizeBase();
const siteUrl = publicSiteUrl(site.siteUrl);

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
  return (
    home.includes(withBase(`/labs/${id}/index.html`, siteBase)) ||
    home.includes(withBase(`/labs/${id}/`, siteBase))
  );
}

function assertNoUnprefixedRootPaths(html, pageLabel) {
  const attrs = [...html.matchAll(/\s(?:href|src|data-full|content)="(\/[^"]*)"/g)].map((match) => match[1]);
  for (const url of attrs) {
    if (url.startsWith("//")) continue;
    if (siteUrl && url.startsWith(siteUrl)) continue;
    if (siteBase !== "/" && !url.startsWith(siteBase)) {
      fail(`${pageLabel} has a root-relative path that ignores SITE_BASE: ${url}`);
    }
    if (siteBase === "/" && (url.startsWith("/Personal-profolio/") || url.startsWith("/Personal-portfolio/"))) {
      fail(`${pageLabel} unexpectedly includes the GitHub Pages base path: ${url}`);
    }
  }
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
  const badgeSrc = withBase(badge.image, siteBase);
  if (!home.includes(badgeSrc)) fail(`Missing local badge image ${badgeSrc}`);
  if (!existsSync(resolve(dist, badge.image.replace(/^\//, "")))) {
    fail(`Built badge image missing: ${badge.image}`);
  }
}

if (!home.includes('rel="noopener noreferrer"')) fail("External links must use rel=noopener noreferrer");
if (home.includes("<script>") && !home.includes('type="module"')) fail("Unexpected inline script on home page");
if (!home.includes('id="doc-viewer"')) fail("Home page is missing the original document viewer");
if (!home.includes("Read-only original document · Original work by Caleb Lee")) {
  fail("Home page viewer is missing the read-only original document header");
}

function originalDocPages(labId) {
  const dir = resolve(root, "public/assets/original-docs", labId);
  if (!existsSync(dir)) fail(`Missing original document pages for ${labId}`);
  return readdirSync(dir)
    .filter((name) => /^page-\d+\.jpe?g$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function assertOriginalDocMarkup(html, labId, pageLabel) {
  const pages = originalDocPages(labId);
  if (!pages.length) fail(`${labId} has no original document pages`);
  if (!html.includes(`data-open-doc="${labId}"`)) {
    fail(`${pageLabel} is missing the original document button for ${labId}`);
  }
  if (!html.includes("View-only lab guide · Original work by Caleb Lee")) {
    fail(`${pageLabel} is missing the view-only notice`);
  }
  if (!html.includes("View original doc")) {
    fail(`${pageLabel} is missing the original document cue`);
  }
  if (!html.includes(`id="doc-pages-${labId}"`)) {
    fail(`${pageLabel} is missing original document pages for ${labId}`);
  }
  for (const [index, fileName] of pages.entries()) {
    const src = withBase(`/assets/original-docs/${labId}/${fileName}`, siteBase);
    if (!html.includes(src)) fail(`${pageLabel} is missing original document image ${src}`);
    const built = resolve(dist, "assets/original-docs", labId, fileName);
    if (!existsSync(built)) fail(`Built original document page missing: ${src}`);
    const pageNumber = index + 1;
    if (!html.includes(`Page ${pageNumber} of ${pages.length}`)) {
      fail(`${pageLabel} is missing page number ${pageNumber} of ${pages.length} for ${labId}`);
    }
  }
  if (html.includes(".docx") || html.includes(".pdf") || html.includes("/labs/source/") || html.includes("Download original lab notes")) {
    fail(`${pageLabel} still exposes a downloadable source file`);
  }
}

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
      const publicSrc = `/labs/${match[1].replace(/^\.\//, "")}`;
      const src = withBase(publicSrc, siteBase);
      if (!html.includes(src)) fail(`Lab ${item.id} is missing image ${src}`);
      const file = resolve(dist, publicSrc.replace(/^\//, ""));
      if (!existsSync(file)) fail(`Built lab image missing: ${src}`);
      imageTotal += 1;
    }

    if (!html.includes('class="toc"')) fail(`Lab ${item.id} is missing a table of contents`);
    if (!html.includes("copy-btn")) fail(`Lab ${item.id} is missing copyable code blocks`);
    if (!html.includes('id="doc-viewer"')) fail(`Lab ${item.id} is missing the original document viewer`);
    if (!html.includes("Read-only original document · Original work by Caleb Lee")) {
      fail(`Lab ${item.id} viewer is missing the read-only original document header`);
    }
    if (!html.includes('draggable="false"')) fail(`Lab ${item.id} original document pages must be non-draggable`);
    if (!html.includes('loading="lazy"')) fail(`Lab ${item.id} original document pages must lazy-load`);
    assertOriginalDocMarkup(html, item.id, `Lab ${item.id}`);
    assertOriginalDocMarkup(home, item.id, "Home page");
    if (html.includes("<figcaption>Lab Figure")) {
      fail(`Lab ${item.id} still renders Lab Figure captions`);
    }
    if (!html.includes('class="lab-cover"')) fail(`Lab ${item.id} is missing the cover header`);
    if (!html.includes('class="cisco-logo"')) fail(`Lab ${item.id} is missing the small Cisco logo`);
    if (!html.includes('class="lab-cover-footer"')) fail(`Lab ${item.id} is missing the bottom-right Cisco logo row`);
  }
}

if (imageTotal !== 46) fail(`Expected 46 lab images in pages, found ${imageTotal}`);

if (existsSync(resolve(dist, "labs/docs"))) fail("dist/labs/docs should not be published");
if (existsSync(resolve(dist, "labs/source"))) fail("dist/labs/source should not be published");

function walkFiles(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) walkFiles(path, files);
    else files.push(path);
  }
  return files;
}

for (const file of walkFiles(dist)) {
  if (/\.(docx|pdf)$/i.test(file)) fail(`Downloadable document published: ${file}`);
}

if (!home.includes("Teen Volunteer at Newport Way Library")) fail("About highlights are missing the library volunteer line");
if (home.includes("FASCA")) fail("About section still mentions FASCA");
if (!home.includes("Newport High School Cross-Country Team (2026)")) fail("Cross-country highlight is missing the 2026 year");
if (!home.includes("Newport High School Orchestra (since 9th grade — currently in Sinfonia)")) {
  fail("Orchestra highlight is missing");
}
if (!home.includes("actively looking for internship opportunities")) fail("Bio is missing the internship line");
if (home.includes("CCNP certified") || home.includes("CCNP-certified")) fail("Copy incorrectly claims CCNP certification");

for (const file of ["robots.txt", "sitemap.xml", "_headers", "favicon.svg", "og.jpg"]) {
  if (!existsSync(resolve(dist, file))) fail(`Missing ${file} in dist`);
}

const robots = read(resolve(dist, "robots.txt"));
const sitemap = read(resolve(dist, "sitemap.xml"));
const expectedSitemap = absoluteUrl("/sitemap.xml", siteUrl, siteBase);
if (!robots.includes(`Sitemap: ${expectedSitemap}`)) {
  fail(`robots.txt is missing Sitemap: ${expectedSitemap}`);
}
if (!sitemap.includes(absoluteUrl("/", siteUrl, siteBase))) {
  fail("sitemap.xml is missing the home URL");
}
for (const id of site.sections.find((section) => section.id === "networking").items.map((item) => item.id)) {
  if (!sitemap.includes(absoluteUrl(`/labs/${id}/`, siteUrl, siteBase))) {
    fail(`sitemap.xml is missing lab ${id}`);
  }
}

if (!home.includes(withBase("/favicon.svg", siteBase))) fail("Home page favicon is not base-aware");
if (!home.includes(withBase("/index.html", siteBase))) fail("Home page is missing a base-aware home link");
if (existsSync(resolve(dist, "og.jpg")) && !home.includes(siteUrl ? `${siteUrl}/og.jpg` : withBase("/og.jpg", siteBase))) {
  fail("Home page OG image is not base-aware");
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
const builtHtml = [
  ["home", home],
  ["404", read(resolve(dist, "404.html"))],
  ...labIds.map((id) => [id, read(resolve(dist, "labs", id, "index.html"))]),
];
for (const [label, html] of builtHtml) {
  if (/<script(?![^>]*src=)/i.test(html)) fail("Inline script found");
  if (html.includes("javascript:")) fail("javascript: URL found");
  assertNoUnprefixedRootPaths(html, label);
  if (!html.includes(withBase("/favicon.svg", siteBase))) fail(`${label} favicon is not base-aware`);
}

console.log(`Build verification passed for SITE_BASE=${siteBase}: home, 3 full labs, 46 images, original document pages, 3 badges, headers, and SEO files.`);

