import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import { externalizeDeps } from "vite-plugin-externalize-deps";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";

const dir = dirname(fileURLToPath(import.meta.url));

const config = defineConfig({
  build: {
    cssCodeSplit: true,
    lib: {
      entry: resolve(dir, "src", "index.ts"),
      fileName: (format) => `index.${format}.js`,
      formats: ["es"],
      name: "mflow-react-store",
    },
    rollupOptions: {
      output: {
        exports: "named",
      },
    },
    sourcemap: true,
  },
  plugins: [react(), externalizeDeps(), dts()],
  resolve: {
    alias: {
      "@": resolve(dir, "src"),
    },
  },
});

export default config;
