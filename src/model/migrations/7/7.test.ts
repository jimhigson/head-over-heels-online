import { expect, test } from "vitest";

import { migrateRoomControlsFacingInPlace, type RoomInFormat6 } from "./7";

test.for([{ type: "switch" }, { type: "button" }, { type: "timer" }])(
  "a $type turns its targets by direction, not facing",
  ({ type }) => {
    const room = {
      id: "room",
      items: {
        controller: {
          type,
          position: { x: 0, y: 0, z: 0 },
          config: {
            controls: [
              { expectType: "computerBot", itemIds: ["bot"], facing: "left" },
              {
                expectType: "turtle",
                itemIds: ["turtle"],
                trueState: { facing: { x: 1, y: 0, z: 0 }, disabled: true },
                falseState: { facing: { x: 0, y: 1, z: 0 } },
              },
              {
                expectType: "conveyor",
                itemIds: ["conveyor"],
                trueState: { direction: { x: 1, y: 0, z: 0 } },
              },
            ],
          },
        },
      },
    } as unknown as RoomInFormat6;

    migrateRoomControlsFacingInPlace(room);
    // idempotent:
    migrateRoomControlsFacingInPlace(room);

    expect(room.items.controller!.config).toEqual({
      controls: [
        { expectType: "computerBot", itemIds: ["bot"], direction: "left" },
        {
          expectType: "turtle",
          itemIds: ["turtle"],
          trueState: { direction: { x: 1, y: 0, z: 0 }, disabled: true },
          falseState: { direction: { x: 0, y: 1, z: 0 } },
        },
        {
          expectType: "conveyor",
          itemIds: ["conveyor"],
          trueState: { direction: { x: 1, y: 0, z: 0 } },
        },
      ],
    });
  },
);
