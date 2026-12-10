import { expect, test } from "vitest";

import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import type { Xyz } from "../../../utils/vectors/vectors";
import { migrateSavedCharacterRoomsInPlace } from "./migrateSavedCharacterRoomsInPlace";
import type { SavedCharacterRooms } from "./SavedGameState";

test("a saved doughnut the player fired, with no direction, is given its direction of travel", () => {
  const savedCharacterRooms = {
    head: {
      roomJson: {
        id: "room",
        planet: "egyptus",
        color: { hue: "cyan", shade: "basic" },
        items: {},
      },
      roomTime: 0,
      progression: 0,
      items: {
        doughnut: {
          type: "firedDoughnut",
          id: "doughnut",
          config: { times: { x: 1, y: 1, z: 1 } },
          state: {
            box: { x: 0, y: 0, z: 0, xd: 6, yd: 6, zd: 6 },
            vels: { fired: { x: 0, y: -0.2, z: 0 } },
          },
        },
      },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  expect(
    (
      savedCharacterRooms.head!.items[
        "doughnut"
      ] as ItemTypeUnion<"firedDoughnut">
    ).config.direction,
  ).toEqual<Xyz>({ x: 0, y: -1, z: 0 });
});

test("a switch saved in play by v27 has the fields in its controls renamed", () => {
  const savedCharacterRooms = {
    head: {
      roomJson: {
        id: "room",
        planet: "egyptus",
        color: { hue: "cyan", shade: "basic" },
        items: {},
      },
      roomTime: 0,
      progression: 0,
      items: {
        switch: {
          type: "switch",
          id: "switch",
          config: {
            initialSetting: "right",
            modifies: [
              { expectType: "lamp", targets: ["lamp"], activates: true },
            ],
          },
          state: {
            box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 },
            setting: "right",
          },
        },
      },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  expect(
    (savedCharacterRooms.head!.items["switch"] as ItemTypeUnion<"switch">)
      .config,
  ).toMatchObject({
    controls: [{ expectType: "lamp", itemIds: ["lamp"], disabled: false }],
  });
});
