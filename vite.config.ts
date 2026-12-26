import { defineConfig, type Plugin } from "vite";
import { readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { normalizeBase } from "./scripts/site-base.mjs";

const securityHeaders = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://images.credly.com; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function securityHeaderPlugin(): Plugin {
  const apply = (server: { middlewares: { use: Function } }) => {
    server.middlewares.use((_req: unknown, res: { setHeader: (k: string, v: string) => void }, next: () => void) => {
      for (const [key, value] of Object.entries(securityHeaders)) {
        res.setHeader(key, value);
      }
      next();
    });
  };

  return {
    name: "security-headers",
    configureServer: apply,
    configurePreviewServer: apply,
  };
}

function labInputs(): Record<string, string> {
  const labsDir = resolve(__dirname, "labs");
  const inputs: Record<string, string> = {
    main: resolve(__dirname, "index.html"),
    notFound: resolve(__dirname, "404.html"),
  };

  if (!existsSync(labsDir)) {
    return inputs;
  }

  for (const entry of readdirSync(labsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const html = resolve(labsDir, entry.name, "index.html");
    if (existsSync(html)) {
      inputs[`lab-${entry.name}`] = html;
    }
  }

  return inputs;
}

export default defineConfig({
  appType: "mpa",
  base: normalizeBase(),
  plugins: [securityHeaderPlugin()],
  build: {
    rollupOptions: {
      input: labInputs(),
    },
  },
});
