import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Lets `npm run dev` (vite only) still call the API when running
      // alongside `netlify dev` on port 8888. Prefer `npm run dev:full`
      // to run frontend + functions together on a single port.
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    minify: "esbuild",
    cssMinify: true,
    cssCodeSplit: true,
    target: "es2019",
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 600,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        // Split rarely-changing framework code from app code so browsers
        // can cache the vendor chunk across deploys, and keep the
        // admin-only bundle in its own lazy-loaded chunk (see App.tsx).
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
        },
      },
    },
  },
});
