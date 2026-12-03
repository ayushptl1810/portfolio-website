import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  assetsInclude: ["**/*.riv"],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    // Emitted to dist/.vite/manifest.json — lets the Node-only prerender
    // script (no browser, no bundler) resolve project image imports to
    // their final hashed asset URLs.
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          // Rive stays out: it's lazy-loaded by the hero only.
          "animation-vendor": ["framer-motion"],
        },
      },
    },
  },
});
