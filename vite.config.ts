import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { defineConfig, Plugin } from "vite";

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

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), stripDevAttachmentsPlugin()],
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
