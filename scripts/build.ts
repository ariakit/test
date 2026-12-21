import { build } from "rolldown";
import { dts } from "rolldown-plugin-dts";
import manifest from "../package.json" with { type: "json" };

const packages = Object.keys({
  ...manifest.dependencies,
  ...manifest.peerDependencies,
});

await build({
  input: {
    index: "src/index.ts",
    playwright: "src/playwright.ts",
    react: "src/react.tsx",
  },
  external: (id) =>
    packages.some((name) => id === name || id.startsWith(`${name}/`)),
  // Preserve process.env.NODE_ENV checks for the consuming bundler.
  platform: "neutral",
  optimization: { inlineConst: false },
  output: {
    dir: "dist",
    cleanDir: true,
    format: "es",
    entryFileNames: "[name].js",
    chunkFileNames: "__chunks/[hash].js",
    sourcemap: true,
  },
  plugins: [dts({ sourcemap: true })],
});
