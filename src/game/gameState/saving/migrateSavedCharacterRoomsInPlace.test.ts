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
          jsonItemId: "switch",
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

test.for([
  {
    type: "charles",
    config: { times: { x: 1, y: 1, z: 1 } },
    state: { box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 } },
  },
  {
    type: "conveyor",
    config: { direction: "towards", times: { x: 1, y: 1, z: 1 } },
    state: {
      box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 },
      direction: "towards",
    },
  },
  {
    type: "deadlyBlock",
    config: { style: "volcano", times: { x: 1, y: 1, z: 1 } },
    state: { box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 } },
  },
  {
    type: "emitter",
    config: {
      emits: { type: "portableBlock", config: { style: "cube" } },
      period: 500,
      maximum: null,
      times: { x: 1, y: 1, z: 1 },
    },
    state: {
      box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 },
      emits: { type: "portableBlock", config: { style: "cube" } },
      period: 500,
      maximum: null,
      lastEmittedAtRoomTime: 0,
      quantityEmitted: 0,
    },
  },
  {
    type: "joystick",
    config: { times: { x: 1, y: 1, z: 1 } },
    state: {
      box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 },
      lastPushDirection: undefined,
    },
  },
  {
    type: "lift",
    config: { bottom: 0, top: 2, direction: "up", times: { x: 1, y: 1, z: 1 } },
    state: {
      box: { x: 0, y: 0, z: 0, xd: 16, yd: 16, zd: 12 },
      bottom: 0,
      top: 2,
      direction: "up",
      vels: { lift: { x: 0, y: 0, z: 0 } },
    },
  },
])("a saved $type with no disabled in its state is enabled", (savedItem) => {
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
      items: { item: { ...savedItem, id: "item" } },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  expect(
    (
      savedCharacterRooms.head!.items["item"] as ItemTypeUnion<
        "charles" | "conveyor" | "deadlyBlock" | "emitter" | "joystick" | "lift"
      >
    ).state.disabled,
  ).toBe(false);
});
