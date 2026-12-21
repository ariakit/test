# Contributing to Ariakit Test

This repository contains one npm package, `@ariakit/test`. Its [history before the move](https://github.com/ariakit/ariakit/commits/d26336a04/packages/ariakit-test) comes from the Ariakit repository. Issue and pull request numbers in those commits refer to [ariakit/ariakit](https://github.com/ariakit/ariakit).

## Set up the project

Use the Node.js and pnpm versions in [package.json](./package.json). Run all commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm test
```

## Test a change

Put a test next to the helper that it covers. Vitest uses happy-dom by default. To test a behavior specific to jsdom, put `// @vitest-environment jsdom` on the first line of a `*.jsdom.test.ts` file. For a DOM shim, compare the result with a browser before you change the simulation.

Run a single file during development.

```sh
pnpm test src/press.test.ts
pnpm test watch src/press.test.ts
```

## Check a pull request

Update the JSDoc on the exported helper and regenerate the API reference when you change its behavior. Commit the changes to `readme.md`. Lefthook runs Oxlint and Oxfmt on staged files.

```sh
pnpm run docs
pnpm lint-fix
pnpm tsc
pnpm exec lefthook validate
pnpm run coverage
pnpm build
pnpm exec playwright install --only-shell chromium
pnpm run test-package
```

The build produces JavaScript and type declarations for `@ariakit/test`, `@ariakit/test/react`, and `@ariakit/test/playwright`. The package test installs the tarball in a temporary project, checks its types with both TypeScript versions, imports the public entry points in Node.js, and runs the Playwright helpers in Chromium. Run `pnpm clean` to remove the build output.

## Release a change

For a change that affects users, run `pnpm changeset` and follow the [changeset guide](./.changeset/README.md). After the change reaches `main`, Changesets opens or updates the **Publish** pull request. Review the version and changelog before you merge it. The [release workflow](./.github/workflows/release.yml) builds and publishes the package when the version changes.

Maintainers can enable package previews after the organization grants the `pkg-pr-new` GitHub App access to this repository. Set the Actions variable `PKG_PR_NEW_ENABLED` to `true`. Pull requests that add a changeset then get a preview build. After a merge, linked issues receive the install command for that build.
