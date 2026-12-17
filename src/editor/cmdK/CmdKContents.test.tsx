// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import type { ActionCommand } from "../commands/EditorCommand";
import { CmdKContents } from "./CmdKContents";

afterEach(cleanup);

const makeCommand = (label: string): ActionCommand => ({
  type: "action",
  label,
  action: () => () => {},
});

const commandDefinitions = {
  "a.showWalls": makeCommand("Show walls"),
  "b.shieldPickup": makeCommand("Shield pickup"),
  "c.switch": makeCommand("Switch"),
};

test("typing a search highlights the best match, not an earlier highlight that still matches", async () => {
  const user = userEvent.setup();
  render(
    <CmdKContents
      commandDefinitions={commandDefinitions}
      resolveEntry={(commandDefinition) => commandDefinition as ActionCommand}
      onSelect={vi.fn()}
      recentEntryKeys={[]}
      placeholder="Search..."
    />,
  );

  await user.type(screen.getByPlaceholderText("Search..."), "sw");

  expect<null | string>(
    screen.getByRole("option", { selected: true }).textContent,
  ).toBe("Switch");
});

test("typing a search with a single match highlights it", async () => {
  const user = userEvent.setup();
  render(
    <CmdKContents
      commandDefinitions={commandDefinitions}
      resolveEntry={(commandDefinition) => commandDefinition as ActionCommand}
      onSelect={vi.fn()}
      recentEntryKeys={[]}
      placeholder="Search..."
    />,
  );

  await user.type(screen.getByPlaceholderText("Search..."), "walls");

  expect<null | string>(
    screen.getByRole("option", { selected: true }).textContent,
  ).toBe("Show walls");
});

test("with nothing typed, recent entries are listed first and the most recent is highlighted", () => {
  render(
    <CmdKContents
      commandDefinitions={commandDefinitions}
      resolveEntry={(commandDefinition) => commandDefinition as ActionCommand}
      onSelect={vi.fn()}
      recentEntryKeys={["c.switch", "b.shieldPickup"]}
      placeholder="Search..."
    />,
  );

  expect<(null | string)[]>(
    screen.getAllByRole("option").map((option) => option.textContent),
  ).toEqual(["Switch", "Shield pickup", "Show walls"]);
  expect<null | string>(
    screen.getByRole("option", { selected: true }).textContent,
  ).toBe("Switch");
});

test("typing a search lists each entry once, including recent ones", async () => {
  const user = userEvent.setup();
  render(
    <CmdKContents
      commandDefinitions={commandDefinitions}
      resolveEntry={(commandDefinition) => commandDefinition as ActionCommand}
      onSelect={vi.fn()}
      recentEntryKeys={["c.switch"]}
      placeholder="Search..."
    />,
  );

  await user.type(screen.getByPlaceholderText("Search..."), "s");

  expect<(null | string)[]>(
    screen.getAllByRole("option").map((option) => option.textContent),
  ).toHaveLength(3);
});

test("choosing a recent entry with enter reports its key", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(
    <CmdKContents
      commandDefinitions={commandDefinitions}
      resolveEntry={(commandDefinition) => commandDefinition as ActionCommand}
      onSelect={onSelect}
      recentEntryKeys={["c.switch"]}
      placeholder="Search..."
    />,
  );

  await user.type(screen.getByPlaceholderText("Search..."), "{Enter}");

  expect(onSelect).toHaveBeenCalledWith(
    commandDefinitions["c.switch"],
    "c.switch",
  );
});
