import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Project Pages URL: https://winnetcom.github.io/little-frog/
export default defineConfig({
  plugins: [react()],
  base: "/little-frog/",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true,
  },
});
