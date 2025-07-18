import { defineProject } from "vitest/config";
import solidPlugin from "vite-plugin-solid";
import path from "path";

export default defineProject({
  plugins: [solidPlugin()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    pool: "forks",
  },
  resolve: {
    alias: {
      "@reactive-dot/core/internal.js": path.resolve(__dirname, "./src/__mocks__/@reactive-dot/core/internal.ts"),
      "@reactive-dot/core/internal": path.resolve(__dirname, "./src/__mocks__/@reactive-dot/core/internal.ts"),
      "@reactive-dot/core": path.resolve(__dirname, "./src/__mocks__/@reactive-dot/core/core.ts"),
      "@reactive-dot/utils": path.resolve(__dirname, "../utils/src"),
      "@reactive-dot/test": path.resolve(__dirname, "../test/src"),
      "ws": path.resolve(__dirname, "./vitest-ws-mock.js"),
    },
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify("test"),
  },
});
