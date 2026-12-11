import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    base: "/EmbalaRural/",
  },

  tanstackStart: {
    server: {
      entry: "server",
    },

    // GitHub Pages não executa servidor Node/Nitro. Gere uma SPA estática.
    spa: {
      enabled: true,
      prerender: {
        outputPath: "/index.html",
        crawlLinks: false,
        retryCount: 1,
      },
    },
  },
});
