import type { UnknownRecord } from "type-fest";
import { expect, test } from "vitest";

import {
  type CampaignInFormat1,
  migrateControllerStateInPlace,
  migrateStoreButtonActionInPlace,
  migrateSwitchSettingsInPlace,
  migrateTeleporterActivationInPlace,
  migrateTeleporterModificationToPositionInPlace,
  migrateTeleporterToPositionInPlace,
  type RoomInFormat1,
} from "./2";

test("a switch's left/right settings and side states become booleans", () => {
  const room: RoomInFormat1 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initialSetting: "right",
          modifies: [
            {
              expectType: "lift",
              leftState: { top: 4 },
              rightState: { top: 0 },
            },
          ],
        },
      },
    },
  };
  migrateSwitchSettingsInPlace(room);

  expect(room.items["s"]?.config).toEqual({
    initiallyOn: false,
    modifies: [
      { expectType: "lift", trueState: { top: 4 }, falseState: { top: 0 } },
    ],
  });
});

test("a timer already with boolean settings is left as it is", () => {
  const room: RoomInFormat1 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      t: {
        type: "timer",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 1_000,
          initiallyOn: true,
          modifies: [{ expectType: "lamp", trueState: { activated: true } }],
        },
      },
    },
  };
  migrateSwitchSettingsInPlace(room);

  expect(room.items["t"]?.config).toEqual({
    period: 1_000,
    initiallyOn: true,
    modifies: [{ expectType: "lamp", trueState: { activated: true } }],
  });
});

test("a button's side states become true/false", () => {
  const room: RoomInFormat1 = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      b: {
        type: "button",
        position: { x: 0, y: 0, z: 0 },
        config: {
          modifies: [{ expectType: "lamp", leftState: { activated: false } }],
        },
      },
    },
  };
  migrateSwitchSettingsInPlace(room);

  expect(room.items["b"]?.config).toEqual({
    modifies: [{ expectType: "lamp", trueState: { activated: false } }],
  });
});

test("a saved switch's left setting becomes isOn", () => {
  const state = { setting: "left" as "left", disabled: false };
  migrateControllerStateInPlace(state);

  expect(state).toEqual({ isOn: true, disabled: false });
});

const roomWithTeleporterConfig = (config: UnknownRecord): RoomInFormat1 => ({
  id: "room",
  planet: "egyptus",
  color: { hue: "cyan", shade: "basic" },
  items: {
    t: { type: "teleporter", position: { x: 0, y: 0, z: 0 }, config },
  },
});

test("a teleporter conditional on a store path names the planet instead", () => {
  const room = roomWithTeleporterConfig({
    toRoom: "elsewhere",
    activatedOnStoreValue: "planetsLiberated.egyptus",
  });
  migrateTeleporterActivationInPlace(room);

  expect(room.items["t"]?.config).toEqual({
    toRoom: "elsewhere",
    activatedIfPlanetLiberated: "egyptus",
  });
});

test("a teleporter already naming its planet is left as it is", () => {
  const room = roomWithTeleporterConfig({
    toRoom: "elsewhere",
    activatedIfPlanetLiberated: "safari",
  });
  migrateTeleporterActivationInPlace(room);

  expect(room.items["t"]?.config).toEqual({
    toRoom: "elsewhere",
    activatedIfPlanetLiberated: "safari",
  });
});

test("a teleporter with no condition is left as it is", () => {
  const room = roomWithTeleporterConfig({ toRoom: "elsewhere" });
  migrateTeleporterActivationInPlace(room);

  expect(room.items["t"]?.config).toEqual({ toRoom: "elsewhere" });
});

test("a teleporter landing at the destination's only teleporter lands on it by default", () => {
  // 2924c962/childrens v13:
  const campaign: CampaignInFormat1 = {
    formatVersion: 1,
    rooms: {
      blacktooth1head: {
        planet: "blacktooth",
        color: { hue: "cyan", shade: "basic" },
        items: {
          "teleporter@5,7,0": {
            config: {
              toPosition: { x: 5, y: 7, z: 0 },
              toRoom: "blacktooth2",
            },
            position: { x: 5, y: 7, z: 0 },
            type: "teleporter",
          },
        },
      },
      blacktooth2: {
        planet: "blacktooth",
        color: { hue: "cyan", shade: "basic" },
        items: {
          "teleporter@5,7,0": {
            config: {
              toPosition: { x: 5, y: 7, z: 0 },
              toRoom: "blacktooth1head",
            },
            position: { x: 5, y: 7, z: 0 },
            type: "teleporter",
          },
        },
      },
    },
  };
  migrateTeleporterToPositionInPlace(campaign);

  expect(
    campaign.rooms["blacktooth1head"].items["teleporter@5,7,0"].config,
  ).toEqual({ toRoom: "blacktooth2" });
});

test("a teleporter landing at one of several teleporters names it", () => {
  // 2924c962/childrens v13:
  const campaign: CampaignInFormat1 = {
    formatVersion: 1,
    rooms: {
      blacktooth60: {
        planet: "blacktooth",
        color: { hue: "cyan", shade: "dimmed" },
        items: {
          "teleporter@0,6,0": {
            config: {
              times: { x: 2, y: 2 },
              toPosition: { x: 0, y: 6, z: 0 },
              toRoom: "moonbase8",
            },
            position: { x: 0, y: 6, z: 0 },
            type: "teleporter",
          },
        },
      },
      moonbase8: {
        planet: "moonbase",
        color: { hue: "cyan", shade: "basic" },
        items: {
          "teleporter@0,6,0": {
            config: {
              times: { x: 2, y: 2 },
              toPosition: { x: 0, y: 6, z: 0 },
              toRoom: "blacktooth60",
            },
            position: { x: 0, y: 6, z: 0 },
            type: "teleporter",
          },
          "teleporter@6,6,0": {
            config: {
              times: { x: 2, y: 2 },
              toPosition: { x: 6, y: 6, z: 0 },
              toRoom: "blacktooth60",
            },
            position: { x: 6, y: 6, z: 0 },
            type: "teleporter",
          },
        },
      },
    },
  };
  migrateTeleporterToPositionInPlace(campaign);

  expect(
    campaign.rooms["blacktooth60"].items["teleporter@0,6,0"].config,
  ).toEqual({
    times: { x: 2, y: 2 },
    toRoom: "moonbase8",
    toItemId: "teleporter@0,6,0",
  });
});

test("a teleporter landing on top of a block names the block", () => {
  // 2924c962/childrens v13:
  const campaign: CampaignInFormat1 = {
    formatVersion: 1,
    rooms: {
      blacktooth83tofreedom: {
        planet: "blacktooth",
        color: { hue: "white", shade: "basic" },
        items: {
          "teleporter@7,2,1": {
            config: {
              toPosition: { x: 7, y: 2, z: 2 },
              toRoom: "finalroom",
            },
            position: { x: 7, y: 2, z: 1 },
            type: "teleporter",
          },
        },
      },
      finalroom: {
        planet: "blacktooth",
        color: { hue: "white", shade: "basic" },
        items: {
          "block@7,2,1": {
            config: { style: "organic" },
            position: { x: 7, y: 2, z: 1 },
            type: "block",
          },
        },
      },
    },
  };
  migrateTeleporterToPositionInPlace(campaign);

  expect(
    campaign.rooms["blacktooth83tofreedom"].items["teleporter@7,2,1"].config,
  ).toEqual({ toRoom: "finalroom", toItemId: "block@7,2,1" });
});

test("a teleporter landing at an empty position lands on the destination's only teleporter", () => {
  // 2924c962/old_test_rooms v3:
  const campaign: CampaignInFormat1 = {
    formatVersion: 1,
    rooms: {
      laboratory: {
        planet: "blacktooth",
        color: { hue: "white", shade: "basic" },
        items: {
          "teleporter@1,0,0": {
            type: "teleporter",
            config: {
              toRoom: "blacktooth-cyan-dimmed",
              toPosition: { x: 1, y: 0, z: 0 },
            },
            position: { x: 1, y: 0, z: 0 },
          },
        },
      },
      "blacktooth-cyan-dimmed": {
        planet: "blacktooth",
        color: { hue: "cyan", shade: "dimmed" },
        items: {
          "teleporter@2,2,0": {
            type: "teleporter",
            position: { x: 2, y: 2, z: 0 },
            config: {
              toRoom: "laboratory",
              toPosition: { x: 2, y: 2, z: 0 },
            },
          },
        },
      },
    },
  };
  migrateTeleporterToPositionInPlace(campaign);

  expect(campaign.rooms["laboratory"].items["teleporter@1,0,0"].config).toEqual(
    { toRoom: "blacktooth-cyan-dimmed" },
  );
});

test("a teleporter landing on a floor with no teleporter names the floor", () => {
  // 2924c962/test-rooms v137:
  const campaign: CampaignInFormat1 = {
    formatVersion: 1,
    rooms: {
      room_6: {
        color: { hue: "cyan", shade: "basic" },
        planet: "moonbase",
        items: {
          teleporter: {
            config: { toPosition: { x: 0, y: 0, z: 0 }, toRoom: "room_0" },
            position: { x: 5, y: 7, z: 0 },
            type: "teleporter",
          },
        },
      },
      room_0: {
        color: { hue: "cyan", shade: "basic" },
        planet: "moonbase",
        items: {
          floor: {
            config: {
              floorType: "standable",
              scenery: "moonbase",
              times: { x: 8, y: 8 },
            },
            position: { x: 0, y: 0, z: 0 },
            type: "floor",
          },
        },
      },
    },
  };
  migrateTeleporterToPositionInPlace(campaign);

  expect(campaign.rooms["room_6"].items["teleporter"].config).toEqual({
    toRoom: "room_0",
    toItemId: "floor",
  });
});

test("a switch giving a teleporter destination positions names the items landed on", () => {
  // 2924c962/test-rooms v137, after its settings became booleans:
  const campaign: CampaignInFormat1 = {
    formatVersion: 1,
    rooms: {
      room_6: {
        color: { hue: "cyan", shade: "basic" },
        planet: "moonbase",
        items: {
          switch: {
            config: {
              initiallyOn: true,
              modifies: [
                {
                  expectType: "teleporter",
                  trueState: {
                    toPosition: { x: 0, y: 0, z: 0 },
                    toRoom: "room_0",
                  },
                  falseState: {
                    toPosition: { x: 0, y: 7, z: 7 },
                    toRoom: "room_5",
                  },
                  targets: ["teleporter"],
                },
              ],
              type: "in-room",
            },
            position: { x: 4, y: 5, z: 0 },
            type: "switch",
          },
        },
      },
      room_0: {
        color: { hue: "cyan", shade: "basic" },
        planet: "moonbase",
        items: {
          floor: {
            config: {
              floorType: "standable",
              scenery: "moonbase",
              times: { x: 8, y: 8 },
            },
            position: { x: 0, y: 0, z: 0 },
            type: "floor",
          },
        },
      },
      room_5: {
        color: { hue: "magenta", shade: "basic" },
        planet: "moonbase",
        items: {
          floor: {
            config: {
              floorType: "standable",
              scenery: "moonbase",
              times: { x: 8, y: 8 },
            },
            position: { x: 0, y: 0, z: 0 },
            type: "floor",
          },
        },
      },
    },
  };
  migrateTeleporterModificationToPositionInPlace(campaign);

  expect(campaign.rooms["room_6"].items["switch"].config).toEqual({
    initiallyOn: true,
    modifies: [
      {
        expectType: "teleporter",
        trueState: { toRoom: "room_0", toItemId: "floor" },
        falseState: { toRoom: "room_5", toItemId: "floor" },
        targets: ["teleporter"],
      },
    ],
    type: "in-room",
  });
});

test("a button cycling the sprites option cycles the spritesheet name", () => {
  // the original campaign's blacktooth0switches at v27:
  const room: RoomInFormat1 = {
    planet: "blacktooth",
    color: { hue: "cyan", shade: "basic" },
    items: {
      bu: {
        config: { action: "nextSpritesOption", type: "in-store" },
        position: { x: 3, y: 2, z: 1 },
        type: "button",
      },
    },
  };
  migrateStoreButtonActionInPlace(room);

  expect(room.items["bu"].config).toEqual({
    action: "nextSpritesheetName",
    type: "in-store",
  });
});

test("a button turning a monster between facings gives them for its on and off settings", () => {
  // 2924c962/test-rooms v137, room_10:
  const room: RoomInFormat1 = {
    planet: "moonbase",
    color: { hue: "cyan", shade: "basic" },
    items: {
      button: {
        config: {
          modifies: [
            {
              expectType: "monster",
              leftState: { facing: { x: 0, y: -1, z: 0 } },
              rightState: { facing: { x: -1, y: 0, z: 0 } },
              targets: ["skiHead"],
            },
          ],
        },
        position: { x: 3, y: 3, z: 0 },
        type: "button",
      },
    },
  };
  migrateSwitchSettingsInPlace(room);

  expect(room.items["button"].config).toEqual({
    modifies: [
      {
        expectType: "monster",
        trueState: { facing: { x: 0, y: -1, z: 0 } },
        falseState: { facing: { x: -1, y: 0, z: 0 } },
        targets: ["skiHead"],
      },
    ],
  });
});
