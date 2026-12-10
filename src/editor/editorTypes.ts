import type { Tagged } from "type-fest";

import type { ItemTypeUnion } from "../_generated/types/ItemInPlayUnion";
import type { RoomRenderer } from "../game/render/room/RoomRenderer";
import type { ItemInPlayType } from "../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../model/itemInPlay/ItemInPlayNarrowedUnions";
import type {
  DirectionalItemType,
  ItemTypeWithConfigField,
} from "../model/json/itemConfigEnumerableValues";
import type {
  JsonItem,
  JsonItemType,
  JsonItemUnion,
} from "../model/json/JsonItem";
import type { CampaignToMigrate } from "../model/migrations/CampaignToMigrate";
import type {
  BundledCampaignLocator,
  Campaign,
  DbCampaignLocator,
  UnsavedCampaignLocator,
} from "../model/modelTypes";
import type { RoomJson, RoomJsonItems } from "../model/RoomJson";
import type { RoomState, RoomStateItems } from "../model/RoomState";
import type { DirectionXyz8 } from "../utils/vectors/vectors";

/**
 * campaign locator for a campaign in the editor that has a full locator because it has been saved somewhere,
 * or we are loading a bundled campaign.
 */
export type EditorSavedCampaignLocator =
  BundledCampaignLocator | DbCampaignLocator;

export type SavedEditorCampaign = Campaign<
  EditorRoomId,
  EditorSavedCampaignLocator
>;

export type EditorCampaign = Campaign<
  EditorRoomId,
  EditorSavedCampaignLocator | UnsavedCampaignLocator
>;

/**
 * a campaign loaded into the editor in an older format, so its rooms can't be
 * used until it is migrated
 */
export type OldFormatEditorCampaign = CampaignToMigrate &
  Pick<EditorCampaign, "locator" | "meta">;

export const campaignIsSaved = (
  campaign: EditorCampaign,
): campaign is SavedEditorCampaign => campaign.locator.type !== "unsaved";

export type EditorRoomId = Tagged<string, "EditorRoomId">;
export type EditorRoomItemId<ItemId extends string = string> = Tagged<
  ItemId,
  "EditorRoomItemId"
>;

export type EditorRoomState = RoomState<EditorRoomId, EditorRoomItemId> & {
  /**
   * Extra field on room state that is editor-only - records the items that have been replaced
   * by preview items.
   *
   * The normal .items in the editor contains previewed edits, which is what the room renderer
   * will see, this provides the extra data to the editor of which is really 'real'
   */
  itemsOverriddenByPreview: EditorRoomStateItems;
};
export type EditorRoomStateItems = RoomStateItems<
  EditorRoomId,
  EditorRoomItemId
>;
export type EditorRoomJson = RoomJson<EditorRoomId, EditorRoomItemId>;
export type EditorRoomJsonItems = RoomJsonItems<EditorRoomItemId, EditorRoomId>;
export type EditorJsonItemUnion = JsonItemUnion<EditorRoomId, EditorRoomItemId>;
export type EditorJsonItem<T extends JsonItemType> = JsonItem<
  T,
  EditorRoomId,
  EditorRoomItemId
>;
export type EditorRoomRenderer = RoomRenderer<EditorRoomId, EditorRoomItemId>;
export type EditorItemInPlayUnion<T extends ItemInPlayType> = ItemTypeUnion<
  T,
  EditorRoomId,
  EditorRoomItemId
>;
export type EditorUnionOfAllItemInPlayTypes = UnionOfAllItemInPlayTypes<
  EditorRoomId,
  EditorRoomItemId
>;
export type EditorJsonItemWithTimes = Extract<
  EditorJsonItemUnion,
  { config: { times?: unknown } }
>;

/**
 * Items the editor can change `direction` (rotate)
 */
export type EditorJsonItemWithChangeableDirection = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  // conveyor is rotatable, but with special rules for its direction that
  // excludes it from being in DirectionalItemType
  | "conveyor"
  | Exclude<
      DirectionalItemType,
      // Not doors or walls, which face
      // the way the edge of the room they are on does
      "door" | "wall"
    >
> & {
  config: { direction: DirectionXyz8 };
};

/**
 * Items the editor can enable or disable
 */
export type EditorJsonDisableableItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  ItemTypeWithConfigField<"disabled">
>;

/**
 * Items the editor can set config.movement on
 */
export type EditorJsonItemWithMovement = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  ItemTypeWithConfigField<"movement">
>;

/**
 * Item the editor can make disappearing
 */
export type EditorJsonDisappearableItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  ItemTypeWithConfigField<"disappearing">
>;
