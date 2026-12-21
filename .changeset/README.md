# Changesets

Run `pnpm changeset` for a change that affects users of `@ariakit/test`. Name the file `100-<change>.md` for a breaking change, `200-<change>.md` for a feature, or `300-<change>.md` for a fix. The prefix sets the changelog order.

Until version 1.0, use `minor` for breaking changes and `patch` for features and fixes. For example, a fix can use a single paragraph.

```md
---
"@ariakit/test": patch
---

Fixed keyboard activation of a focused button.
```

For a longer entry, put a short title on the first line and a blank line before the description. The release workflow collects entries in the **Publish** pull request.
