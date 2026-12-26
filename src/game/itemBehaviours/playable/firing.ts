import {
  itemBehaviourKey,
  type ItemInPlay,
  type ItemInPlayConfig,
} from "../../../model/itemInPlay/ItemInPlay";
import type { PlayableItem } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import {
  addPokeableNumbers,
  pokeableToNumber,
} from "../../../model/itemInPlay/ItemStateMap";
import type { CharacterName } from "../../../model/modelTypes";
import type { RoomState } from "../../../model/RoomState";
import {
  addXyz,
  boxWithSize,
  originXyz,
  scaleXyz,
  unitVector,
  unitXyz,
} from "../../../utils/vectors/vectors";
import { smallItemAabb } from "../../collision/boundingBoxes";
import type { GameState } from "../../gameState/GameState";
import { selectHeadAbilities } from "../../gameState/gameStateSelectors/selectPlayableItem";
import { defaultBaseState } from "../../gameState/loadRoom/itemDefaultState";
import { addItemToRoom } from "../../gameState/mutators/addItemToRoom";
import {
  blockSizePx,
  doughnutsAutofireRate,
  moveSpeedPixPerMs,
} from "../../physics/mechanicsConstants";
import { getBehaviourForItemTypeAndConfig } from "../attachBehaviourToItem";

/**
 * how far ahead of head the doughnuts start.
 */
const aheadStart = blockSizePx.x * 0.75;

export const firing = <RoomId extends string, RoomItemId extends string>(
  firer: PlayableItem<CharacterName, RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
  gameState: GameState<RoomId>,
  _deltaMS: number,
): undefined => {
  const { inputStateTracker } = gameState;

  const fireActionPress = inputStateTracker.currentActionPress("fire");

  const headAbilities = selectHeadAbilities(firer);
  if (headAbilities === undefined) {
    // not a firer:
    if (fireActionPress === "tap") {
      firer.state.abilityFailedToUseAtGameTime = gameState.gameTime;
    }
    return;
  }

  const { doughnuts, hasHooter } = headAbilities;
  const {
    state: { box, direction },
  } = firer;

  const directionUnitVector = unitVector(direction);

  if (fireActionPress !== "released") {
    const successful = hasHooter && pokeableToNumber(doughnuts) > 0;

    if (!successful) {
      if (fireActionPress === "tap") {
        firer.state.abilityFailedToUseAtGameTime = gameState.gameTime;
      }
      return;
    }

    const config: ItemInPlayConfig<"firedDoughnut"> = {
      direction: directionUnitVector,
      times: unitXyz,
    };
    const firedDoughnut: ItemInPlay<"firedDoughnut", RoomId, RoomItemId> = {
      type: "firedDoughnut",
      // fired doughnuts share one synced animation, so the hash (only used to
      // de-synchronise animations) is irrelevant:
      hash: 0,
      config,
      [itemBehaviourKey]: getBehaviourForItemTypeAndConfig(
        "firedDoughnut",
        config,
      ),
      id: `firedDoughnut/${firer.id}/${room.roomTime}` as RoomItemId,
      state: {
        ...defaultBaseState(),
        box: boxWithSize(
          addXyz(
            box,
            scaleXyz(directionUnitVector, aheadStart),
            firer.type === "headOverHeels" ? { z: blockSizePx.z } : originXyz,
          ),
          smallItemAabb,
        ),
        vels: {
          fired: scaleXyz(directionUnitVector, moveSpeedPixPerMs.firedDoughnut),
        },
      },
    };

    addItemToRoom({
      room,
      item: firedDoughnut,
    });

    headAbilities.doughnuts = addPokeableNumbers(headAbilities.doughnuts, -1);
    inputStateTracker.inputWasHandled("fire", doughnutsAutofireRate);
  }
};
