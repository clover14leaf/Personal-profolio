import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { absoluteUrl, normalizeBase, publicSiteUrl, withBase } from "./site-base.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(resolve(root, "src/data/site.json"), "utf8"));
const siteBase = normalizeBase();
const siteUrl = publicSiteUrl(site.siteUrl);

const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://images.credly.com; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "section";
}

function formatDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function isExternalUrl(href) {
  return /^https:\/\//i.test(href);
}

function safeHref(href) {
  if (href.startsWith("#") || href.startsWith("./") || href.startsWith("../")) {
    return href;
  }
  if (href.startsWith("/")) {
    return withBase(href, siteBase);
  }
  if (isExternalUrl(href)) return href;
  return "#";
}

function externalLink(href, label, className = "") {
  const safe = safeHref(href);
  const cls = className ? ` class="${escapeHtml(className)}"` : "";
  if (!isExternalUrl(safe)) {
    return `<a${cls} href="${escapeHtml(safe)}">${escapeHtml(label)}</a>`;
  }
  return `<a${cls} href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
}

function navItems() {
  return site.sections.map((section) => ({
    id: section.id,
    label: section.navLabel || section.title,
    href: section.id === "about" ? withBase("/index.html#about", siteBase) : withBase(`/index.html#${section.id}`, siteBase),
  }));
}

const ORIGINAL_DOC_ICON = `<svg class="readonly-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7 3.5A1.5 1.5 0 0 1 8.5 2h6.086a1.5 1.5 0 0 1 1.06.44l3.914 3.914A1.5 1.5 0 0 1 20 7.414V20.5A1.5 1.5 0 0 1 18.5 22h-10A1.5 1.5 0 0 1 7 20.5v-17Zm8.5.56V7h2.94L15.5 4.06ZM9 11h6v1.4H9V11Zm0 3.2h6v1.4H9v-1.4Zm0 3.2h4.2V19H9v-1.6Z"/></svg>`;

function originalDocDir(labId) {
  return resolve(root, "public/assets/original-docs", labId);
}

function listOriginalDocPages(labId) {
  const dir = originalDocDir(labId);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /^page-\d+\.jpe?g$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function originalDocPageSrc(labId, fileName) {
  return withBase(`/assets/original-docs/${labId}/${fileName}`, siteBase);
}

function renderOriginalDocButton(labId) {
  const pages = listOriginalDocPages(labId);
  if (!pages.length) return "";
  return `<button class="readonly-pill" type="button" data-open-doc="${escapeHtml(labId)}" aria-haspopup="dialog" aria-controls="doc-viewer">
        ${ORIGINAL_DOC_ICON}
        <span class="readonly-label">View-only lab guide · Original work by Caleb Lee</span>
        <span class="readonly-cue">View original doc</span>
      </button>`;
}

function renderOriginalDocPages(labId) {
  const pages = listOriginalDocPages(labId);
  return pages
    .map((fileName, index) => {
      const src = originalDocPageSrc(labId, fileName);
      const filePath = resolve(originalDocDir(labId), fileName);
      const size = existsSync(filePath) ? readImageSize(filePath) : { width: 1190, height: 1540 };
      const pageNumber = index + 1;
      return `<figure class="doc-viewer-sheet" data-page="${pageNumber}">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(`Original document page ${pageNumber} of ${pages.length}`)}" width="${size.width}" height="${size.height}" loading="lazy" decoding="async" draggable="false">
          <figcaption>Page ${pageNumber} of ${pages.length}</figcaption>
        </figure>`;
    })
    .join("\n");
}

function renderDocViewer(labs) {
  const items = (labs || []).filter((item) => listOriginalDocPages(item.id).length);
  if (!items.length) return "";

  const templates = items
    .map((item) => {
      const count = listOriginalDocPages(item.id).length;
      return `<template id="doc-pages-${escapeHtml(item.id)}" data-lab-title="${escapeHtml(item.title)}" data-page-count="${count}">
        ${renderOriginalDocPages(item.id)}
      </template>`;
    })
    .join("\n");

  return `<div class="doc-viewer" id="doc-viewer" hidden role="dialog" aria-modal="true" aria-labelledby="doc-viewer-heading">
    <div class="doc-viewer-panel">
      <header class="doc-viewer-header">
        <div class="doc-viewer-heading">
          <p class="doc-viewer-kicker" id="doc-viewer-heading">Read-only original document · Original work by Caleb Lee</p>
          <p class="doc-viewer-lab" id="doc-viewer-lab"></p>
        </div>
        <p class="doc-viewer-status" id="doc-viewer-status">Page 1 of 1</p>
        <button class="doc-viewer-close" type="button">Close</button>
      </header>
      <div class="doc-viewer-scroll" id="doc-viewer-scroll" tabindex="0"></div>
    </div>
    ${templates}
  </div>`;
}

function networkingLabs() {
  return site.sections
    .filter((section) => section.kind === "labs")
    .flatMap((section) => section.items || []);
}

function layout({ title, description, canonicalPath, body, pageClass = "", docViewerLabs = [] }) {
  const canonical = siteUrl
    ? absoluteUrl(canonicalPath === "/" ? "/" : canonicalPath, siteUrl, siteBase)
    : withBase(canonicalPath === "/" ? "/index.html" : canonicalPath, siteBase);
  const ogImage = siteUrl ? `${siteUrl}/og.jpg` : withBase("/og.jpg", siteBase);
  const hasOg = existsSync(resolve(root, "public/og.jpg"));
  const ogTags = hasOg
    ? `
    <meta property="og:title" content="${escapeHtml(site.profile.name)}">
    <meta property="og:image" content="${escapeHtml(ogImage)}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">`
    : `
    <meta name="twitter:card" content="summary">`;

  const nav = navItems()
    .map(
      (item) =>
        `<a href="${escapeHtml(item.href)}" data-nav="${escapeHtml(item.id)}">${escapeHtml(item.label)}</a>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="${escapeHtml(site.profile.name)}">
  <meta name="robots" content="index, follow">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta http-equiv="X-Content-Type-Options" content="nosniff">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">${
    hasOg
      ? ogTags
      : `
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta name="twitter:card" content="summary">`
  }
  <link rel="icon" href="${escapeHtml(withBase("/favicon.svg", siteBase))}" type="image/svg+xml">
  <link rel="stylesheet" href="/src/styles.css">
  <script type="module" src="/src/main.ts"></script>
</head>
<body class="${escapeHtml(pageClass)}">
  <a class="skip-link" href="#content">Skip to content</a>
  <div class="sky" aria-hidden="true">
    <div class="stars stars-a"></div>
    <div class="stars stars-b"></div>
    <div class="stars stars-c"></div>
    <div class="horizon"></div>
  </div>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${escapeHtml(withBase("/index.html", siteBase))}">${escapeHtml(site.profile.name)}</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
      <nav id="site-nav" class="site-nav" aria-label="Primary">${nav}</nav>
    </div>
  </header>
  <main id="content">
    ${body}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <p>${escapeHtml(site.profile.name)} · ${escapeHtml(site.profile.location)}</p>
      <p>${externalLink(site.profile.links.github, "GitHub")}</p>
    </div>
  </footer>
  <div class="lightbox" id="lightbox" hidden>
    <button class="lightbox-close" type="button" aria-label="Close image">Close</button>
    <img alt="">
  </div>
  ${renderDocViewer(docViewerLabs)}
</body>
</html>
`;
}

function isImageLine(line) {
  return /^!\[[^\]]*\]\([^)]+\)$/.test(line.trim());
}

function parseImage(line) {
  const match = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (!match) return null;
  return { alt: match[1], src: match[2] };
}

function isHeadingLine(line) {
  const text = line.trim();
  if (!text || text.length > 96) return false;
  if (isImageLine(text)) return false;
  if (/https?:\/\//i.test(text) && text.length > 40) return false;
  if (/^[A-Za-z0-9._-]+\(/.test(text)) return false;
  if (/^show\s+/i.test(text)) return false;
  return /[:：]$/.test(text) || /^(Purpose|Background Information|Lab Summary|Conclusion|Steps for the Lab)$/i.test(text);
}

function headingLevel(text) {
  const value = text.replace(/[:：]$/, "");
  if (/^(Purpose|Background Information|Lab Summary|Configurations We Used|Problems and Solutions.*|Conclusion|Steps for the Lab|Main\/Important Commands.*|Network Diagram.*|Show Commands.*|Proof.*)$/i.test(value)) {
    return 2;
  }
  return 3;
}

function isCommandLine(line) {
  const text = line.trim();
  if (!text) return false;
  if (isImageLine(text) || isHeadingLine(text)) return false;
  if (/^[A-Za-z0-9._-]+(\([^)]+\))?[#>]\s*\S/.test(text)) return true;
  if (/^[A-Za-z0-9._-]+\(config/.test(text)) return true;
  if (/^show\s+\S/i.test(text)) return true;
  if (/^docker\s+\S/.test(text)) return true;
  if (/^ollama\b/.test(text)) return true;
  if (/^wsl\b/.test(text)) return true;
  return false;
}

function isConfigDumpStart(line) {
  return /^Building configuration/i.test(line.trim());
}

function isRouteOutputLine(line) {
  const text = line.trim();
  if (!text) return false;
  if (/is variably subnetted/i.test(text)) return true;
  if (/^via\s+/i.test(text)) return true;
  if (/Gateway of last resort/i.test(text)) return true;
  if (/^Codes:/i.test(text)) return true;
  if (/^[A-Z*][A-Z0-9* ]{0,8}\s+\S+/.test(text) && /(\d+\.\d+\.\d+\.\d+|:[0-9A-Fa-f:]+|\/\d+)/.test(text)) return true;
  return false;
}

function readImageSize(filePath) {
  const buf = readFileSync(filePath);
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset < buf.length - 8) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      const size = buf.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
      }
      offset += 2 + size;
    }
  }
  return { width: 1200, height: 800 };
}

function rewriteImageSrc(src, labId) {
  const cleaned = src.replace(/^\.\//, "");
  if (cleaned.startsWith("images/")) {
    return `/labs/${cleaned}`;
  }
  if (cleaned.startsWith("/")) return cleaned;
  return `/labs/images/${labId}/${basename(cleaned)}`;
}

function renderInline(text) {
  let html = escapeHtml(text);

  html = html.replace(
    /\b(docker run -d --gpus=all -v ollama:\/root\/\.ollama -p 11434:11434 --name ollama ollama\/ollama)\b/g,
    '<code class="inline-cmd">$1</code>',
  );
  html = html.replace(/\b(wsl [–-]install)\b/gi, '<code class="inline-cmd">$1</code>');
  html = html.replace(/(http:\/\/localhost:3000\/?)/g, '<code class="inline-cmd">$1</code>');
  html = html.replace(/\b(gemma4:26b)\b/g, '<code class="inline-cmd">$1</code>');

  return html;
}

function renderCodeBlock(lines, language) {
  const code = lines.join("\n");
  return `<figure class="code-block">
    <figcaption>
      <span>${escapeHtml(language)}</span>
      <button class="copy-btn" type="button" data-copy="${escapeHtml(code)}">Copy</button>
    </figcaption>
    <pre><code>${escapeHtml(code)}</code></pre>
  </figure>`;
}

function resolveLabImage(image, labId) {
  const publicSrc = rewriteImageSrc(image.src, labId);
  const src = withBase(publicSrc, siteBase);
  const filePath = resolve(root, "public", publicSrc.replace(/^\//, ""));
  const size = existsSync(filePath) ? readImageSize(filePath) : { width: 1200, height: 800 };
  return { src, size, publicSrc };
}

function renderLabFigure(image, labId) {
  const { src, size } = resolveLabImage(image, labId);
  return `<figure class="lab-figure">
        <button class="zoomable" type="button" data-full="${escapeHtml(src)}" data-alt="${escapeHtml(image.alt)}">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(image.alt)}" width="${size.width}" height="${size.height}" loading="lazy" decoding="async">
        </button>
      </figure>`;
}

function renderLabCover(cover, labId) {
  const logo = cover.logo ? resolveLabImage(cover.logo, labId) : null;
  const photo = cover.photo ? resolveLabImage(cover.photo, labId) : null;
  const extras = cover.extras
    .map((image) => renderLabFigure(image, labId))
    .join("\n");

  return `<header class="lab-cover">
        <div class="lab-cover-brand">
          ${cover.title ? `<p class="lab-cover-title">${escapeHtml(cover.title)}</p>` : ""}
          ${cover.byline ? `<p class="lab-cover-byline">${escapeHtml(cover.byline)}</p>` : ""}
        </div>
        ${
          photo
            ? `<figure class="lab-cover-photo">
          <button class="zoomable" type="button" data-full="${escapeHtml(photo.src)}" data-alt="${escapeHtml(cover.photo.alt)}">
            <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(cover.photo.alt)}" width="${photo.size.width}" height="${photo.size.height}" decoding="async">
          </button>
        </figure>`
            : ""
        }
        ${extras}
        ${
          logo
            ? `<div class="lab-cover-footer"><span class="cisco-logo-wrap"><img class="cisco-logo" src="${escapeHtml(logo.src)}" alt="Cisco Networking Academy" width="${logo.size.width}" height="${logo.size.height}"></span></div>`
            : ""
        }
      </header>`;
}

function renderLabMarkdown(markdown, labId) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const headings = [];
  const usedIds = new Map();
  const html = [];
  let i = 0;
  let sawTitle = false;
  let inCover = true;
  const cover = { title: "", byline: "", logo: null, photo: null, extras: [] };
  let codeMode = null;
  let codeBuffer = [];

  const flushCode = () => {
    if (!codeBuffer.length) return;
    const language =
      codeMode === "shell" ? "PowerShell / Docker" : codeMode === "route" ? "Verification output" : "Cisco IOS";
    html.push(renderCodeBlock(codeBuffer, language));
    codeBuffer = [];
    codeMode = null;
  };

  const uniqueId = (text) => {
    const base = slugify(text);
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count ? `${base}-${count + 1}` : base;
  };

  while (i < lines.length) {
    const raw = lines[i];
    const text = raw.trim();

    if (!text) {
      if (codeMode && codeBuffer.length) {
        const next = lines.slice(i + 1).find((line) => line.trim());
        const nextText = next ? next.trim() : "";
        const continueCode =
          nextText &&
          !isHeadingLine(nextText) &&
          !isImageLine(nextText) &&
          (codeMode === "config" ||
            codeMode === "route" ||
            isCommandLine(nextText) ||
            isRouteOutputLine(nextText) ||
            (codeMode === "config" && !isHeadingLine(nextText)));
        if (!continueCode) flushCode();
      }
      i += 1;
      continue;
    }

    if (isImageLine(text)) {
      flushCode();
      const image = parseImage(text);
      if (inCover) {
        const { size } = resolveLabImage(image, labId);
        if (!cover.logo && size.width <= 400 && size.height <= 280) cover.logo = image;
        else if (!cover.photo) cover.photo = image;
        else cover.extras.push(image);
      } else {
        html.push(renderLabFigure(image, labId));
      }
      i += 1;
      continue;
    }

    if (inCover && /^Purpose:?$/i.test(text)) {
      html.push(renderLabCover(cover, labId));
      inCover = false;
    }

    if (inCover) {
      if (/^By\s+/i.test(text)) cover.byline = text;
      else if (!cover.title) cover.title = text;
      else html.push(`<p>${renderInline(text)}</p>`);
      i += 1;
      continue;
    }

    if (isHeadingLine(text)) {
      flushCode();
      const label = text.replace(/[:：]$/, "");
      const id = uniqueId(label);
      const level = headingLevel(text);
      headings.push({ id, label, level });
      html.push(`<h${level} id="${escapeHtml(id)}">${escapeHtml(text)}</h${level}>`);
      if (/route/i.test(label) || /show commands/i.test(label) || /configurations we used/i.test(label)) {
        codeMode = /route/i.test(label) || /show commands/i.test(label) ? "route" : "config";
      }
      i += 1;
      continue;
    }

    if (!sawTitle && !isCommandLine(text) && text.length < 80 && !/[.!?]$/.test(text)) {
      flushCode();
      sawTitle = true;
      html.push(`<p class="lab-kicker">${escapeHtml(text)}</p>`);
      i += 1;
      continue;
    }

    if (isConfigDumpStart(text)) {
      if (codeMode !== "config") flushCode();
      codeMode = "config";
      codeBuffer.push(raw.replace(/\s+$/, ""));
      i += 1;
      continue;
    }

    if (codeMode === "config" || codeMode === "route") {
      codeBuffer.push(raw.replace(/\s+$/, ""));
      i += 1;
      continue;
    }

    if (isCommandLine(text) || isRouteOutputLine(text)) {
      const nextMode = isRouteOutputLine(text) || /^show\s+/i.test(text) ? "route" : /^(docker|ollama|wsl)\b/i.test(text) ? "shell" : "ios";
      if (codeMode && codeMode !== nextMode) flushCode();
      codeMode = nextMode;
      codeBuffer.push(raw.replace(/\s+$/, ""));
      i += 1;
      continue;
    }

    flushCode();
    html.push(`<p>${renderInline(text)}</p>`);
    const docker = text.match(/docker run -d --gpus=all -v ollama:\/root\/\.ollama -p 11434:11434 --name ollama ollama\/ollama/);
    if (docker) {
      html.push(renderCodeBlock([docker[0]], "PowerShell / Docker"));
    }
    if (/enter the command ollama\b/i.test(text)) {
      html.push(renderCodeBlock(["ollama"], "PowerShell / Docker"));
    }
    const wsl = text.match(/wsl [–-]install/i);
    if (wsl) {
      html.push(renderCodeBlock([wsl[0]], "PowerShell / Docker"));
    }
    i += 1;
  }

  if (inCover) html.unshift(renderLabCover(cover, labId));
  flushCode();
  return { html: html.join("\n"), headings };
}

function renderAbout() {
  const { profile } = site;
  const highlights = profile.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<section class="hero wrap" id="about">
    <p class="eyebrow">Personal portfolio</p>
    <h1>${escapeHtml(profile.name)}</h1>
    <p class="headline">${escapeHtml(profile.headline)}</p>
    <p class="location">${escapeHtml(profile.location)}</p>
    <p class="bio">${escapeHtml(profile.bio)}</p>
    <div class="hero-actions">
      ${externalLink(profile.links.github, "View GitHub", "btn btn-primary")}
      <a class="btn btn-ghost" href="${escapeHtml(withBase("/index.html#networking", siteBase))}">Explore labs</a>
    </div>
    <ul class="highlights">${highlights}</ul>
  </section>`;
}

function renderLabCards(section) {
  const items = section.items || [];
  if (section.status === "coming-soon" || items.length === 0) {
    const message = section.comingSoon || section.description;
    return `<section class="section wrap" id="${escapeHtml(section.id)}">
      <div class="section-head">
        <p class="eyebrow">Coming soon</p>
        <h2>${escapeHtml(section.title)}</h2>
        <p>${escapeHtml(message)}</p>
      </div>
      <div class="empty-card">
        <p>${escapeHtml(message)}</p>
      </div>
    </section>`;
  }

  const cards = items
    .map((item) => {
      const tags = (item.tags || []).map((tag) => `<li>${escapeHtml(tag)}</li>`).join("");
      const work = (item.keyWork || []).map((entry) => `<li>${escapeHtml(entry)}</li>`).join("");
      return `<article class="lab-card">
        <p class="card-kicker">${escapeHtml(item.category || "Lab")}</p>
        <h3><a href="${escapeHtml(withBase(`/labs/${item.id}/index.html`, siteBase))}">${escapeHtml(item.title)}</a></h3>
        <p>${escapeHtml(item.summary)}</p>
        <ul class="tag-list">${tags}</ul>
        <ul class="work-list">${work}</ul>
        <p class="takeaway">${escapeHtml(item.takeaway || "")}</p>
        <div class="lab-card-actions">
          <a class="btn btn-primary" href="${escapeHtml(withBase(`/labs/${item.id}/index.html`, siteBase))}">Open full lab guide</a>
          ${renderOriginalDocButton(item.id)}
        </div>
      </article>`;
    })
    .join("");

  return `<section class="section wrap" id="${escapeHtml(section.id)}">
    <div class="section-head">
      <p class="eyebrow">Active work</p>
      <h2>${escapeHtml(section.title)}</h2>
      <p>${escapeHtml(section.description || "")}</p>
    </div>
    <div class="card-grid">${cards}</div>
  </section>`;
}

function renderCertificates(section) {
  const badges = (section.items || [])
    .map((badge) => {
      const skills = (badge.skills || []).map((skill) => `<li>${escapeHtml(skill)}</li>`).join("");
      const localImage = withBase(badge.image || badge.imageUrl, siteBase);
      return `<article class="badge-card">
        <a class="badge-image" href="${escapeHtml(safeHref(badge.badgeUrl))}" target="_blank" rel="noopener noreferrer">
          <img src="${escapeHtml(localImage)}" alt="${escapeHtml(badge.title)} badge" width="180" height="180" loading="lazy" decoding="async">
        </a>
        <div>
          <p class="card-kicker">${escapeHtml(badge.issuer)}</p>
          <h3>${escapeHtml(badge.title)}</h3>
          <p class="issued">Issued ${escapeHtml(formatDate(badge.issuedAt))}</p>
          <p>${escapeHtml(badge.description)}</p>
          <ul class="tag-list">${skills}</ul>
          ${externalLink(badge.badgeUrl, "Verify on Credly", "btn btn-ghost")}
        </div>
      </article>`;
    })
    .join("");

  return `<section class="section wrap" id="${escapeHtml(section.id)}">
    <div class="section-head">
      <p class="eyebrow">Verified credentials</p>
      <h2>${escapeHtml(section.title)}</h2>
      <p>${escapeHtml(section.description || "")}</p>
      <p class="credly-profile">${externalLink(section.credlyProfileUrl, "View Caleb Lee on Credly", "btn btn-primary")}</p>
    </div>
    <div class="badge-grid">${badges}</div>
  </section>`;
}

function renderHome() {
  const parts = site.sections.map((section) => {
    if (section.kind === "about") return renderAbout();
    if (section.kind === "certificates") return renderCertificates(section);
    return renderLabCards(section);
  });

  return layout({
    title: site.seo.title,
    description: site.seo.description,
    canonicalPath: "/",
    pageClass: "page-home",
    body: parts.join("\n"),
    docViewerLabs: networkingLabs(),
  });
}

function renderLabPage(section, item) {
  const markdownPath = resolve(root, item.markdown);
  const markdown = readFileSync(markdownPath, "utf8");
  const rendered = renderLabMarkdown(markdown, item.id);
  const toc = rendered.headings
    .map(
      (heading) =>
        `<a class="toc-l${heading.level}" href="#${escapeHtml(heading.id)}">${escapeHtml(heading.label)}</a>`,
    )
    .join("");

  const body = `<article class="lab-page wrap">
    <p class="crumb"><a href="${escapeHtml(withBase(`/index.html#${section.id}`, siteBase))}">${escapeHtml(section.title)}</a></p>
    <header class="lab-hero">
      <p class="eyebrow">${escapeHtml(item.category || "Lab")}</p>
      <h1>${escapeHtml(item.title)}</h1>
      <p>${escapeHtml(item.summary)}</p>
      <p class="lab-note">This page publishes the original lab guide in full, including every command, configuration, troubleshooting note, and verification screenshot.</p>
      ${renderOriginalDocButton(item.id)}
    </header>
    <div class="lab-layout">
      <aside class="toc" aria-label="Lab contents">
        <p class="toc-title">On this page</p>
        <nav>${toc}</nav>
      </aside>
      <div class="lab-body">
        ${rendered.html}
      </div>
    </div>
  </article>`;

  return {
    html: layout({
      title: `${item.title} · ${site.profile.name}`,
      description: item.summary,
      canonicalPath: `/labs/${item.id}/index.html`,
      pageClass: "page-lab",
      body,
      docViewerLabs: [item],
    }),
    markdown,
    headings: rendered.headings,
  };
}

function writeSitemap(paths) {
  const urls = paths
    .map((path) => {
      const loc = absoluteUrl(path, siteUrl, siteBase);
      return `  <url><loc>${escapeHtml(loc)}</loc></url>`;
    })
    .join("\n");
  writeFileSync(
    resolve(root, "public/sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  const sitemapLine = `Sitemap: ${absoluteUrl("/sitemap.xml", siteUrl, siteBase)}`;
  writeFileSync(resolve(root, "public/robots.txt"), `User-agent: *\nAllow: /\n${sitemapLine}\n`);
}

function assertLabIntegrity(item, markdown) {
  const imagesDir = resolve(root, item.imagesDir);
  if (!existsSync(imagesDir)) {
    throw new Error(`Missing images directory for ${item.id}: ${item.imagesDir}`);
  }
  const files = readdirSync(imagesDir).filter((name) => !name.startsWith("."));
  if (files.length !== item.imageCount) {
    throw new Error(`${item.id} expected ${item.imageCount} images, found ${files.length}`);
  }
  const refs = [...markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]);
  if (refs.length !== item.imageCount) {
    throw new Error(`${item.id} markdown references ${refs.length} images, expected ${item.imageCount}`);
  }
  for (const ref of refs) {
    const file = resolve(root, "public/labs", ref.replace(/^images\//, "images/"));
    const alt = resolve(root, "public/labs/images", item.id, basename(ref));
    if (!existsSync(file) && !existsSync(alt)) {
      throw new Error(`Missing image for ${item.id}: ${ref}`);
    }
  }
  const originalPages = listOriginalDocPages(item.id);
  if (!originalPages.length) {
    throw new Error(`Missing original document pages for ${item.id}`);
  }
}

function main() {
  const paths = ["/"];
  writeFileSync(resolve(root, "index.html"), renderHome());

  for (const section of site.sections) {
    if (section.kind !== "labs") continue;
    for (const item of section.items || []) {
      const markdown = readFileSync(resolve(root, item.markdown), "utf8");
      assertLabIntegrity(item, markdown);
      const page = renderLabPage(section, item);
      const outDir = resolve(root, "labs", item.id);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(resolve(outDir, "index.html"), page.html);
      paths.push(`/labs/${item.id}/`);
    }
  }

  writeFileSync(
    resolve(root, "404.html"),
    layout({
      title: `Page not found · ${site.profile.name}`,
      description: site.seo.description,
      canonicalPath: "/404.html",
      pageClass: "page-home",
      body: `<section class="section wrap"><h1>Page not found</h1><p>The page you requested is not part of this portfolio.</p><p><a class="btn btn-primary" href="${escapeHtml(withBase("/index.html", siteBase))}">Return home</a></p></section>`,
    }),
  );

  writeSitemap(paths);
  console.log(`Generated home, ${paths.length - 1} lab pages, sitemap, and robots.txt`);
}

main();
