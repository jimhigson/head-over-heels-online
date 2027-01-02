import type { JsonItemUnion } from "../../model/json/JsonItem";
import { otherOfPair } from "../../model/json/otherOfPair";
import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import { switchModifiesTable } from "../../model/json/switchModifiesTable";
import {
  type DirectionXy4,
  oppositeDirection,
} from "../../utils/vectors/vectors";
import type { EditorRoomId, EditorRoomItemId } from "../editorTypes";
import type { TargetsToolTargetJsonItem } from "./isTargetsToolTargetJsonItem";

type SwitchModifiesTable = typeof switchModifiesTable;

/**
 * the name of a shorthand a `controls` entry can give, for any item type
 */
export type ShorthandName = {
  [T in SwitchChangeableItemType]: keyof SwitchModifiesTable[T]["shorthands"] &
    string;
}[SwitchChangeableItemType];

/**
 * the value a shorthand gives the field it sets as its controller turns on or
 * off, as a setting's state gives it in json - or undefined where the
 * shorthand gives no one value for the setting, since what it gives depends on
 * the target's state at the time
 */
export const shorthandSettingValue = (
  /**
   * an item of a type the shorthand is for
   */
  targetJsonItem: TargetsToolTargetJsonItem,
  shorthandName: ShorthandName,
  /**
   * one the shorthand lists
   */
  shorthandValue: unknown,
  controllerIsOn: boolean,
): unknown => {
  switch (shorthandName) {
    case "disabled":
    case "disappearing":
      return controllerIsOn === shorthandValue;
    case "direction":
      // direction lists orthogonal directions:
      return controllerIsOn ? shorthandValue : (
          oppositeDirection(shorthandValue as DirectionXy4)
        );
    case "sense": {
      const { values: senses } = switchModifiesTable.turtle.shorthands.sense;
      return controllerIsOn ? shorthandValue
          // sense lists the ways round:
        : otherOfPair(senses, shorthandValue as (typeof senses)[number]);
    }
    case "rotates":
      return shorthandValue;
    case "reverses": {
      // only conveyors reverse:
      const {
        config: { direction },
      } = targetJsonItem as JsonItemUnion<
        EditorRoomId,
        EditorRoomItemId,
        "conveyor"
      >;
      return controllerIsOn === shorthandValue ?
          oppositeDirection(direction)
        : direction;
    }
    // turns from whichever way the target faces:
    case "opposite":
    // leaves disabled switches as they are:
    case "gang":
    // turns the target to whichever setting it isn't at:
    case "flip":
      return undefined;
    default:
      shorthandName satisfies never;
      throw new Error(`unknown shorthand ${shorthandName as string}`);
  }
};
