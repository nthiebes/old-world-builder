import { sentryVitePlugin } from "@sentry/vite-plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
const base =
  process.env.VITE_BASE_PATH ??
  (process.env.GITHUB_ACTIONS && repository ? `/${repository}/` : "/");

export default defineConfig({
  base,
  plugins: [
    react(),
    sentryVitePlugin({
      org: "booky",
      project: "old-world-builder",
    }),
  ],
  build: {
    outDir: "build",
    sourcemap: true,
  },
});
