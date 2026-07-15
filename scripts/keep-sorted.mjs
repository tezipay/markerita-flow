#!/usr/bin/env node

import fg from "fast-glob";
import { spawn } from "node:child_process";

const files = await fg(
  ["**/*.{css,js,jsx,ts,tsx}"],
  {
    absolute: true,
    dot: true,
    ignore: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/.git/**",
      "**/.turbo/**",
    ],
  },
);

if (files.length === 0) {
  console.log("No matching files found.");
  process.exit(0);
}

const runKeepSorted = (file) =>
  new Promise((resolve, reject) => {
    const child = spawn("keep-sorted", [file], {
      stdio: "inherit",
      shell: process.platform === "win32",
    });

    child.once("error", reject);

    child.once("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`keep-sorted failed for ${file} (exit code ${code})`));
      }
    });
  });

const CONCURRENCY = 8;
let index = 0;

await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (true) {
      const file = files[index++];
      if (!file) break;
      await runKeepSorted(file);
    }
  }),
);

console.log(`✓ Processed ${files.length} file(s).`);
