import { expect, test } from "vitest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import type { SavedCharacterRooms } from "../../game/gameState/saving/SavedGameState";
import type { Xyz } from "../../utils/vectors/vectors";
import { migrateSavedCharacterRoomsInPlace } from "./28";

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

test.for([
  { activated: true, disabled: false },
  { activated: false, disabled: true },
])(
  "a timer saved with activated $activated has disabled $disabled",
  ({ activated, disabled }) => {
    const config = { period: 1_000, initialSetting: "left", modifies: [] };
    const savedCharacterRooms = {
      head: {
        roomJson: {
          id: "room",
          planet: "egyptus",
          color: { hue: "cyan", shade: "basic" },
          items: {
            timer: { type: "timer", position: { x: 0, y: 0, z: 0 }, config },
          },
        },
        roomTime: 0,
        progression: 0,
        items: {
          timer: {
            type: "timer",
            id: "timer",
            jsonItemId: "timer",
            config,
            state: {
              ...structuredClone(config),
              setting: "left",
              activated,
              box: { x: 0, y: 0, z: 0, xd: 0, yd: 0, zd: 0 },
            },
          },
        },
      },
    } as unknown as SavedCharacterRooms<string>;

    migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

    expect(
      (
        savedCharacterRooms.head!.items.timer as ItemTypeUnion<
          "timer",
          string,
          string
        >
      ).state.disabled,
    ).toBe(disabled);
  },
);

test.for([
  {
    name: "Heels",
    carrier: (carrying: object) => ({ type: "heels", state: { carrying } }),
  },
  {
    name: "Heels, joined with Head",
    carrier: (carrying: object) => ({
      type: "headOverHeels",
      state: { head: {}, heels: { carrying } },
    }),
  },
])(
  "a switched-off monster carried by $name in a v27 save is still switched off",
  ({ carrier }) => {
    const box = { x: 0, y: 0, z: 0, xd: 12, yd: 12, zd: 12 };
    const carriedMonster = {
      type: "monster",
      id: "turtle",
      config: { which: "turtle", movement: "clockwise", activated: "off" },
      state: { box, activated: false, everActivated: false, vels: {} },
    };
    const { type, state } = carrier(carriedMonster);
    const savedCharacterRooms = {
      heels: {
        roomJson: {
          id: "room",
          planet: "egyptus",
          color: { hue: "cyan", shade: "basic" },
          items: {},
        },
        roomTime: 0,
        progression: 0,
        items: {
          [type]: { type, id: type, config: {}, state: { box, ...state } },
        },
      },
    } as unknown as SavedCharacterRooms<string>;

    migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

    // the carried item is the same object, migrated in place:
    expect(carriedMonster).toMatchObject({
      type: "turtle",
      state: { disabled: true, everEnabled: false },
    });
  },
);

test("a saved monster facing left has left as its direction, and a timer turning it does so by direction", () => {
  const facingLeft = { x: 1, y: 0, z: 0 };
  const controls = [
    {
      expectType: "turtle",
      itemIds: ["turtle"],
      trueState: { facing: facingLeft },
    },
  ];
  const box = { x: 0, y: 0, z: 0, xd: 0, yd: 0, zd: 0 };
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
        turtle: {
          type: "turtle",
          id: "turtle",
          config: { direction: facingLeft },
          state: { facing: facingLeft, box, vels: {} },
        },
        timer: {
          type: "timer",
          id: "timer",
          jsonItemId: "timer",
          config: { period: 1_000, controls: structuredClone(controls) },
          state: { controls: structuredClone(controls), isOn: true, box },
        },
      },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  const { turtle, timer } = savedCharacterRooms.head!.items;
  expect(turtle).toMatchObject({ state: { direction: facingLeft } });
  expect(turtle!.state).not.toHaveProperty("facing");
  const migratedControls = [{ trueState: { direction: "left" } }];
  expect(timer).toMatchObject({
    config: { controls: migratedControls },
    state: { controls: migratedControls },
  });
});

test.for([
  {
    name: "Heels",
    carrier: (carrying: object) => ({ type: "heels", state: { carrying } }),
  },
  {
    name: "Heels, joined with Head",
    carrier: (carrying: object) => ({
      type: "headOverHeels",
      state: { head: {}, heels: { carrying } },
    }),
  },
])(
  "a monster facing left, carried by $name in a v27 save, has left as its direction",
  ({ carrier }) => {
    const facingLeft = { x: 1, y: 0, z: 0 };
    const box = { x: 0, y: 0, z: 0, xd: 12, yd: 12, zd: 12 };
    const carriedMonster = {
      type: "monster",
      id: "turtle",
      config: { which: "turtle", movement: "clockwise", activated: "on" },
      state: {
        box,
        facing: facingLeft,
        activated: true,
        everActivated: true,
        vels: {},
      },
    };
    const { type, state } = carrier(carriedMonster);
    const savedCharacterRooms = {
      heels: {
        roomJson: {
          id: "room",
          planet: "egyptus",
          color: { hue: "cyan", shade: "basic" },
          items: {},
        },
        roomTime: 0,
        progression: 0,
        items: {
          [type]: { type, id: type, config: {}, state: { box, ...state } },
        },
      },
    } as unknown as SavedCharacterRooms<string>;

    migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

    // the carried item is the same object, migrated in place:
    expect(carriedMonster.state).toMatchObject({ direction: facingLeft });
    expect(carriedMonster.state).not.toHaveProperty("facing");
  },
);

test("a saved mirror that last flipped clockwise last rotated clockwise", () => {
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
        mirror: {
          type: "mirror",
          id: "mirror",
          config: { orientation: "awayLeft" },
          state: {
            orientation: "awayRight",
            flipDirection: "clockwise",
            box: { x: 0, y: 0, z: 0, xd: 0, yd: 0, zd: 0 },
          },
        },
      },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  const { mirror } = savedCharacterRooms.head!.items;
  expect(mirror).toMatchObject({ state: { rotates: "clockwise" } });
  expect(mirror!.state).not.toHaveProperty("flipDirection");
});

test("a saved scroll has the parts of its markdown joined, in its room's json and in play", () => {
  const scroll = () => ({
    type: "pickup",
    id: "scroll",
    config: {
      gives: "scroll",
      source: "inline",
      markdown: ["## Notice", "To all minions"],
    },
  });
  const savedCharacterRooms = {
    head: {
      roomJson: {
        id: "room",
        planet: "blacktooth",
        color: { hue: "cyan", shade: "basic" },
        items: { scroll: scroll() },
      },
      roomTime: 0,
      progression: 0,
      items: {
        scroll: {
          ...scroll(),
          state: { box: { x: 0, y: 0, z: 0, xd: 0, yd: 0, zd: 0 } },
        },
      },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  const migratedConfig = { markdown: "## Notice\n\nTo all minions" };
  const { roomJson, items } = savedCharacterRooms.head!;
  expect(roomJson.items["scroll"]!.config).toMatchObject(migratedConfig);
  expect(items["scroll"]!.config).toMatchObject(migratedConfig);
});

test("the legs of a door saved by v27 are under the whole width of the door", () => {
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
        "door/legs": {
          type: "doorLegs",
          id: "door/legs",
          jsonItemId: "door",
          config: {
            toRoom: "otherRoom",
            direction: { x: 0, y: 1, z: 0 },
            onFloorEdge: true,
            height: 3,
            times: { x: 1, y: 1, z: 1 },
          },
          state: { box: { x: 0, y: 128, z: 0, xd: 32, yd: 24, zd: 36 } },
        },
      },
    },
  } as unknown as SavedCharacterRooms<string>;

  migrateSavedCharacterRoomsInPlace(savedCharacterRooms);

  expect(
    (savedCharacterRooms.head!.items["door/legs"] as ItemTypeUnion<"doorLegs">)
      .config,
  ).toMatchObject({ part: "whole", times: { x: 2, y: 1, z: 1 } });
});
