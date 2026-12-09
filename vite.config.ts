import { readFile, writeFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { createServer, loadEnv, type Plugin, type ViteDevServer } from "vite";
import { defineConfig } from "vitest/config";

/**
 * The canonical origin, and the only place it is written down.
 *
 * It reaches the rest of the project three ways: `%SITE_URL%` placeholders in
 * `index.html` (head tags + JSON-LD), the `__SITE_URL__` compile-time constant
 * in application code, and the generated `robots.txt` / `sitemap.xml` below.
 * Changing this line moves the whole site to a new domain.
 */
const SITE_URL = "https://ashv3il.me";

const ROBOTS_TXT = `User-agent: *
Allow: /

# The raw font binary has no standalone value in a search index.
Disallow: /fonts/

Sitemap: ${SITE_URL}/sitemap.xml
`;

const sitemapXml = (): string => {
  const lastmod = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_URL}/start</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>
`;
};

/** Extra HTML pages, served at clean URLs like Vercel's `cleanUrls` does. */
const PAGES = ["start", "legal"] as const;

function cleanUrl(req: IncomingMessage): void {
  const [path, query] = (req.url ?? "").split("?");
  const page = PAGES.find((name) => path === `/${name}` || path === `/${name}/`);
  if (page) req.url = `/${page}.html${query ? `?${query}` : ""}`;
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}

/**
 * Runs `api/lead.ts` inside the dev server, so the form works locally exactly
 * as it will on Vercel. Put the variables in `.env.local` (see `.env.example`);
 * `LEAD_DRY_RUN=1` validates without sending.
 */
function devApi(server: ViteDevServer) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url?.startsWith("/api/lead")) return next();
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.end();
      return;
    }
    try {
      const mod = (await server.ssrLoadModule("/api/lead.ts")) as {
        POST: (request: Request) => Promise<Response>;
      };
      const response = await mod.POST(
        new Request(`http://localhost${req.url}`, {
          method: "POST",
          headers: { "content-type": req.headers["content-type"] ?? "" },
          body: await readBody(req),
        }),
      );
      res.statusCode = response.status;
      response.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      res.end(await response.text());
    } catch (error) {
      server.ssrFixStacktrace(error as Error);
      console.error(error);
      res.statusCode = 500;
      res.end();
    }
  };
}

/** Derives every absolute URL in the output from `SITE_URL`. */
function seo(): Plugin {
  return {
    name: "portfolio-seo",

    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replaceAll("%SITE_URL%", SITE_URL),
    },

    // Dev should serve exactly what production will, rather than 404.
    configureServer(server) {
      server.middlewares.use(devApi(server));
      server.middlewares.use((req, res, next) => {
        cleanUrl(req);
        if (req.url === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(ROBOTS_TXT);
          return;
        }
        if (req.url === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.end(sitemapXml());
          return;
        }
        next();
      });
    },

    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        cleanUrl(req);
        next();
      });
    },

    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: ROBOTS_TXT });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml() });
    },
  };
}

/**
 * Writes the rendered /start and /legal pages into `dist/*.html`, so search engines,
 * link previews and slow phones get the content without running JavaScript.
 * The same Vite config renders it (aliases, env, defines), so the HTML matches
 * what the browser bundle renders and React can attach to it.
 */
function prerender(): Plugin {
  let root = "";
  let outDir = "";
  return {
    name: "prerender-start",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const server = await createServer({
        root,
        mode: "production",
        logLevel: "error",
        appType: "custom",
        server: { middlewareMode: true, hmr: false, ws: false },
      });
      try {
        const { pages } = (await server.ssrLoadModule("/src/prerender.tsx")) as {
          pages: Record<string, () => string>;
        };
        for (const [name, render] of Object.entries(pages)) {
          const file = resolve(outDir, name);
          const html = await readFile(file, "utf8");
          const slot = '<div id="root"></div>';
          if (html.split(slot).length !== 2) throw new Error(`${name} needs exactly one ${slot}`);
          await writeFile(file, html.replace(slot, `<div id="root">${render()}</div>`));
        }
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  // Server-only variables for the dev API (never prefixed with VITE_, so none
  // of them can reach the browser bundle).
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ["RESEND_", "LEAD_"]))) {
    process.env[key] ??= value;
  }

  return {
    plugins: [react(), seo(), prerender()],

    define: {
      __SITE_URL__: JSON.stringify(SITE_URL),
    },

    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },

    build: {
      // Browsers that ship native ESM + top-level await. Keeps the bundle small
      // and avoids shipping transpiled legacy helpers nobody executes.
      target: "es2022",
      cssTarget: "chrome111",
      sourcemap: false,
      // The module-preload polyfill is injected as an INLINE <script>, which is
      // the only thing forcing `script-src 'unsafe-inline'` into the CSP.
      // Every browser in the `target` list supports modulepreload natively.
      modulePreload: { polyfill: false },
      rollupOptions: {
        input: {
          main: fileURLToPath(new URL("./index.html", import.meta.url)),
          start: fileURLToPath(new URL("./start.html", import.meta.url)),
          legal: fileURLToPath(new URL("./legal.html", import.meta.url)),
        },
        output: {
          // React barely changes between deploys; the app code changes often.
          // Splitting them keeps the vendor chunk cached across releases.
          codeSplitting: {
            groups: [{ name: "react", test: /node_modules\/(react|react-dom|scheduler)\// }],
          },
        },
      },
    },

    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}", "api/**/*.test.ts"],
      css: false,
    },
  };
});
