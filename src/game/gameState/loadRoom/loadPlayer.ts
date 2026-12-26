import type { SharedUnionFields } from "type-fest";

import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import type { PlayableItem } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type {
  HeadOverHeelsState,
  HeadState,
  HeelsState,
} from "../../../model/itemInPlay/ItemStateMap";
import type { JsonItem } from "../../../model/json/JsonItem";
import type {
  CharacterName,
  IndividualCharacterName,
} from "../../../model/modelTypes";
import { unitTimesConfig } from "../../../model/times";
import type { PokesEnabled } from "../../../store/slices/userSettings/userSettingsSlice";
import { emptyObject } from "../../../utils/empty";
import { neverTime } from "../../../utils/neverTime";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { boxWithSize, originXyz } from "../../../utils/vectors/vectors";
import { headOrHeelsAabb } from "../../collision/boundingBoxes";
import { getBehaviourForItemTypeAndConfig } from "../../itemBehaviours/attachBehaviourToItem";
import { originalGameStartingLives } from "../../physics/mechanicsConstants";
import { defaultBaseState, defaultFreeItemState } from "./itemDefaultState";
import { positionCentredInBlock } from "./positionCentredInBlock";

export const defaultPlayableRootAttributes = {
  config: unitTimesConfig,
} satisfies Partial<PlayableItem<CharacterName, string>>;

export const defaultCommonPlayableState = () => {
  type CommonToAllPlayablesState = SharedUnionFields<
    HeadOverHeelsState<string> | HeadState<string> | HeelsState<string>
  >;

  return {
    action: "idle",
    jumped: false,
    teleporting: null,
    autoWalk: false,
    direction: unitVectors["towards"],
    visualFacingVector: unitVectors["towards"],
    walkStartFacing: unitVectors["towards"],
    walkDistance: 0,
    vels: {
      walking: originXyz,
      gravity: originXyz,
      movingFloor: originXyz,
    },
    jumpStartZ: 0,
  } as const satisfies Partial<CommonToAllPlayablesState>;
};

/** what individual playables always start with, in addition to what's in defaultCommonPlayableState */
function defaultCommonIndividualPlayableState(pokesEnabled: PokesEnabled) {
  type CommonToBothIndividualPlayablesState = SharedUnionFields<
    HeadState<string> | HeelsState<string>
  >;
  return {
    lives:
      pokesEnabled!.infiniteLives ?
        ("infinite" as const)
      : originalGameStartingLives,
    lastDiedAt: neverTime,
    switchedToAt: neverTime,
    gameTime: 0,
  } as const satisfies Partial<CommonToBothIndividualPlayablesState>;
}

export const loadPlayer = <RoomId extends string, RoomItemId extends string>(
  jsonItem: JsonItem<"player", RoomId, RoomItemId>,
  jsonItemId: RoomItemId | undefined,
  pokesEnabled: PokesEnabled = emptyObject,
): PlayableItem<IndividualCharacterName, RoomId, RoomItemId> => {
  const { infiniteDoughnuts } = pokesEnabled;

  if (jsonItem.config.which === "head") {
    return {
      // the id will almost always be 'head' - it can only be different if it is
      // a preview in the level editor
      id: jsonItemId as RoomItemId,
      jsonItemId,
      type: "head",
      // playables never use the hash (only used to de-synchronise animations):
      hash: 0,
      ...defaultPlayableRootAttributes,
      [itemBehaviourKey]: getBehaviourForItemTypeAndConfig(
        "head",
        defaultPlayableRootAttributes.config,
      ),
      state: {
        ...defaultBaseState<RoomItemId>(),
        ...defaultFreeItemState(),
        ...defaultCommonPlayableState(),
        ...defaultCommonIndividualPlayableState(pokesEnabled),
        hasHooter: false,
        gameWalkDistance: 0,
        fastStepsStartedAtDistance: neverTime,
        shieldCollectedAt: neverTime,
        doughnuts: infiniteDoughnuts ? "infinite" : 0,
        box: boxWithSize(positionCentredInBlock(jsonItem), headOrHeelsAabb),
        stoodOnUntilRoomTime: neverTime,
      },
    };
  }
  return {
    // the id will almost always be 'heels' - it can only be different if it is
    // a preview in the level editor
    id: jsonItemId as RoomItemId,
    jsonItemId,
    type: "heels",
    hash: 0,
    ...defaultPlayableRootAttributes,
    [itemBehaviourKey]: getBehaviourForItemTypeAndConfig(
      "heels",
      defaultPlayableRootAttributes.config,
    ),
    state: {
      ...defaultBaseState<RoomItemId>(),
      ...defaultFreeItemState(),
      ...defaultCommonPlayableState(),
      ...defaultCommonIndividualPlayableState(pokesEnabled),
      carrying: null,
      wouldPickUpNextItemId: null,
      hasBag: false,
      bigJumps: 0,
      isBigJump: false,
      shieldCollectedAt: neverTime,
      box: boxWithSize(positionCentredInBlock(jsonItem), headOrHeelsAabb),
      stoodOnUntilRoomTime: neverTime,
    },
  };
};
