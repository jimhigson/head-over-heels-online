import { boxFacesJustTouchingAxis } from "../game/collision/boxFacesJustTouchingAxis";
import { selectCurrentRoomState } from "../game/gameState/gameStateSelectors/selectCurrentRoomState";
import type { ItemInPlayType } from "../model/itemInPlay/ItemInPlay";
import { isFreeItem } from "../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { CharacterName } from "../model/modelTypes";
import { roomItemsIterable } from "../model/roomItemsInPlayIterators";
import { keys } from "../utils/entries";
import type { UntilFunction } from "./playGameThrough";

/**
 * for playGameThrough's `until`: whether the given free item, in the current
 * room, has recorded a collision with the other item
 * call like until(hasCollided("heels", "someBlock"))
 */
export const hasCollided =
  (
    /** the free item that collides */
    colliderId: string,
    /** the item collided with */
    collidedWithId: string,
  ): UntilFunction =>
  (gameState) => {
    const collider = selectCurrentRoomState(gameState)?.items[colliderId];
    if (collider === undefined || !isFreeItem(collider)) {
      throw new Error(
        `"${colliderId}" is not a free item in the current room, so can't collide`,
      );
    }
    return collider.state.collidedWith.by[collidedWithId] === true;
  };

/**
 * for playGameThrough's `until`: whether the given free item, in the current
 * room, has recorded a collision with any item of the given type - for items
 * whose ids aren't known, eg generated perimeter walls
 * call like until(hasCollidedWithItemOfType("someBlock", "wall"))
 */
export const hasCollidedWithItemOfType =
  (
    /**
     * the free item that collides
     */
    colliderId: string,
    /**
     * the type of item collided with
     */
    collidedWithType: ItemInPlayType,
  ): UntilFunction =>
  (gameState) => {
    const room = selectCurrentRoomState(gameState);
    const collider = room?.items[colliderId];
    if (room === undefined || collider === undefined || !isFreeItem(collider)) {
      throw new Error(
        `"${colliderId}" is not a free item in the current room, so can't collide`,
      );
    }
    return keys(collider.state.collidedWith.by).some(
      (collidedWithId) => room.items[collidedWithId]?.type === collidedWithType,
    );
  };

/**
 * for playGameThrough's `until`: whether every one of the given conditions has
 * held at some point - each is checked every time, and remembered once it has
 * held, so they need not all hold at once. Make a new one per play-through
 * call like until(allHaveHeld(hasCollided("a", "b"), hasCollided("c", "d")))
 */
export const allHaveHeld = (
  ...untilFunctions: Array<UntilFunction>
): UntilFunction => {
  const yetToHold = new Set(untilFunctions);
  return (gameState) => {
    for (const untilFunction of yetToHold) {
      if (untilFunction(gameState)) {
        yetToHold.delete(untilFunction);
      }
    }
    return yetToHold.size === 0;
  };
};

/**
 * for playGameThrough's `until`: true iff any of the given conditions holds,
 * like:
 *
 * ```ts
 *   until(anyHolds(not(itemIsInRoom("pickup")), areTouching("head", "pickup")))
 * ```
 */
export const anyHolds =
  (...untilFunctions: Array<UntilFunction>): UntilFunction =>
  (gameState) =>
    untilFunctions.some((untilFunction) => untilFunction(gameState));

/**
 * for playGameThrough's `until`: whether the given free item, in the current
 * room, is being acted on by the other item this tick (eg a charles controlled
 * by a joystick, a block being pushed)
 * call like until(isActedOnBy("someBlock", "heels"))
 */
export const isActedOnBy =
  (
    /** the free item acted on */
    actedOnId: string,
    /** the item acting on it */
    actorId: string,
  ): UntilFunction =>
  (gameState) => {
    const room = selectCurrentRoomState(gameState);
    const actedOn = room?.items[actedOnId];
    if (room === undefined || actedOn === undefined || !isFreeItem(actedOn)) {
      throw new Error(
        `"${actedOnId}" is not a free item in the current room, so can't be acted on`,
      );
    }
    const { actedOnAt } = actedOn.state;
    return (
      actedOnAt.roomTime === room.roomTime && actedOnAt.by[actorId] === true
    );
  };

/**
 * for playGameThrough's `until`: whether the given free item, in the current
 * room, is standing on the other item
 * call like until(isStandingOn("heels", "someBlock"))
 */
export const isStandingOn =
  (
    /** the free item standing */
    standerId: string,
    /** the item stood on */
    standingOnId: string,
  ): UntilFunction =>
  (gameState) => {
    const stander = selectCurrentRoomState(gameState)?.items[standerId];
    if (stander === undefined || !isFreeItem(stander)) {
      throw new Error(
        `"${standerId}" is not a free item in the current room, so can't stand`,
      );
    }
    return stander.state.standingOnItemId === standingOnId;
  };

/**
 * for playGameThrough's `until`: whether two items in the current room are
 * touching, face to face
 * call like until(areTouching("lift", "someBlock"))
 */
export const areTouching =
  (
    /** one of the items */
    itemIdA: string,
    /** the other item */
    itemIdB: string,
  ): UntilFunction =>
  (gameState) => {
    const items = selectCurrentRoomState(gameState)?.items;
    const itemA = items?.[itemIdA];
    const itemB = items?.[itemIdB];
    if (itemA === undefined || itemB === undefined) {
      throw new Error(
        `"${itemIdA}" and "${itemIdB}" are not both in the current room, so can't touch`,
      );
    }
    return (
      boxFacesJustTouchingAxis(itemA.state.box, itemB.state.box) !== undefined
    );
  };

/**
 * for playGameThrough's `until`: whether the given switch, in the current
 * room, is on
 * call like until(isSwitchedOn("someSwitch"))
 */
export const isSwitchedOn =
  (
    /** the switch */
    switchId: string,
  ): UntilFunction =>
  (gameState) => {
    const switchItem = selectCurrentRoomState(gameState)?.items[switchId];
    if (switchItem?.type !== "switch") {
      throw new Error(`"${switchId}" is not a switch in the current room`);
    }
    return switchItem.state.isOn;
  };

/**
 * for playGameThrough's `until`: whether an item with the given id is in the
 * current room
 * call like until(not(itemIsInRoom("somePickup")))
 */
export const itemIsInRoom =
  (
    /** the item's id */
    itemId: string,
  ): UntilFunction =>
  (gameState) =>
    selectCurrentRoomState(gameState)?.items[itemId] !== undefined;

export const itemIsOutOfBounds =
  (
    /** the item */
    itemId: string,
  ): UntilFunction =>
  (gameState) => {
    const maybeItem = selectCurrentRoomState(gameState)?.items[itemId];
    return maybeItem === undefined || maybeItem.state.box.z < 0;
  };

/**
 * for playGameThrough's `until`: whether the current character is in the given room
 * call like until(currentRoomIs("someRoomId"))
 */
export const currentRoomIs =
  (roomId: string): UntilFunction =>
  (gameState) =>
    selectCurrentRoomState(gameState)?.id === roomId;

/**
 * for playGameThrough's `until`: whether the given condition does not hold
 * call like until(not(currentRoomIs("someRoomId")))
 */
export const not =
  (untilFunction: UntilFunction): UntilFunction =>
  (gameState) =>
    !untilFunction(gameState);

/**
 * for playGameThrough's `until`: whether any item of the given type is in the
 * current room
 * call like until(not(hasItemOfTypeInRoom("firedDoughnut")))
 */
export const hasItemOfTypeInRoom =
  (
    /** the type of item */
    itemType: ItemInPlayType,
  ): UntilFunction =>
  (gameState) => {
    const room = selectCurrentRoomState(gameState);
    return (
      room !== undefined &&
      roomItemsIterable(room.items).some((item) => item.type === itemType)
    );
  };

/**
 * for playGameThrough's `until`: whether the given character is in the given
 * room
 * call like until(isInRoom("head", "someRoomId"))
 */
export const isInRoom =
  (
    /** the character */
    characterName: CharacterName,
    /** the room's id */
    roomId: string,
  ): UntilFunction =>
  (gameState) =>
    gameState.characterRooms[characterName]?.id === roomId;
