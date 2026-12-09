import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: process.env.KOG_API_URL ?? "http://127.0.0.1:4173",
        changeOrigin: true,
      },
    },
  },
});
