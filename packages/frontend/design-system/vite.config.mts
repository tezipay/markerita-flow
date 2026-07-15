import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import unpluginIcons from "unplugin-icons/vite";
import { defineConfig, normalizePath } from "vite";
import dts from "vite-plugin-dts";
import { externalizeDeps } from "vite-plugin-externalize-deps";
import { viteStaticCopy } from 'vite-plugin-static-copy';
import svg from "vite-plugin-svgr";

const dir = dirname(fileURLToPath(import.meta.url));

const config = defineConfig({
  build: {
    cssCodeSplit: true,
    lib: {
      entry: normalizePath(resolve(dir, "src", "index.ts")),
      fileName: (format, name) => `${name}.${format}.js`,
      formats: ["es"],
      name: "mflow-ui",
    },
    rollupOptions: {
      output: {
        exports: "named",
      },
    },
    sourcemap: true,
  },
  plugins: [
    react(),
    svg(),
    unpluginIcons({
      autoInstall: true,
      compiler: "jsx",
    }),
    externalizeDeps(),
    dts(),
    viteStaticCopy({
      targets: [
        {
          dest: "",
          rename: { stripBase: 1 },
          src: "src/tailwind.css",
        }
      ]
    })
  ],
  resolve: {
    alias: {
      "@": resolve(dir, "src"),
    },
  },
});

export default config;
