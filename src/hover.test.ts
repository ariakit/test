import { afterEach, expect, test } from "vitest";
import { click, hover, q } from "./index.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

const boundaryEventTypes = [
  "pointerover",
  "pointerenter",
  "mouseover",
  "mouseenter",
  "pointerout",
  "pointerleave",
  "mouseout",
  "mouseleave",
];

const moveEventTypes = ["pointermove", "mousemove"];

const hoverEventTypes = [...boundaryEventTypes, ...moveEventTypes];

// Records each event as `type movementX movementY`. In Chromium 159, only
// `pointermove` and `mousemove` report the movement of a real mouse, and the
// boundary and button events report 0.
function recordMovement(element: Element, types: string[]) {
  const events: string[] = [];
  for (const type of types) {
    element.addEventListener(type, (event) => {
      const { movementX, movementY } = event as MouseEvent;
      events.push(`${event.type} ${movementX} ${movementY}`);
    });
  }
  return events;
}

test("hover reports a movement only on the move events", async () => {
  document.body.innerHTML = `<button type="button">Save</button>`;

  const button = q.button("Save");
  const events = recordMovement(button, hoverEventTypes);

  await hover(button);

  expect(events).toEqual([
    "pointerover 0 0",
    "pointerenter 0 0",
    "mouseover 0 0",
    "mouseenter 0 0",
    "pointermove 1 0",
    "mousemove 1 0",
  ]);
});

test("hover reports a movement again on the same element", async () => {
  document.body.innerHTML = `<button type="button">Save</button>`;

  const button = q.button("Save");
  await hover(button);

  const events = recordMovement(button, moveEventTypes);
  await hover(button);

  expect(events).toEqual(["pointermove 1 0", "mousemove 1 0"]);
});

test("hover reports a movement on the element that the pointer leaves", async () => {
  document.body.innerHTML = `
    <button type="button">Save</button>
    <button type="button">Cancel</button>
  `;

  const save = q.button("Save");
  const cancel = q.button("Cancel");
  await hover(save);

  const saveEvents = recordMovement(save, hoverEventTypes);
  const cancelEvents = recordMovement(cancel, moveEventTypes);
  await hover(cancel);

  expect(saveEvents).toEqual([
    "pointermove 1 0",
    "mousemove 1 0",
    "pointerout 0 0",
    "pointerleave 0 0",
    "mouseout 0 0",
    "mouseleave 0 0",
  ]);
  expect(cancelEvents).toEqual(["pointermove 1 0", "mousemove 1 0"]);
});

test("hover reports a movement on the pointer event of a disabled element", async () => {
  document.body.innerHTML = `<button type="button" disabled>Save</button>`;

  const button = q.button("Save");
  const events = recordMovement(button, moveEventTypes);

  await hover(button);

  expect(events).toEqual(["pointermove 1 0"]);
});

test.each<[PointerEventInit, string]>([
  [{ movementX: 5 }, "5 0"],
  [{ movementY: 5 }, "0 5"],
  [{ movementX: -2, movementY: 3 }, "-2 3"],
  // A mouse that rests while the page moves under it.
  [{ movementX: 0 }, "0 0"],
  [{ movementY: 0 }, "0 0"],
])("hover keeps the explicit movement of %o", async (options, movement) => {
  document.body.innerHTML = `<button type="button">Save</button>`;

  const button = q.button("Save");
  const events = recordMovement(button, moveEventTypes);

  await hover(button, options);

  expect(events).toEqual([`pointermove ${movement}`, `mousemove ${movement}`]);
});

test("hover keeps an explicit screen position", async () => {
  document.body.innerHTML = `<button type="button">Save</button>`;

  const button = q.button("Save");
  const positions: string[] = [];
  button.addEventListener("mousemove", ({ screenX, screenY }) => {
    positions.push(`${screenX} ${screenY}`);
  });

  await hover(button);
  await hover(button, { screenX: 10, screenY: 20 });

  expect(positions).toEqual(["0 0", "10 20"]);
});

test("click reports a movement only while it moves to the element", async () => {
  document.body.innerHTML = `<button type="button">Save</button>`;

  const button = q.button("Save");
  const events = recordMovement(button, [
    ...moveEventTypes,
    "pointerdown",
    "mousedown",
    "pointerup",
    "mouseup",
    "click",
  ]);

  await click(button);

  expect(events).toEqual([
    "pointermove 1 0",
    "mousemove 1 0",
    "pointerdown 0 0",
    "mousedown 0 0",
    "pointerup 0 0",
    "mouseup 0 0",
    "click 0 0",
  ]);
});
