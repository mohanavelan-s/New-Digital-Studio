import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { defineConfig, Plugin } from "vite";
import { SERVICE_SEO_LIST, SITE_NAME, SITE_ORIGIN } from "./src/config/serviceSeo";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Prevent development chat attachment uploads in public/assets/aistudio
// from being copied into the production Vercel dist/ output.
function stripDevAttachmentsPlugin(): Plugin {
  return {
    name: "strip-dev-attachments",
    apply: "build",
    closeBundle() {
      const devAttachmentsDir = path.resolve(__dirname, "dist/assets/aistudio");
      if (fs.existsSync(devAttachmentsDir)) {
        fs.rmSync(devAttachmentsDir, { recursive: true, force: true });
      }
    }
  };
}

// Pre-render dedicated static HTML entry points (dist/services/<id>/index.html)
// with per-service Open Graph image tags, Twitter cards, canonical URLs, and Service JSON-LD
// so non-JS crawlers (Googlebot, WhatsApp, Facebook, X) read service-specific metadata directly.
function prerenderServiceSeoPagesPlugin(): Plugin {
  return {
    name: "prerender-service-seo-pages",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const baseIndexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(baseIndexPath)) return;

      const baseHtml = fs.readFileSync(baseIndexPath, "utf-8");

      for (const service of SERVICE_SEO_LIST) {
        const canonicalUrl = `${SITE_ORIGIN}${service.path}`;
        const ogImageUrl = `${SITE_ORIGIN}${service.ogImagePath}`;
        const safeTitle = escapeHtml(service.title);
        const safeDesc = escapeHtml(service.description);
        const safeCanonical = escapeHtml(canonicalUrl);
        const safeOgImage = escapeHtml(ogImageUrl);
        const safeOgAlt = escapeHtml(service.ogImageAlt);

        const serviceJsonLd = JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title.replace(/ – New Digital Photos$/, ""),
          serviceType: service.serviceType,
          description: service.description,
          url: canonicalUrl,
          image: ogImageUrl,
          provider: {
            "@type": "LocalBusiness",
            "@id": `${SITE_ORIGIN}/#studio`,
            name: SITE_NAME,
            url: `${SITE_ORIGIN}/`,
            telephone: ["+91-97877-29211", "+91-90470-29211"]
          },
          areaServed: {
            "@type": "City",
            name: "Tiruchirappalli"
          }
        }).replace(/</g, "\\u003c");

        let html = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`)
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
            () => `<link rel="canonical" href="${safeCanonical}" />`
          )
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="description" content="${safeDesc}" />`
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:url" content="${safeCanonical}" />`
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:description" content="${safeDesc}" />`
          )
          .replace(
            /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:image" content="${safeOgImage}" />`
          )
          .replace(
            /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:image:secure_url" content="${safeOgImage}" />`
          )
          .replace(
            /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta property="og:image:alt" content="${safeOgAlt}" />`
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:title" content="${safeTitle}" />`
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:description" content="${safeDesc}" />`
          )
          .replace(
            /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:image" content="${safeOgImage}" />`
          )
          .replace(
            /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
            () => `<meta name="twitter:image:alt" content="${safeOgAlt}" />`
          );

        html = html.replace(
          /<\/head>/i,
          () =>
            `    <script id="service-jsonld" type="application/ld+json">${serviceJsonLd}</script>\n  </head>`
        );

        const targetDir = path.join(distDir, "services", service.id);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf-8");
      }
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      stripDevAttachmentsPlugin(),
      prerenderServiceSeoPagesPlugin()
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, ".")
      }
    },
    build: {
      target: "es2020",
      sourcemap: false,
      minify: "esbuild" as const,
      cssMinify: true,
      assetsInlineLimit: 4096,
      rollupOptions: {
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom"],
            "motion-vendor": ["motion"],
            "icons-vendor": ["lucide-react"]
          }
        }
      }
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== "true",
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === "true" ? null : {}
    }
  };
});
