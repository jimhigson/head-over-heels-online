import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type AllRoomSubRoom,
  isWholeRoomSubRooms,
  type SubRoom,
} from "../../../RoomJson";

export type VerticalDirection = "above" | "below";

export const oppositeVerticalDirection = (
  direction: VerticalDirection,
): VerticalDirection => (direction === "above" ? "below" : "above");

export type SubRoomCellRef<RoomId extends string> = {
  roomId: RoomId;
  /** the sub-room cell id ("*" for an undivided room) */
  cellId: string;
  cell: AllRoomSubRoom<RoomId> | SubRoom<RoomId>;
};

/** every sub-room cell of every room (the single "*" cell for undivided rooms) */
export function* subRoomCells<RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): Generator<SubRoomCellRef<RoomId>> {
  for (const [roomId, room] of entries(campaign.rooms)) {
    const subRooms = room.meta?.subRooms;
    if (subRooms === undefined) {
      continue;
    }
    const cells =
      isWholeRoomSubRooms(subRooms) ?
        ([["*", subRooms["*"]]] as const)
      : entries(subRooms);
    for (const [cellId, cell] of cells) {
      yield { roomId, cellId, cell };
    }
  }
}

export type VerticalLinkRef<RoomId extends string> = {
  roomId: RoomId;
  cellId: string;
  direction: VerticalDirection;
  link: { room: RoomId; subRoom?: string };
};

/** every above/below link held by any room's sub-rooms */
export function* verticalLinks<RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): Generator<VerticalLinkRef<RoomId>> {
  for (const { roomId, cellId, cell } of subRoomCells(campaign)) {
    for (const direction of ["above", "below"] as const) {
      const link = cell[direction];
      if (link !== undefined) {
        yield { roomId, cellId, direction, link };
      }
    }
  }
}
