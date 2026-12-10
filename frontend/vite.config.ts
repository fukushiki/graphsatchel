import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["graphsatchel-icon.png", "license.txt"],
      manifest: {
        name: "GraphSatchel · Offline field operations",
        short_name: "GraphSatchel",
        description: "Carry the right context into disconnected spaces.",
        theme_color: "#1558d6",
        background_color: "#f5f7fb",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/graphsatchel-icon.png",
            sizes: "1254x1254",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,wasm,json}"],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//, /^\/docs/, /^\/openapi/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  worker: { format: "es" },
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
  build: { target: "es2022" },
});
