import { execFileSync } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtempDisposable,
  readFile,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";

test("changesets getChangelogEntry hook", async () => {
  // Exercise the installed CLI so a patch that no longer applies cannot leave
  // the formatter tests passing while releases use the default changelog.
  await using directory = await mkdtempDisposable(
    join(tmpdir(), "changesets-"),
  );
  const root = directory.path;
  const changesets = join(root, ".changeset");
  await mkdir(changesets);
  await copyFile("pnpm-workspace.yaml", join(root, "pnpm-workspace.yaml"));
  for (const file of ["changelog.ts", "config.json"]) {
    await copyFile(join(".changeset", file), join(changesets, file));
  }
  await writeFile(
    join(root, "package.json"),
    JSON.stringify({ name: "@ariakit/test", version: "0.8.3", type: "module" }),
  );

  const addEntry = (file: string, summary: string) =>
    writeFile(
      join(changesets, file),
      `---\n"@ariakit/test": patch\n---\n\n${summary}\n`,
    );
  await addEntry(
    "200-input.md",
    "Text input\n\nTyping preserves the selection.",
  );
  await addEntry("200-overview.md", "Overview\n\nUpdated event helpers.");
  await addEntry("300-click.md", "Fixed keyboard activation.");

  const cli = createRequire(import.meta.url).resolve("@changesets/cli/bin.js");
  execFileSync(process.execPath, [cli, "version"], { cwd: root });

  const changelog = await readFile(join(root, "CHANGELOG.md"), "utf8");
  expect(changelog).toBe(`# @ariakit/test

## 0.8.4

Updated event helpers.

### Text input

Typing preserves the selection.

### Other updates

- Fixed keyboard activation.
`);
});
