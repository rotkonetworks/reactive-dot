import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    internal: "src/internal/index.ts",
  },
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  splitting: false,
  skipNodeModulesBundle: true,
  external: [
    "solid-js",
    "rxjs",
    "polkadot-api",
    "@reactive-dot/core",
    "@reactive-dot/core/internal",
    "@reactive-dot/utils",
    "@polkadot-api/substrate-bindings"
  ],
});
