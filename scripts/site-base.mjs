export function normalizeBase(value = process.env.SITE_BASE || "/") {
  let base = String(value ?? "/").trim() || "/";
  if (!base.startsWith("/")) base = `/${base}`;
  if (!base.endsWith("/")) base = `${base}/`;
  return base.replace(/\/{2,}/g, "/");
}

export function withBase(path = "/", base = normalizeBase()) {
  if (!path || path === "/") return base;
  if (path.startsWith("#")) return path;
  if (/^https:\/\//i.test(path)) return path;

  const hashIndex = path.indexOf("#");
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const pathname = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const clean = pathname.replace(/^\//, "");
  return `${base}${clean}${hash}`;
}

export function publicSiteUrl(fallback = "") {
  return String(process.env.SITE_URL || fallback || "").replace(/\/$/, "");
}

export function absoluteUrl(path, siteUrl, base = normalizeBase()) {
  const rooted = path.startsWith("/") ? path : `/${path}`;
  if (siteUrl) {
    if (rooted === "/") return `${siteUrl}/`;
    return `${siteUrl}${rooted}`;
  }
  return withBase(rooted, base);
}
