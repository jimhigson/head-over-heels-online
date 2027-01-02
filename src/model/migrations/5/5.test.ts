import { expect, test } from "vitest";

import {
  migrateFlipToGangInPlace,
  migrateLocomotionAndWakesOnInPlace,
  type RoomInFormat4,
} from "./5";

test.for([
  { controllerIsOn: true, targetIsOn: true, gang: true },
  { controllerIsOn: false, targetIsOn: false, gang: true },
  { controllerIsOn: true, targetIsOn: false, gang: false },
  { controllerIsOn: false, targetIsOn: true, gang: false },
] as const)(
  "a switch starting on: $controllerIsOn, flipping one starting on: $targetIsOn that flips it back, gangs it $gang",
  ({ controllerIsOn, targetIsOn, gang }) => {
    const room: RoomInFormat4 = {
      id: "room",
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        s1: {
          type: "switch",
          position: { x: 0, y: 0, z: 0 },
          config: {
            initiallyOn: controllerIsOn,
            controls: [{ expectType: "switch", itemIds: ["s2"], flip: true }],
          },
        },
        s2: {
          type: "switch",
          position: { x: 1, y: 0, z: 0 },
          config: {
            initiallyOn: targetIsOn,
            controls: [{ expectType: "switch", itemIds: ["s1"], flip: true }],
          },
        },
      },
    };
    migrateFlipToGangInPlace(room);

    expect(room.items["s1"]?.config).toEqual({
      initiallyOn: controllerIsOn,
      controls: [{ expectType: "switch", itemIds: ["s2"], gang }],
    });
  },
);

test("switches all flipping every switch, some in step and some not, get an entry for each", () => {
  const room: RoomInFormat4 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
      s3: {
        type: "switch",
        position: { x: 2, y: 0, z: 0 },
        config: {
          initiallyOn: true,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
    },
  };
  migrateFlipToGangInPlace(room);

  expect(room.items["s1"]?.config).toEqual({
    initiallyOn: false,
    controls: [
      { expectType: "switch", itemIds: ["s2"], gang: true },
      { expectType: "switch", itemIds: ["s3"], gang: false },
    ],
  });
});

test("switches all flipping every switch, all in step, keep targeting every switch", () => {
  const room: RoomInFormat4 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: true,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: {
          initiallyOn: true,
          controls: [{ expectType: "switch", flip: true }],
        },
      },
    },
  };
  migrateFlipToGangInPlace(room);

  expect(room.items["s1"]?.config).toEqual({
    initiallyOn: true,
    controls: [{ expectType: "switch", gang: true }],
  });
});

test("switches in a chain, each flipping only the next, keep flipping", () => {
  const room: RoomInFormat4 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", itemIds: ["s2"], flip: true }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", itemIds: ["s3"], flip: true }],
        },
      },
      s3: {
        type: "switch",
        position: { x: 2, y: 0, z: 0 },
        config: { initiallyOn: false, controls: [] },
      },
    },
  };
  const roomBefore = structuredClone(room);
  migrateFlipToGangInPlace(room);

  expect<RoomInFormat4>(room).toEqual<RoomInFormat4>(roomBefore);
});

test("a button keeps flipping a switch, which can be toggled without it", () => {
  const room: RoomInFormat4 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      b: {
        type: "button",
        position: { x: 0, y: 0, z: 0 },
        config: {
          controls: [{ expectType: "switch", itemIds: ["s"], flip: true }],
        },
      },
      s: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: { initiallyOn: true, controls: [] },
      },
    },
  };
  const roomBefore = structuredClone(room);
  migrateFlipToGangInPlace(room);

  expect<RoomInFormat4>(room).toEqual<RoomInFormat4>(roomBefore);
});

test("a room already using gang is left as it is", () => {
  const room: RoomInFormat4 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s1: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [{ expectType: "switch", itemIds: ["s2"], gang: false }],
        },
      },
      s2: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: { initiallyOn: false, controls: [] },
      },
    },
  };
  const roomBefore = structuredClone(room);
  migrateFlipToGangInPlace(room);

  expect<RoomInFormat4>(room).toEqual<RoomInFormat4>(roomBefore);
});

test.for([
  { disabled: true, wakesOn: undefined },
  { disabled: "until-player-near", wakesOn: "player-near" },
] as const)(
  "a monster disabled $disabled becomes disabled, waking on $wakesOn, its movement its locomotion",
  ({ disabled, wakesOn }) => {
    const room: RoomInFormat4 = {
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        m: {
          type: "cyberman",
          position: { x: 0, y: 0, z: 0 },
          config: {
            disabled,
            movement: "towards-on-shortest-axis-xy4",
            direction: "left",
          },
        },
      },
    };
    migrateLocomotionAndWakesOnInPlace(room);

    expect(room.items["m"]?.config).toEqual({
      disabled: true,
      wakesOn,
      locomotion: "towards-on-shortest-axis-xy4",
      direction: "left",
    });
  },
);

test("a moving platform disabled until-stand becomes disabled, waking on stand", () => {
  const room: RoomInFormat4 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      p: {
        type: "movingPlatform",
        position: { x: 0, y: 0, z: 0 },
        config: {
          movement: "clockwise",
          disabled: "until-stand",
          direction: "left",
        },
      },
    },
  };
  migrateLocomotionAndWakesOnInPlace(room);

  expect(room.items["p"]?.config).toEqual({
    locomotion: "clockwise",
    disabled: true,
    wakesOn: "stand",
    direction: "left",
  });
});

test("a controller's states no longer set whether their item was ever enabled", () => {
  const room: RoomInFormat4 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [
            {
              expectType: "movingPlatform",
              trueState: { disabled: false, everEnabled: true },
              falseState: { disabled: true },
            },
          ],
        },
      },
    },
  };
  migrateLocomotionAndWakesOnInPlace(room);

  expect(room.items["s"]?.config).toEqual({
    initiallyOn: false,
    controls: [
      {
        expectType: "movingPlatform",
        trueState: { disabled: false },
        falseState: { disabled: true },
      },
    ],
  });
});

test.for([
  { makesStable: true, disappearing: null },
  { makesStable: false, disappearing: { on: "stand" } },
] as const)(
  "a block's makesStable $makesStable becomes disappearing $disappearing, the state it gives for on",
  ({ makesStable, disappearing }) => {
    const room: RoomInFormat4 = {
      planet: "egyptus",
      color: { hue: "cyan", shade: "basic" },
      items: {
        s: {
          type: "switch",
          position: { x: 0, y: 0, z: 0 },
          config: {
            initiallyOn: false,
            controls: [{ expectType: "block", itemIds: ["b"], makesStable }],
          },
        },
      },
    };
    migrateLocomotionAndWakesOnInPlace(room);

    expect(room.items["s"]?.config).toEqual({
      initiallyOn: false,
      controls: [{ expectType: "block", itemIds: ["b"], disappearing }],
    });
  },
);

test("an emitter's monster recipe has its movement as its locomotion", () => {
  const room: RoomInFormat4 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      e: {
        type: "emitter",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 1_000,
          emits: {
            type: "probabilistic",
            choices: [
              {
                emits: {
                  type: "dalek",
                  config: { movement: "patrol-randomly-diagonal" },
                },
              },
            ],
          },
        },
      },
    },
  };
  migrateLocomotionAndWakesOnInPlace(room);

  expect(room.items["e"]?.config).toEqual({
    period: 1_000,
    emits: {
      type: "probabilistic",
      choices: [
        {
          emits: {
            type: "dalek",
            config: { locomotion: "patrol-randomly-diagonal" },
          },
        },
      ],
    },
  });
});

test("a room already using locomotion and wakesOn is left as it is", () => {
  const room: RoomInFormat4 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      m: {
        type: "dalek",
        position: { x: 0, y: 0, z: 0 },
        config: {
          disabled: true,
          wakesOn: "player-near",
          locomotion: "patrol-randomly-diagonal",
        },
      },
      s: {
        type: "switch",
        position: { x: 1, y: 0, z: 0 },
        config: {
          initiallyOn: false,
          controls: [
            { expectType: "block", itemIds: ["b"], disappearing: null },
          ],
        },
      },
    },
  };
  const roomBefore = structuredClone(room);
  migrateLocomotionAndWakesOnInPlace(room);

  expect<RoomInFormat4>(room).toEqual<RoomInFormat4>(roomBefore);
});

test("a button facing a monster along a vector names the vector's direction", () => {
  const room: RoomInFormat4 = {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      b: {
        type: "button",
        position: { x: 0, y: 0, z: 0 },
        config: {
          controls: [
            {
              expectType: "skiHead",
              itemIds: ["skiHead"],
              trueState: { facing: { x: 0, y: -1, z: 0 } },
              falseState: { facing: { x: -1, y: 0, z: 0 } },
            },
          ],
        },
      },
    },
  };
  migrateLocomotionAndWakesOnInPlace(room);

  expect(room.items["b"]?.config).toEqual({
    controls: [
      {
        expectType: "skiHead",
        itemIds: ["skiHead"],
        trueState: { facing: "towards" },
        falseState: { facing: "right" },
      },
    ],
  });
});
