import { expect, test } from "vitest";

import { roomNonContiguousRelationship } from "../../RoomJson";
import {
  isLegacyWholeRoomSubRooms,
  type LegacyLabelledRoom,
  type LegacyNonContiguousRoom,
  type LegacyVerticalLinksRoom,
  migrateCeilingRelativePointInPlace,
  migrateMapLabelInPlace,
  migrateModificationsInPlace,
  migrateMonsterStartDirectionInPlace,
  migrateNonContiguousRelationshipInPlace,
  migrateOffGridPositionsInPlace,
  migrateRoomSizeInPlace,
  migrateScrollSourceInPlace,
  migrateTeleporterStorePathInPlace,
  migrateTowersInPlace,
  migrateUncolouriseSwitchInPlace,
  migrateVerticalLinksInPlace,
  migrateWallTilesInPlace,
  migrateWhilePlayerNearInPlace,
  migrateZeroLengthWallsInPlace,
  type RoomBeforeFormat1,
} from "./1";

const roomWithItems = (
  items: RoomBeforeFormat1["items"],
): RoomBeforeFormat1 => ({ planet: "blacktooth", items });

test("splits an x/y-repeated tower into one z-only tower per cell", () => {
  const room = roomWithItems({
    t: {
      type: "block",
      position: { x: 2, y: 3, z: 0 },
      config: { style: "tower", times: { x: 2, y: 2, z: 3 } },
    },
  });

  migrateTowersInPlace(room);

  expect(room.items).toEqual({
    b: {
      type: "block",
      position: { x: 2, y: 3, z: 0 },
      config: { style: "tower", times: { z: 3 } },
    },
    b1: {
      type: "block",
      position: { x: 2, y: 4, z: 0 },
      config: { style: "tower", times: { z: 3 } },
    },
    b2: {
      type: "block",
      position: { x: 3, y: 3, z: 0 },
      config: { style: "tower", times: { z: 3 } },
    },
    b3: {
      type: "block",
      position: { x: 3, y: 4, z: 0 },
      config: { style: "tower", times: { z: 3 } },
    },
  });
});

test("drops redundant x/y=1 from a single-column tower's times", () => {
  const room = roomWithItems({
    t: {
      type: "block",
      position: { x: 0, y: 0, z: 0 },
      config: { style: "tower", times: { x: 1, y: 1, z: 4 } },
    },
  });

  migrateTowersInPlace(room);

  expect(room.items.t.config).toEqual({ style: "tower", times: { z: 4 } });
});

test("a height-1 tower keeps no times at all", () => {
  const room = roomWithItems({
    t: {
      type: "block",
      position: { x: 0, y: 0, z: 0 },
      config: { style: "tower", times: { x: 2 } },
    },
  });

  migrateTowersInPlace(room);

  expect(room.items).toEqual({
    b: {
      type: "block",
      position: { x: 0, y: 0, z: 0 },
      config: { style: "tower" },
    },
    b1: {
      type: "block",
      position: { x: 1, y: 0, z: 0 },
      config: { style: "tower" },
    },
  });
});

test("leaves non-tower blocks untouched", () => {
  const items: RoomBeforeFormat1["items"] = {
    b: {
      type: "block",
      position: { x: 0, y: 0, z: 0 },
      config: { style: "organic", times: { x: 2, y: 2 } },
    },
  };
  const room = roomWithItems(items);

  migrateTowersInPlace(room);

  expect(room.items).toEqual(items);
});

/** a room with a single legacy wall: a near (towards) wall sized by `times`, no tiles */
const roomWithLegacyWall = (): RoomBeforeFormat1 => ({
  planet: "blacktooth",
  color: { hue: "cyan", shade: "basic" },
  items: {
    wall_0: {
      type: "wall",
      position: { x: 0, y: 0, z: 0 },
      config: { direction: "towards", times: { x: 3 } },
    },
  },
});

const wallConfigOf = (room: RoomBeforeFormat1) => room.items["wall_0"].config;

test("a legacy wall (times, no tiles) gains tiles of the times length", () => {
  const room = roomWithLegacyWall();
  migrateWallTilesInPlace(room);

  expect(wallConfigOf(room).tiles).toHaveLength(3);
});

test("the legacy times property is removed", () => {
  const room = roomWithLegacyWall();
  migrateWallTilesInPlace(room);

  expect(wallConfigOf(room).times).toBeUndefined();
});

test("idempotent: a wall that already carries tiles is left unchanged", () => {
  const room: RoomBeforeFormat1 = {
    planet: "blacktooth",
    color: { hue: "cyan", shade: "basic" },
    items: {
      wall_0: {
        type: "wall",
        position: { x: 0, y: 0, z: 0 },
        config: { direction: "away", tiles: ["wall", "wall"] },
      },
    },
  };
  const original = structuredClone(room);
  migrateWallTilesInPlace(room);

  expect(room).toEqual(original);
});

const baseRoom = {
  planet: "blacktooth" as const,
  color: { hue: "cyan", shade: "basic" } as const,
  items: {},
};

test("undivided room: top-level link moves to the whole-room ('*') sub-room", () => {
  const room: LegacyVerticalLinksRoom = { ...baseRoom, roomAbove: "room_1" };
  migrateVerticalLinksInPlace(room);

  const subRooms = room.meta!.subRooms!;
  expect<boolean>(isLegacyWholeRoomSubRooms(subRooms)).toBe(true);
  expect(isLegacyWholeRoomSubRooms(subRooms) && subRooms["*"].above).toEqual({
    room: "room_1",
  });
});

test("undivided room: the legacy top-level link fields are removed", () => {
  const room: LegacyVerticalLinksRoom = { ...baseRoom, roomAbove: "room_1" };
  migrateVerticalLinksInPlace(room);

  expect(room).not.toHaveProperty("roomAbove");
});

test("divided room: the link lands on the origin (0,0) cell", () => {
  const room: LegacyVerticalLinksRoom = {
    ...baseRoom,
    roomBelow: "other",
    meta: {
      subRooms: {
        "0": {
          gridPosition: { x: 0, y: 0 },
          physicalPosition: { from: { x: 0, y: 0 }, to: { x: 8, y: 8 } },
        },
        "1": {
          gridPosition: { x: 1, y: 0 },
          physicalPosition: { from: { x: 8, y: 0 }, to: { x: 16, y: 8 } },
        },
      },
    },
  };
  migrateVerticalLinksInPlace(room);

  const subRooms = room.meta!.subRooms!;
  expect(
    isLegacyWholeRoomSubRooms(subRooms) ? undefined : subRooms["0"]!.below,
  ).toEqual({ room: "other" });
});

test("idempotent: a room's links already on a sub-room are left unchanged", () => {
  const room: LegacyVerticalLinksRoom = {
    ...baseRoom,
    meta: { subRooms: { "*": { above: { room: "room_1" } } } },
  };
  const original = structuredClone(room);
  migrateVerticalLinksInPlace(room);

  expect(room).toEqual(original);
});

const relationship = {
  with: { room: "room_1" },
  gridOffset: { x: 2, y: 4, z: 0 },
};

test("undivided room: room-level relationship moves to the whole-room ('*') cell", () => {
  const room: LegacyNonContiguousRoom = {
    ...baseRoom,
    meta: { nonContiguousRelationship: relationship },
  };
  migrateNonContiguousRelationshipInPlace(room);

  expect<boolean>(isLegacyWholeRoomSubRooms(room.meta!.subRooms!)).toBe(true);
  expect(roomNonContiguousRelationship(room)).toEqual(relationship);
});

test("undivided room: the legacy room-level relationship is removed", () => {
  const room: LegacyNonContiguousRoom = {
    ...baseRoom,
    meta: { nonContiguousRelationship: relationship },
  };
  migrateNonContiguousRelationshipInPlace(room);

  expect(room.meta).not.toHaveProperty("nonContiguousRelationship");
});

test("divided room: the relationship lands on the origin (0,0) cell", () => {
  const room: LegacyNonContiguousRoom = {
    ...baseRoom,
    meta: {
      nonContiguousRelationship: relationship,
      subRooms: {
        "0": {
          gridPosition: { x: 0, y: 0 },
          physicalPosition: { from: { x: 0, y: 0 }, to: { x: 8, y: 8 } },
        },
        "1": {
          gridPosition: { x: 1, y: 0 },
          physicalPosition: { from: { x: 8, y: 0 }, to: { x: 16, y: 8 } },
        },
      },
    },
  };
  migrateNonContiguousRelationshipInPlace(room);

  expect(roomNonContiguousRelationship(room, "0")).toEqual(relationship);
});

test("composes with a vertical link already on the whole-room ('*') cell", () => {
  const room: LegacyNonContiguousRoom = {
    ...baseRoom,
    meta: {
      nonContiguousRelationship: relationship,
      subRooms: { "*": { above: { room: "room_2" } } },
    },
  };
  migrateNonContiguousRelationshipInPlace(room);

  const subRooms = room.meta!.subRooms!;
  expect(isLegacyWholeRoomSubRooms(subRooms) && subRooms["*"].above).toEqual({
    room: "room_2",
  });
  expect(roomNonContiguousRelationship(room)).toEqual(relationship);
});

test("idempotent: a relationship already on a sub-room is left unchanged", () => {
  const room: LegacyNonContiguousRoom = {
    ...baseRoom,
    meta: { subRooms: { "*": { nonContiguousRelationship: relationship } } },
  };
  const original = structuredClone(room);
  migrateNonContiguousRelationshipInPlace(room);

  expect(room).toEqual(original);
});

test("a room that gave its own size no longer does", () => {
  // bba40a78/Jons rooms v3, saved 29 July 2025:
  const room: RoomBeforeFormat1 = {
    id: "room_1",
    planet: "blacktooth",
    color: { hue: "magenta", shade: "basic" },
    size: { x: 8, y: 8 },
    items: {},
  };
  migrateRoomSizeInPlace(room);

  expect(room).not.toHaveProperty("size");
});

test("a room's ceiling portal point is removed", () => {
  // 2924c962/childrens v13 (copied from the original campaign's bookworld28):
  const room: RoomBeforeFormat1 = {
    ...baseRoom,
    ceilingRelativePoint: { x: 4, y: 4 },
  };
  migrateCeilingRelativePointInPlace(room);

  expect(room).not.toHaveProperty("ceilingRelativePoint");
});

test("a map label offset away from the room is placed away", () => {
  // 2924c962/childrens v13, moonbase21tosafari:
  const room: LegacyLabelledRoom = {
    ...baseRoom,
    meta: {
      label: { align: "left", gridOffset: { x: 0, y: 0.75 }, text: "Safari" },
    },
  };
  migrateMapLabelInPlace(room);

  expect(room.meta?.label).toEqual({ direction: "away", text: "Safari" });
});

test("a map label offset towards the room is placed towards", () => {
  // 2924c962/childrens v13, moonbase22topenitentiary:
  const room: LegacyLabelledRoom = {
    ...baseRoom,
    meta: {
      label: {
        align: "right",
        gridOffset: { x: 0, y: -0.75 },
        text: "Penitentiary",
      },
    },
  };
  migrateMapLabelInPlace(room);

  expect(room.meta?.label).toEqual({
    direction: "towards",
    text: "Penitentiary",
  });
});

test("a map label placed by direction is left as it is", () => {
  const room: LegacyLabelledRoom = {
    ...baseRoom,
    meta: { label: { direction: "away", text: "Safari" } },
  };
  migrateMapLabelInPlace(room);

  expect(room.meta?.label).toEqual({ direction: "away", text: "Safari" });
});

test("an item off the grid moves to the nearest point on it", () => {
  // 2924c962/childrens v13 (copied from the original campaign's blacktooth60):
  const room = roomWithItems({
    "barrier@0,3,0": {
      config: { axis: "x", times: { x: 3, z: 3 } },
      position: { x: 0, y: 3.4, z: 0 },
      type: "barrier",
    },
  });
  migrateOffGridPositionsInPlace(room);

  expect(room.items["barrier@0,3,0"].position).toEqual({
    x: 0,
    y: 3.375,
    z: 0,
  });
});

test("an item on the grid is left where it is", () => {
  const room = roomWithItems({
    computerBot: {
      type: "monster",
      config: {
        which: "computerBot",
        activated: "off",
        movement: "patrol-randomly-xy4-and-reverse",
        startDirection: "towards",
      },
      position: { x: 3.125, y: 3.75, z: 0 },
    },
  });
  migrateOffGridPositionsInPlace(room);

  expect(room.items["computerBot"].position).toEqual({
    x: 3.125,
    y: 3.75,
    z: 0,
  });
});

test("a monster active only while the player is near is activated", () => {
  // 2924c962/childrens v13, blacktooth53market:
  const room = roomWithItems({
    "monster@2,4,0": {
      config: {
        activated: "while-player-near",
        movement: "towards-analogue",
        which: "helicopterBug",
      },
      position: { x: 2, y: 4, z: 0 },
      type: "monster",
    },
  });
  migrateWhilePlayerNearInPlace(room);

  expect(room.items["monster@2,4,0"].config).toEqual({
    activated: "on",
    movement: "towards-analogue",
    which: "helicopterBug",
  });
});

test("a monkey with no start direction starts facing towards", () => {
  // 2924c962/childrens v13, blacktooth74:
  const room = roomWithItems({
    "monster@3,3,0": {
      config: {
        activated: "on",
        movement: "patrol-randomly-xy4",
        which: "monkey",
      },
      position: { x: 3, y: 3, z: 0 },
      type: "monster",
    },
  });
  migrateMonsterStartDirectionInPlace(room);

  expect(room.items["monster@3,3,0"].config).toEqual({
    activated: "on",
    movement: "patrol-randomly-xy4",
    which: "monkey",
    startDirection: "towards",
  });
});

test("a computer bot's start direction is left as it is", () => {
  const config = {
    which: "computerBot",
    activated: "off",
    movement: "patrol-randomly-xy4-and-reverse",
    startDirection: "left",
  };
  const room = roomWithItems({
    computerBot: {
      type: "monster",
      config: { ...config },
      position: { x: 0, y: 7, z: 0 },
    },
  });
  migrateMonsterStartDirectionInPlace(room);

  expect(room.items["computerBot"].config).toEqual(config);
});

test("a teleporter's store path from the root of the store is from the game in play", () => {
  // 2924c962/childrens v13, bookworld39:
  const room = roomWithItems({
    "teleporter@7,3,0": {
      config: {
        activatedOnStoreValue: "gameInPlay.planetsLiberated.bookworld",
        times: { y: 2 },
        toPosition: { x: 7, y: 3, z: 0 },
        toRoom: "bookworld1",
      },
      position: { x: 7, y: 3, z: 0 },
      type: "teleporter",
    },
  });
  migrateTeleporterStorePathInPlace(room);

  expect(room.items["teleporter@7,3,0"].config).toEqual({
    activatedOnStoreValue: "planetsLiberated.bookworld",
    times: { y: 2 },
    toPosition: { x: 7, y: 3, z: 0 },
    toRoom: "bookworld1",
  });
});

test("a teleporter's store path from the game in play is left as it is", () => {
  const config = {
    activatedOnStoreValue: "planetsLiberated.egyptus",
    times: { x: 2, y: 2 },
    toItemId: "b2",
    toRoom: "egyptus4",
  };
  const room = roomWithItems({
    t: {
      config: { ...config },
      position: { x: 3, y: 3, z: 0 },
      type: "teleporter",
    },
  });
  migrateTeleporterStorePathInPlace(room);

  expect(room.items["t"].config).toEqual(config);
});

test("a scroll showing a page of the manual is sourced from the manual", () => {
  // 2924c962/test-rooms v137, room_3:
  const room = roomWithItems({
    pickup_6: {
      config: { gives: "scroll", page: "blacktooth" },
      position: { x: 2, y: 6, z: 8 },
      type: "pickup",
    },
  });
  migrateScrollSourceInPlace(room);

  expect(room.items["pickup_6"].config).toEqual({
    gives: "scroll",
    page: "blacktooth",
    source: "manual",
  });
});

test("a scroll of inline markdown is left as it is", () => {
  const config = {
    gives: "scroll",
    source: "inline",
    markdown: "#Write me\n\nTODO: Put content here",
  };
  const room = roomWithItems({
    pickup: {
      config: { ...config },
      position: { x: 0, y: 0, z: 0 },
      type: "pickup",
    },
  });
  migrateScrollSourceInPlace(room);

  expect(room.items["pickup"].config).toEqual(config);
});

test("a switch ganged to another flips it", () => {
  // 2924c962/childrens v13, moonbase13:
  const room = roomWithItems({
    switch: {
      config: {
        initialSetting: "right",
        modifies: [
          {
            expectType: "switch",
            leftState: { setting: "left" },
            rightState: { setting: "right" },
            targets: ["switch2"],
          },
        ],
      },
      position: { x: 0, y: 0, z: 0 },
      type: "switch",
    },
  });
  migrateModificationsInPlace(room);

  expect(room.items["switch"].config).toEqual({
    initialSetting: "right",
    modifies: [{ expectType: "switch", targets: ["switch2"], flip: true }],
  });
});

test("a switch ganged opposite to another flips it", () => {
  // 2924c962/test-rooms v137, room_6:
  const room = roomWithItems({
    switch: {
      config: {
        initialSetting: "left",
        modifies: [
          {
            expectType: "switch",
            leftState: { setting: "right" },
            rightState: { setting: "left" },
            targets: ["switch_3"],
          },
        ],
      },
      position: { x: 0, y: 0, z: 0 },
      type: "switch",
    },
  });
  migrateModificationsInPlace(room);

  expect(room.items["switch"].config).toEqual({
    initialSetting: "left",
    modifies: [{ expectType: "switch", targets: ["switch_3"], flip: true }],
  });
});

test("a button turning a monster between opposite facings switches its direction", () => {
  // 2924c962/sequel v589, room_6:
  const room = roomWithItems({
    button: {
      type: "button",
      config: {
        modifies: [
          {
            expectType: "monster",
            targets: ["skiHead"],
            leftState: { facing: { x: -1, y: 0, z: 0 } },
            rightState: { facing: { x: 1, y: 0, z: 0 } },
          },
        ],
      },
      position: { x: 2, y: 4.5, z: 0 },
    },
  });
  migrateModificationsInPlace(room);

  expect(room.items["button"].config).toEqual({
    modifies: [
      {
        expectType: "monster",
        targets: ["skiHead"],
        switchedDirection: "right",
      },
    ],
  });
});

test("a button turning a monster between facings that aren't opposite is left as it is", () => {
  // 2924c962/test-rooms v137, room_10:
  const modification = {
    expectType: "monster",
    leftState: { facing: { x: 0, y: -1, z: 0 } },
    rightState: { facing: { x: -1, y: 0, z: 0 } },
    targets: ["skiHead"],
  };
  const room = roomWithItems({
    button: {
      type: "button",
      config: { modifies: [structuredClone(modification)] },
      position: { x: 0, y: 0, z: 0 },
    },
  });
  migrateModificationsInPlace(room);

  expect(room.items["button"].config).toEqual({ modifies: [modification] });
});

test("a near wall of negative length is removed", () => {
  // 2924c962/sequel v589, room_23:
  const room = roomWithItems({
    "rightWall/afterDoor": {
      type: "wall",
      config: { direction: "right", times: { y: -1 } },
      position: { x: 0, y: 9, z: 0 },
    },
  });
  migrateZeroLengthWallsInPlace(room);

  expect(room.items).not.toHaveProperty("rightWall/afterDoor");
});

test("a near wall with a length is kept", () => {
  // 2924c962/sequel v589, room_23:
  const room = roomWithItems({
    "rightWall/beforeDoor": {
      type: "wall",
      config: { direction: "right", times: { y: 7 } },
      position: { x: 0, y: 0, z: 0 },
    },
  });
  migrateZeroLengthWallsInPlace(room);

  expect(room.items).toHaveProperty("rightWall/beforeDoor");
});

test("a switch toggling the uncolourised setting becomes a button cycling the sprites", () => {
  // 2924c962/childrens v13, blacktooth1head:
  const room = roomWithItems({
    colouriseSwitch: {
      config: {
        initialSetting: "left",
        path: "displaySettings.uncolourised",
        type: "in-store",
      },
      position: { x: 5, y: 3, z: 0 },
      type: "switch",
    },
  });
  migrateUncolouriseSwitchInPlace(room);

  expect(room.items["colouriseSwitch"]).toEqual({
    config: { action: "nextSpritesOption", type: "in-store" },
    position: { x: 5, y: 3, z: 0 },
    type: "button",
  });
});

test("a switch toggling the crt filter is left as it is", () => {
  // the original campaign's blacktooth1head at v21:
  const crtSwitch = {
    config: {
      initialSetting: "left",
      path: "displaySettings.crtFilter",
      type: "in-store",
    },
    position: { x: 5, y: 4, z: 0 },
    type: "switch",
  };
  const room = roomWithItems({
    crtSwitch: structuredClone(crtSwitch),
  });
  migrateUncolouriseSwitchInPlace(room);

  expect(room.items["crtSwitch"]).toEqual(crtSwitch);
});
