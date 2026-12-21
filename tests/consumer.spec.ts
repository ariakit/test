import { click, press } from "@ariakit/test";
import manifest from "@ariakit/test/package.json" with { type: "json" };
import { expect, query, test } from "@ariakit/test/playwright";
import type { Locator } from "@ariakit/test/playwright";
import { render } from "@ariakit/test/react";

test("loads the DOM and React helpers in Node.js", () => {
  expect(manifest.name).toBe("@ariakit/test");
  expect(typeof click).toBe("function");
  expect(typeof press.Enter).toBe("function");
  expect(typeof render).toBe("function");
});

test("scopes role queries to a locator and matches names exactly by default", async ({
  page,
}) => {
  await page.setContent(`
    <section aria-label="Files">
      <button>Open</button>
      <button>Open menu</button>
    </section>
    <button>Open</button>
  `);

  const files: Locator = query(page).region("Files");
  const buttons = query(files);
  await expect(buttons.button("Open")).toHaveCount(1);
  await expect(buttons.button("Open", { exact: false })).toHaveCount(2);
});

test("scopes text queries to a frame and matches text exactly by default", async ({
  page,
}) => {
  await page.setContent(`
    <p>Saved</p>
    <iframe srcdoc="<p>Saved</p><p>Saved today</p>"></iframe>
  `);

  const frame = query(page.frameLocator("iframe"));
  await expect(frame.text("Saved")).toHaveCount(1);
  await expect(frame.text("Saved", { exact: false })).toHaveCount(2);
});
