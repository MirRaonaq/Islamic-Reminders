import { globSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { normalizePath, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

const base = "/Islamic-Reminders/";
const canvas = "#f7f3eb";

function emitContent(): Plugin {
  let root: string;

  return {
    name: "emit-canonical-content",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      const files = globSync(
        ["content/categories.json", "content/reminders/*.json"],
        {
          cwd: root,
        },
      );

      for (const file of files) {
        const path = resolve(root, file);
        if (statSync(path).isFile()) {
          this.emitFile({
            type: "asset",
            fileName: normalizePath(file),
            source: readFileSync(path),
          });
        }
      }
    },
  };
}

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    emitContent(),
    VitePWA({
      scope: base,
      includeManifestIcons: false,
      manifest: {
        id: base,
        name: "Islamic Reminders",
        short_name: "Reminders",
        description: "An offline reference for everyday Islamic reminders.",
        lang: "en",
        start_url: base,
        scope: base,
        display: "standalone",
        background_color: canvas,
        theme_color: canvas,
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,json,png,woff2}"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
  test: { environment: "jsdom" },
});
