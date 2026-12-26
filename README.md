# Caleb Lee · Personal Portfolio

A static, $0 portfolio for Caleb Lee. There is no backend, database, client-side secret, or third-party tracking script. Pages are generated from a modular content registry and unabridged lab Markdown files.

## Local development

```bash
npm install
npm run dev
```

The generator writes `index.html`, lab pages, `robots.txt`, and `sitemap.xml`, then Vite serves the site.

```bash
npm run build
npm run preview
```

`npm run build` also checks that every original lab line, all 46 lab images, the original document page renders, the three Credly badges, and the security files are present.

## Modular content registry

Navigation, sections, labs, and certificates are driven by [`src/data/site.json`](src/data/site.json).

### Add a new lab

1. Write the full lab guide as Markdown, for example `src/content/labs/cloud-vpc-lab.md`. Keep every step, command, and verification note. Do not abridge.
2. Put screenshots in reading order under `public/labs/images/cloud-vpc-lab/` (`image1.png`, `image2.png`, …).
3. Reference those images from the Markdown as `![Lab Figure 1](images/cloud-vpc-lab/image1.png)`.
4. Add one item to the matching section in `src/data/site.json`:

```json
{
  "id": "cloud-vpc-lab",
  "title": "Cloud VPC Lab",
  "category": "Cloud Networking",
  "tags": ["VPC", "Subnets"],
  "summary": "One-paragraph overview for the card.",
  "keyWork": ["First concrete task.", "Second concrete task."],
  "takeaway": "What the lab taught.",
  "displayMode": "full-unabridged",
  "markdown": "src/content/labs/cloud-vpc-lab.md",
  "imagesDir": "public/labs/images/cloud-vpc-lab",
  "imageCount": 4
}
```

5. Run `npm run build`. The generator creates `/labs/cloud-vpc-lab/` with a sticky table of contents, copyable command blocks, and click-to-zoom figures.

The same steps work for a cybersecurity lab, a CTF write-up, or any other `kind: "labs"` section.

### Add a new section

Append one object to `sections` in `src/data/site.json`. Navigation is built from that list automatically.

```json
{
  "id": "cloud",
  "title": "Cloud",
  "navLabel": "Cloud",
  "status": "coming-soon",
  "kind": "labs",
  "description": "Cloud labs coming soon.",
  "comingSoon": "Cloud labs coming soon.",
  "items": []
}
```

When the first lab is ready, set `"status": "active"` and add the lab item. A `coming-soon` section, or an active labs section with an empty `items` list, renders the starter empty state.

Supported `kind` values:

- `about` — hero, bio, highlights, and the GitHub link
- `labs` — overview cards that open full unabridged lab pages
- `certificates` — Credly badges and the Credly profile link

The Credly profile URL belongs only in the Certificates section. The header and hero keep the GitHub link only.

## Labs

The three networking labs are published in full:

- `src/content/labs/ccnp-multi-area-ospf.md`
- `src/content/labs/ccnp-bgp-redistribution.md`
- `src/content/labs/local-lan-ai-hosting.md`

Each lab page keeps the original wording so a reader can reproduce the topology, commands, troubleshooting, and verification output. Images live in `public/labs/images/<slug>/` and are served from this origin.

The original Word lab guides are published as read-only JPEG page renders under `public/assets/original-docs/<slug>/`. The **View-only lab guide · Original work by Caleb Lee** button on each lab card and lab page opens a built-in viewer for those pages. The site does not host or link `.docx` or `.pdf` source files.

## Certificates

Verified badge metadata is stored in `src/data/credly-badges.json` and mirrored in the Certificates section of `src/data/site.json`. Badge images are downloaded into `public/badges/` so the site does not depend on a third-party image host at runtime. Each badge still links to its official Credly verification page.

## Security

This is a static site. Markdown is escaped before render, so raw HTML in a lab file cannot execute. External links use `rel="noopener noreferrer"`.

Security headers are declared in:

- `public/_headers` for Netlify / Cloudflare Pages
- `vercel.json` for Vercel
- a Content-Security-Policy meta tag on every page
- the Vite dev and preview servers

Policy highlights:

- `Content-Security-Policy` with `img-src 'self' data: https://images.credly.com`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

Fonts are system stacks only. No Google Fonts or analytics snippets are loaded.

## SEO

Every page has a title, meta description, and Open Graph tags. `public/robots.txt` and `public/sitemap.xml` are generated on each build. Set `SITE_URL` to the public origin, including the repository path on GitHub Pages, so the sitemap uses absolute links.

## Base path

`SITE_BASE` defaults to `/` for root-domain hosts such as Cloudflare Pages, Vercel, or a custom domain. GitHub Pages project sites need the repository path:

```bash
SITE_BASE=/Personal-portfolio/ SITE_URL=https://clover14leaf.github.io/Personal-portfolio npm run build
```

`SITE_BASE` is normalized to start and end with `/`. Internal links, images, badges, the favicon, `robots.txt`, and `sitemap.xml` all follow that base.

## Deploy

Any static host can serve the `dist/` folder produced by `npm run build`.

GitHub Pages is deployed by [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) on pushes to `main`. The workflow uses the current repository name for `SITE_BASE` and `SITE_URL`. After the repository is renamed to `Personal-portfolio`, the published site is `https://clover14leaf.github.io/Personal-portfolio/`.