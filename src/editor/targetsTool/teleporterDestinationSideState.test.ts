import { produce } from "immer";
import { expect, test } from "vitest";

import type { TeleporterDestination } from "../editorDialogs/chooseTeleporterDestination";
import type { EditorRoomId, EditorRoomItemId } from "../editorTypes";
import {
  editorStateWithOneRoomWithNoItems,
  testRoomId,
} from "../slice/reducers/__test__/storeStates";
import { teleporterDestinationSideState } from "./teleporterDestinationSideState";

const fromRoomId = "fromRoom" as EditorRoomId;
const teleporterId = "teleporter" as EditorRoomItemId;
const landingId = "landing" as EditorRoomItemId;

const { campaignInProgress: campaign } = produce(
  editorStateWithOneRoomWithNoItems,
  ({ campaignInProgress: { rooms } }) => {
    rooms[testRoomId].items[landingId] = {
      type: "teleporter",
      position: { x: 0, y: 0, z: 0 },
      config: {},
    };
  },
);

test("names a room's default landing", () => {
  expect(
    teleporterDestinationSideState(
      { toRoom: testRoomId, toItemId: undefined },
      campaign,
      fromRoomId,
      teleporterId,
    ),
  ).toEqual<TeleporterDestination>({ toRoom: testRoomId, toItemId: landingId });
});

test("keeps a landing item that was picked", () => {
  const pickedId = "picked" as EditorRoomItemId;
  expect(
    teleporterDestinationSideState(
      { toRoom: testRoomId, toItemId: pickedId },
      campaign,
      fromRoomId,
      teleporterId,
    ),
  ).toEqual<TeleporterDestination>({ toRoom: testRoomId, toItemId: pickedId });
});
