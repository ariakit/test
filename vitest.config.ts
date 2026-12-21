import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    watch: false,
    testTimeout: 10_000,
    coverage: { include: ["src/**/*.{ts,tsx}"] },
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          include: [".changeset/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "happy-dom",
          environmentOptions: {
            happyDOM: {
              settings: { enableIframePageLoading: true },
            },
          },
          setupFiles: ["./vitest.setup.ts"],
          include: ["src/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "react",
          environment: "happy-dom",
          setupFiles: ["./vitest.setup.ts"],
          include: ["src/**/*.test.tsx"],
        },
      },
    ],
  },
});
