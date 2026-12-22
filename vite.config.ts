import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site from /<repo>/.
  base: command === "build" || isPreview ? "/System-Design-Mastery/" : "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    // Fixed port so http://sysdesign.localhost:5173 always works.
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    open: "http://sysdesign.localhost:5173/",
    fs: {
      allow: [path.resolve(__dirname, ".."), __dirname],
    },
  },
}));
