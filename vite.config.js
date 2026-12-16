import { defineConfig } from "vite";

// Root-relative asset paths so the site works at charlesheath.com
// and on any host that serves the app at the domain root.
export default defineConfig({
  base: "/",
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true,
  },
});
