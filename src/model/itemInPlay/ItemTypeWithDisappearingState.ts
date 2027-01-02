import type { ItemInPlayType } from "./ItemInPlay";
import type { ItemState } from "./ItemState";

/**
 * the item types whose state holds a `disappearing`
 */
export type ItemTypeWithDisappearingState = {
  [T in ItemInPlayType]: "disappearing" extends (
    keyof ItemState<T, string, string>
  ) ?
    T
  : never;
}[ItemInPlayType];
