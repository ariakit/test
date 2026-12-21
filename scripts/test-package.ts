import { execFileSync } from "node:child_process";
import { copyFile, mkdtempDisposable, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import manifest from "../package.json" with { type: "json" };

// Outside the checkout, Node and TypeScript cannot fall back to the source
// package or its node_modules when the tarball is missing a dependency.
await using directory = await mkdtempDisposable(
  join(tmpdir(), "ariakit-test-"),
);
const cwd = directory.path;
const consumer = { cwd, stdio: "inherit" } as const;

execFileSync("pnpm", ["pack", "--out", join(cwd, "package.tgz")], {
  stdio: "inherit",
});

const versions = manifest.devDependencies;
const project = {
  private: true,
  type: "module",
  packageManager: manifest.packageManager,
  dependencies: {
    "@ariakit/test": "file:package.tgz",
    "@playwright/test": versions["@playwright/test"],
    "@testing-library/react": versions["@testing-library/react"],
    "@types/node": versions["@types/node"],
    "@types/react": versions["@types/react"],
    "@types/react-dom": versions["@types/react-dom"],
    react: versions.react,
    "react-dom": versions["react-dom"],
  },
};
await writeFile(join(cwd, "package.json"), JSON.stringify(project));
await copyFile("tests/consumer.spec.ts", join(cwd, "consumer.spec.ts"));
execFileSync("pnpm", ["install", "--ignore-scripts", "--no-runtime"], consumer);

for (const compiler of ["tsc", "tsc6"]) {
  execFileSync(
    compiler,
    [
      "--noEmit",
      "--strict",
      "--module",
      "nodenext",
      "--target",
      "esnext",
      "--types",
      "node",
      "--resolveJsonModule",
      "consumer.spec.ts",
    ],
    consumer,
  );
}
execFileSync("pnpm", ["exec", "playwright", "test"], consumer);
