import type { Simplify } from "type-fest";

import type {
  BaseItemState,
  ItemState,
} from "../../model/itemInPlay/ItemState";
import type {
  DisabledItemState,
  FreeItemState,
} from "../../model/itemInPlay/ItemStateMap";
import type { JsonItemUnion } from "../../model/json/JsonItem";
import { unitVectors } from "../../utils/vectors/unitVectors";
import type { Aabb } from "../../utils/vectors/vectors";
import { collisionOrderMovementControl } from "../physics/mechanicsConstants";
import { shadowSmallRound } from "../render/shadows/shadowCastTextures";
import { DisabledStateMixin } from "./DisabledStateMixin";
import { FreeItemBehaviour } from "./freeItem/FreeItemBehaviour";

/**
 * the bots moved about by joysticks
 */
export class CharlesBehaviour extends DisabledStateMixin(FreeItemBehaviour) {
  constructor() {
    super({
      shadowCastTexture: shadowSmallRound,
      mass: 3,
      collisionOrder: collisionOrderMovementControl,
    });
  }

  override initialState<RoomId extends string, RoomItemId extends string>(
    jsonItem: JsonItemUnion<RoomId, RoomItemId, "charles">,
    aabb: Aabb,
  ): ItemState<"charles", RoomId, RoomItemId> {
    // typescript can't infer the correct type of the mixed-in super.initialState
    type SuperInitialState = Simplify<
      BaseItemState<RoomItemId> & FreeItemState<RoomItemId> & DisabledItemState
    >;

    return {
      ...(super.initialState(jsonItem, aabb) as SuperInitialState),
      direction: unitVectors.towards,
    };
  }
}
