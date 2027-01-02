import { expect, test } from "vitest";

import type { ItemTypeUnion } from "../../../_generated/types/ItemInPlayUnion";
import { addDoorToRoom } from "../../../model/inPlaceMutators/addDoorToRoom";
import { createNewRoom } from "../../../model/inPlaceMutators/createNewRoom";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import { roomSpatialIndexKey } from "../../../model/RoomState";
import { noPlanetsLiberated } from "../../../store/slices/gameInPlay/gameInPlaySlice";
import { emptyUserSettings } from "../../../store/slices/userSettings/emptyUserSettings";
import {
  type DirectionXy4,
  doorAlongAxis,
  type Xyz,
  type XyzBox,
} from "../../../utils/vectors/vectors";
import { hasCollisionItemWithIndex } from "../../collision/aabbCollision";
import { blockSizePx, veryHighZ } from "../../physics/mechanicsConstants";
import { loadRoom } from "./loadRoom";

type DoorsCase = {
  doors: { along: number; z: number }[];
  /**
   * along and z of each loaded box, in blocks
   */
  legs: { start: number; length: number; z: number; height: number }[];
  blockers: { start: number; length: number; z: number }[];
};

const loadDoors = (
  direction: DirectionXy4,
  doors: { along: number; z: number }[],
) => {
  const roomJson = createNewRoom<string, string>(
    { x: 8, y: 8 },
    { hue: "cyan", shade: "basic" },
    "blacktooth",
    [{ x: 0, y: 0 }],
  );
  for (const { along, z } of doors) {
    const through = direction === "away" || direction === "left" ? 8 : 0;
    const position: Xyz =
      doorAlongAxis(direction) === "x" ?
        { x: along, y: through, z }
      : { x: through, y: along, z };
    addDoorToRoom<string, string>(roomJson, position, direction, {
      toRoom: "otherRoom",
    });
  }
  return loadRoom({
    roomId: "testRoom",
    roomJson,
    scrollsRead: {},
    planetsLiberated: noPlanetsLiberated,
    roomPickupsCollected: {},
    isNewGame: false,
    userSettings: emptyUserSettings,
  });
};

const spanAlong = (box: Readonly<XyzBox>, direction: DirectionXy4) =>
  doorAlongAxis(direction) === "x" ?
    { start: box.x / blockSizePx.x, length: box.xd / blockSizePx.x }
  : { start: box.y / blockSizePx.y, length: box.yd / blockSizePx.y };

const directions: DirectionXy4[] = ["away", "left", "towards", "right"];

const cases: Record<string, DoorsCase> = {
  "one door": {
    doors: [{ along: 3, z: 2 }],
    legs: [{ start: 3, length: 2, z: 0, height: 2 }],
    blockers: [{ start: 3, length: 2, z: 6 }],
  },
  "a door right above another": {
    doors: [
      { along: 3, z: 0 },
      { along: 3, z: 5 },
    ],
    legs: [{ start: 3, length: 2, z: 4, height: 1 }],
    blockers: [{ start: 3, length: 2, z: 9 }],
  },
  "a door overlapping half of the door below": {
    doors: [
      { along: 3, z: 0 },
      { along: 4, z: 6 },
    ],
    legs: [
      { start: 4, length: 1, z: 4, height: 2 },
      { start: 5, length: 1, z: 0, height: 6 },
    ],
    blockers: [
      { start: 3, length: 1, z: 4 },
      { start: 4, length: 2, z: 10 },
    ],
  },
  "three doors, each above the last": {
    doors: [
      { along: 3, z: 0 },
      { along: 3, z: 5 },
      { along: 3, z: 11 },
    ],
    legs: [
      { start: 3, length: 2, z: 4, height: 1 },
      { start: 3, length: 2, z: 9, height: 2 },
    ],
    blockers: [{ start: 3, length: 2, z: 15 }],
  },
  "a door above two doors side by side": {
    doors: [
      { along: 2, z: 0 },
      { along: 4, z: 0 },
      { along: 3, z: 5 },
    ],
    legs: [{ start: 3, length: 2, z: 4, height: 1 }],
    blockers: [
      { start: 2, length: 1, z: 4 },
      { start: 5, length: 1, z: 4 },
      { start: 3, length: 2, z: 9 },
    ],
  },
};

const allCases = Object.entries(cases).flatMap(([name, doorsCase]) =>
  directions.map((direction) => ({ name, direction, ...doorsCase })),
);

test.for(allCases)(
  "$name ($direction): legs stand on whatever is below",
  ({ direction, doors, legs }) => {
    const loadedLegs = roomItemsIterable(loadDoors(direction, doors).items)
      .filter((item) => item.type === "doorLegs")
      .toArray();

    expect(
      loadedLegs.map(({ state: { box } }) => ({
        ...spanAlong(box, direction),
        z: box.z / blockSizePx.z,
        height: box.zd / blockSizePx.z,
      })),
    ).toEqual(legs);
    expect(
      loadedLegs.map(({ config }) => config.times[doorAlongAxis(direction)]),
    ).toEqual(legs.map(({ length }) => length));
  },
);

test.for(allCases)(
  "$name ($direction): the wall above is blocked where no door is above",
  ({ direction, doors, blockers }) => {
    const loadedBlockers = roomItemsIterable(loadDoors(direction, doors).items)
      .filter(
        (item): item is ItemTypeUnion<"blocker", string, string> =>
          item.type === "blocker" && item.jsonItemId !== undefined,
      )
      .toArray();

    expect(loadedBlockers.map(({ state: { box } }) => box.zd)).toEqual(
      blockers.map(() => veryHighZ),
    );
    expect(
      loadedBlockers
        .map(({ state: { box } }) => ({
          ...spanAlong(box, direction),
          z: box.z / blockSizePx.z,
        }))
        .toSorted((a, b) => a.z - b.z || a.start - b.start),
    ).toEqual(blockers);
  },
);

test.for(allCases)(
  "$name ($direction): no part of a door overlaps another door",
  ({ direction, doors }) => {
    const room = loadDoors(direction, doors);
    for (const doorPart of roomItemsIterable(room.items)) {
      if (
        doorPart.type !== "doorFrame" &&
        doorPart.type !== "doorLegs" &&
        doorPart.type !== "blocker" &&
        doorPart.type !== "portal"
      ) {
        continue;
      }
      expect(
        hasCollisionItemWithIndex(
          doorPart,
          room[roomSpatialIndexKey],
          (other) =>
            other.type !== "floor" &&
            other.type !== "stopAutowalk" &&
            other.jsonItemId !== doorPart.jsonItemId,
        ),
      ).toBe(false);
    }
  },
);
