import { keys } from "../../utils/entries";
import { itemConfigEnumerableValuesTable } from "../json/itemConfigEnumerableValuesTable";
import { characterNames } from "../modelTypes";

/**
 * types of items in-game (as opposed to in the json) - there are a few extra types.
 *
 * This loads every value the json config of every type can have. For only the
 * type of an item's `type`, use `ItemInPlayType`
 */
export const itemInPlayTypes = [
  ...characterNames,
  ...keys(itemConfigEnumerableValuesTable).filter(
    // doors and players both have more precise types while in-play
    (jsonItemType) => jsonItemType !== "door" && jsonItemType !== "player",
  ),
  // in-play, doors resolve to these four types instead of the single json "door" type:
  "doorFrame",
  "doorLegs",
  "portal",
  "stopAutowalk",
  /** a non-rendering, invisible, general-purpose, collideable blocker */
  "blocker",
  /**
   * a beam of light emitted from a lamp - exists only in-play, never in the
   * json. Beams are (re)cast by their lamp every tick: emitted from the lamp,
   * reflected by mirrors, and stopped by solid items
   */
  "lightBeam",
  /** jumping or running fast, with a power-up, crown shine effect */
  "particle",
  /** a sound that plays from a point in a room */
  "soundEffect",
  /**
   * item drawn only for the editor, to mark up a position or similar in the room
   */
  "editorGhost",
  /**
   * an item that if touched, the toucher is deleted out of the universe - eg, it has been detected
   * now as out of bounds. Maybe because of falling below a room with no floor - if the player touches
   * this it is probably a bug. If anything else does, it is unreachable already so it can be removed
   */
  "outOfBounds",
] as const;
