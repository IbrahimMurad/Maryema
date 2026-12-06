/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In development Django runs on :8000; the dev server forwards API calls and
// uploaded photos to it, so the browser sees one origin as in production.
// The browser's Host goes along (changeOrigin: false), so Django's CSRF origin
// check compares the page's origin with itself, as behind the production proxy.
const django = { target: "http://127.0.0.1:8000", changeOrigin: false };

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": django,
      "/media": django,
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
