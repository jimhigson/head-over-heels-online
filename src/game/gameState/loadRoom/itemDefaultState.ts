import type { BaseItemState } from "../../../model/itemInPlay/ItemState";
import type { FreeItemState } from "../../../model/itemInPlay/ItemStateMap";
import type { StoodOnBy } from "../../../model/itemInPlay/StoodOnBy";
import type { Progression } from "../../../model/RoomState";
import { emptyObject } from "../../../utils/empty";
import { neverTime } from "../../../utils/neverTime";
import { originXy, originXyz } from "../../../utils/vectors/vectors";

export const defaultBaseState = <RoomItemId extends string>() =>
  ({
    movedOrResizedOnProgression: 0 as Progression,
    expires: null,
    stoodOnBy: {} as StoodOnBy<RoomItemId>,
    disappearing: null,
    switchedAtRoomTime: neverTime,
    stoodOnUntilRoomTime: neverTime,
    actedOnAt: {
      roomTime: neverTime,
      by: emptyObject as Record<RoomItemId, true>,
      actedInXY: false,
      actedInZ: false,
    },
  }) satisfies Partial<BaseItemState>;

export const defaultFreeItemStateVels = () => ({
  gravity: originXyz,
  movingFloor: originXyz,
});

export const defaultFreeItemState = <RoomItemId extends string>() =>
  ({
    vels: defaultFreeItemStateVels(),
    latentMovement: [],
    liftVel: { z: 0, atRoomTime: neverTime },
    collidedWith: {
      roomTime: neverTime,
      by: emptyObject as Record<RoomItemId, true>,
    },
    joystickVotes: { atRoomTime: neverTime, total: originXy },
    standingOnItemId: null,
    standingOnUntilRoomTime: neverTime,
    previousStandingOnItemId: null,
  }) as const satisfies Partial<FreeItemState<RoomItemId>>;
