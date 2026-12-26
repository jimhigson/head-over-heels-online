import type { ItemInPlay } from "../../model/itemInPlay/ItemInPlay";
import type { ItemState } from "../../model/itemInPlay/ItemState";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import type { RoomState } from "../../model/RoomState";
import { epsilon } from "../../utils/epsilon";
import { pick } from "../../utils/pick";
import {
  type Aabb,
  addXy,
  lengthXy,
  scaleXyz,
  unitVectorInPlace,
  type Xy,
} from "../../utils/vectors/vectors";
import { assignLatentMovement } from "../gameState/mutators/assignLatentMovement";
import type { ItemTouchEvent } from "../physics/handleTouch/ItemTouchEvent";
import {
  collisionOrderMovementControl,
  moveSpeedPixPerMs,
} from "../physics/mechanicsConstants";
import { mtv } from "../physics/mtv";
import { recordActedOnBy } from "../physics/recordActedOnBy";
import { DisabledStateMixin } from "./DisabledStateMixin";
import type { JoystickControllableItem } from "./isJoystickControllable";
import { ItemBehaviour } from "./ItemBehaviour";

/**
 * how long after a joystick is pushed what it controls moves
 */
const joystickLatencyMs = 1;

/**
 * move one of the items that a joystick controls
 */
const joystickMovesAControlledItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  joystickItem: ItemInPlay<"joystick", RoomId, RoomItemId>,
  controlledItem: JoystickControllableItem<RoomId, RoomItemId>,
  unitM: Xy,
  room: RoomState<RoomId, RoomItemId>,
  deltaMS: number,
): void => {
  const { roomTime } = room;
  const { joystickVotes } = controlledItem.state;
  const firstVoteThisTick = joystickVotes.atRoomTime !== roomTime;
  if (firstVoteThisTick) {
    joystickVotes.total = { x: unitM.x, y: unitM.y };
    joystickVotes.atRoomTime = roomTime;
  } else if (
    // the first push this tick decides the axis - charles only moves in 4
    // directions - so only pushes along it count. Once they cancel out, none do:
    lengthXy(joystickVotes.total) < epsilon ||
    Math.abs(
      joystickVotes.total.x * unitM.y - joystickVotes.total.y * unitM.x,
    ) >= epsilon
  ) {
    return;
  } else {
    joystickVotes.total = addXy(joystickVotes.total, unitM);
  }

  const totalLength = lengthXy(joystickVotes.total);
  const votesCancelOut = totalLength < epsilon;
  // the way the votes point, at the item's own speed:
  const posDelta =
    votesCancelOut ?
      { x: 0, y: 0, z: 0 }
    : scaleXyz(
        { ...joystickVotes.total, z: 0 },
        (moveSpeedPixPerMs.charles * deltaMS) / totalLength,
      );
  if (!votesCancelOut) {
    // the push direction, not the move: a tiny frame makes a near-zero move
    controlledItem.state.direction = {
      x: joystickVotes.total.x / totalLength,
      y: joystickVotes.total.y / totalLength,
      z: 0,
    };
  }

  recordActedOnBy(
    joystickItem.id,
    controlledItem,
    room,
    // joysticks always act in xy plane
    true,
    // never act on z-axis
    false,
  );

  if (firstVoteThisTick) {
    assignLatentMovement(
      controlledItem,
      room,
      posDelta,
      deltaMS,
      // pushing with slight latency means silly old face can latch onto his own joystick
      // - eg if two charles are controlled, one can keep pushing it to move the other.
      // - each frame sets up the next until the chain is broken
      joystickLatencyMs,
    );
  } else {
    // a later vote this tick changes the movement the first one queued:
    const maybeQueuedMovement = controlledItem.state.latentMovement.findLast(
      (frame) => frame.startAtRoomTime === roomTime + joystickLatencyMs,
    );
    if (import.meta.env.DEV && maybeQueuedMovement === undefined) {
      throw new Error(
        "a joystick vote found no movement queued by this tick's first vote",
      );
    }
    maybeQueuedMovement!.velocity = scaleXyz(posDelta, 1 / deltaMS);
  }
};

export class JoystickBehaviour extends DisabledStateMixin(ItemBehaviour) {
  constructor() {
    super({
      snagsHelpfulMovement: true,
    });
  }

  override readonly collisionOrder = collisionOrderMovementControl;

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "joystick">,
    aabb: Aabb,
  ): ItemState<"joystick", RoomId, RoomItemId> {
    return {
      ...super.initialState(jsonItem, aabb),
      // config copied into state, so switches can change it at run-time:
      ...structuredClone(pick(jsonItem.config, "controls")),
      lastPushDirection: undefined,
    };
  }

  override onTouch<RoomId extends string, RoomItemId extends string>(
    joystickItem: ItemInPlay<"joystick", RoomId, RoomItemId>,
    e: ItemTouchEvent<RoomId, RoomItemId>,
    isMover: boolean,
  ): void {
    if (isMover) {
      super.onTouch(joystickItem, e, isMover);
      return;
    }
    const { movingItem, room, deltaMS } = e;
    const {
      state: {
        box: joystickBox,
        // use controls from state so it can be changed in-game:
        controls,
        disabled,
      },
    } = joystickItem;

    // disabled joysticks can't be pushed, so control nothing:
    if (disabled) {
      joystickItem.state.lastPushDirection = undefined;
      return;
    }

    // calculate the vector of the joystick moving out of the moving item,
    // which is the direction the joystick is being pushed in
    const m = mtv(joystickBox, movingItem.state.box);

    if (m.x === 0 && m.y === 0) {
      joystickItem.state.lastPushDirection = undefined;
      return;
    }

    const unitM = unitVectorInPlace(m);

    joystickItem.state.lastPushDirection = unitM;

    // if controls is omitted, this joystick controls every charles in the
    // room — which is how joysticks always behaved in the original game
    if (controls === undefined) {
      for (const itemId in room.items) {
        const roomItem = room.items[itemId];
        if (roomItem.type === "charles") {
          joystickMovesAControlledItem(
            joystickItem,
            roomItem,
            unitM,
            room,
            deltaMS,
          );
        }
      }
    } else {
      for (let i = 0; i < controls.length; i++) {
        const controlledItem = room.items[controls[i]] as
          JoystickControllableItem<RoomId, RoomItemId> | undefined;

        // item could have been removed from the room:
        if (controlledItem !== undefined) {
          joystickMovesAControlledItem(
            joystickItem,
            controlledItem,
            unitM,
            room,
            deltaMS,
          );
        }
      }
    }
  }
}
