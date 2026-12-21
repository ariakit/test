import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["typescript", "react", "import"],
  jsPlugins: [
    {
      name: "comment-reflow",
      specifier: "oxlint-plugin-comment-reflow",
    },
  ],
  options: {
    typeAware: true,
    // A suppression that stops matching is how lint coverage disappears
    // unnoticed, so treat an unused directive as an error rather than as
    // cleanup.
    reportUnusedDisableDirectives: "error",
    // Roughly a quarter of the enabled rules are warnings, which would
    // otherwise never fail CI.
    denyWarnings: true,
  },
  ignorePatterns: ["dist"],
  categories: {
    correctness: "error",
    suspicious: "warn",
    pedantic: "off",
  },
  rules: {
    "comment-reflow/reflow": [
      "error",
      { printWidth: 80, trailingComments: "always" },
    ],
    // Type-only exports are incorrectly reported as missing.
    // https://github.com/oxc-project/oxc/issues/13258
    "import/namespace": "off",
    "no-unsafe-type-assertion": "off",
    "no-unassigned-import": "off",
    "react-in-jsx-scope": "off",
    "no-shadow": "off",
    "no-underscore-dangle": "off",
    "iframe-missing-sandbox": "off",
    "consistent-return": "off",
    "no-unnecessary-type-arguments": "off",
    "exhaustive-deps": [
      "error",
      {
        additionalHooks:
          "(useSafeLayoutEffect|useUpdateEffect|useUpdateLayoutEffect)",
      },
    ],
    "consistent-type-imports": ["error", { fixStyle: "separate-type-imports" }],
    "consistent-type-specifier-style": ["error", "prefer-top-level"],
    "no-unused-vars": [
      "error",
      {
        ignoreRestSiblings: true,
        caughtErrors: "none",
        args: "none",
        varsIgnorePattern: "^_",
        argsIgnorePattern: "^_",
      },
    ],
  },
  overrides: [
    {
      files: ["*.d.ts"],
      rules: {
        "consistent-type-imports": "off",
      },
    },
    {
      // ts-morph declares Node subclasses via intersection-based mixin bases,
      // which triggers false positives. Remove once oxlint-tsgolint traverses
      // intersection base types.
      // https://github.com/typescript-eslint/typescript-eslint/issues/13214#issuecomment-7046818762
      files: ["scripts/docs.ts"],
      rules: {
        "typescript/no-unsafe-class-instance-assignment": "off",
      },
    },
  ],
});
