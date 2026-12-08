import type { EditorJsonItemUnion } from "./editorTypes";

type SubtypePairs<
  ItemType extends EditorJsonItemUnion["type"],
  ConfigKey extends string,
> = {
  [T in ItemType]: {
    itemType: T;
    subtype: Extract<
      Extract<EditorJsonItemUnion, { type: T }>["config"],
      Record<ConfigKey, unknown>
    >[ConfigKey];
  };
}[ItemType];

type ItemTypeAndMaybeSubtype =
  | { itemType: EditorJsonItemUnion["type"]; subtype: undefined }
  | SubtypePairs<"barrier", "axis">
  | SubtypePairs<
      "block" | "deadlyBlock" | "portableBlock" | "slidingBlock",
      "style"
    >
  | SubtypePairs<"conveyor", "direction">
  | SubtypePairs<"monster" | "player", "which">
  | SubtypePairs<"pickup", "gives">;

/**
 * an item's type, with the config value that sets it apart from others of its
 * type, eg a block's style or a monster's which; undefined for types without
 * one
 */
export const itemTypeAndMaybeSubtype = (
  item: EditorJsonItemUnion,
): ItemTypeAndMaybeSubtype => {
  switch (item.type) {
    case "block":
    case "deadlyBlock":
    case "portableBlock":
    case "slidingBlock":
      return {
        itemType: item.type,
        subtype: item.config.style,
      } as ItemTypeAndMaybeSubtype;
    case "monster":
    case "player":
      return {
        itemType: item.type,
        subtype: item.config.which,
      } as ItemTypeAndMaybeSubtype;
    case "pickup":
      return { itemType: item.type, subtype: item.config.gives };
    case "conveyor":
      return { itemType: item.type, subtype: item.config.direction };
    case "barrier":
      return { itemType: item.type, subtype: item.config.axis };
    default:
      return { itemType: item.type, subtype: undefined };
  }
};

/**
 * an item type that has subtypes, with one of its own subtypes
 */
export type ItemTypeAndSubtype = Exclude<
  ItemTypeAndMaybeSubtype,
  { subtype: undefined }
>;

export type ItemTypeWithSubtypes = ItemTypeAndSubtype["itemType"];

export type SubtypeOfItemType<T extends ItemTypeWithSubtypes> = Extract<
  ItemTypeAndSubtype,
  { itemType: T }
>["subtype"];

export type ItemSubtype = ItemTypeAndSubtype["subtype"];
