// @vitest-environment jsdom

import { expect, test } from "vitest";
import { hover } from "./index.ts";

test("hover reports a movement in jsdom", async () => {
  const button = document.createElement("button");
  document.body.append(button);
  const movements: Array<[number, number]> = [];
  button.addEventListener("mousemove", ({ movementX, movementY }) => {
    movements.push([movementX, movementY]);
  });

  await hover(button);
  await hover(button);

  expect(movements).toEqual([
    [1, 0],
    [1, 0],
  ]);
});
