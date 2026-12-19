import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  // esbuild handles the automatic JSX runtime so component tests need no Babel/plugin.
  esbuild: { jsx: "automatic", jsxImportSource: "react" },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
