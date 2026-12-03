import { playablesInRoom } from "../../../model/roomItemsInPlayIterators";
import type { RoomState } from "../../../model/RoomState";
import {
  squareDistanceXyBetweenBoxCentres,
  type XyzBox,
} from "../../../utils/vectors/vectors";
import { playerDiedRecently } from "../../gameState/gameStateSelectors/playerDiedRecently";

export const findClosestPlayable = <
  RoomId extends string,
  RoomItemId extends string,
>(
  box: Readonly<XyzBox>,
  room: RoomState<RoomId, RoomItemId>,
) => {
  // find closest player in the room, by square distance between centres:
  const { head, heels, headOverHeels } = playablesInRoom(room.items);

  if (headOverHeels !== undefined) {
    return playerDiedRecently(headOverHeels) ? undefined : headOverHeels;
  }

  const headDistance =
    head === undefined ? undefined
    : playerDiedRecently(head) ? undefined
    : head.state.action === "death" ? undefined
    : squareDistanceXyBetweenBoxCentres(head.state.box, box);

  const heelsDistance =
    heels === undefined ? undefined
    : playerDiedRecently(heels) ? undefined
    : heels.state.action === "death" ? undefined
    : squareDistanceXyBetweenBoxCentres(heels.state.box, box);

  return (
    headDistance === undefined ? heels
    : heelsDistance === undefined ? head
    : headDistance < heelsDistance ? head
    : heels
  );
};
