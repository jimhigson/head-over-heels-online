import type { UserSettingsBooleanPaths } from "../../store/slices/userSettings/userSettingsSlice";
import type { Subset } from "../../utils/Subset";
import type { ItemConfigFromEnumerableValues } from "./itemConfigEnumerableValuesTable";
import type { SwitchItemModificationUnion } from "./SwitchItemModificationUnion";

export type SwitchInRoomConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = {
  /**
   * this switch targets items in the room. This is the default, so
   * also used if undefined
   */
  type?: "in-room" | undefined;
  // list of all items (de)activated by this switch
  controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
};

type SwitchConfigForUserSettings = {
  /** this switch targets the redux store */
  type: "in-store";
  // special case for switches that read from and dispatch to the store:
  path: Subset<UserSettingsBooleanPaths, "displaySettings.crtFilter">;
};

export type SwitchConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = ItemConfigFromEnumerableValues<"switch"> &
  (
    | SwitchConfigForUserSettings
    | SwitchInRoomConfig<
        RoomId,
        /** ids of items in this room */
        RoomItemId
      >
  );

type StoreActionName = "nextSpritesheetName";

type ButtonConfigForUserSettings = {
  type: "in-store";
  action: StoreActionName;
};

type ButtonInRoomConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = {
  /**
   * this button targets items in the room. This is the default, so
   * also used if undefined
   */
  type?: "in-room" | undefined;
  controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
};

export type ButtonConfig<
  RoomId extends string,
  /** ids of items in this room */
  RoomItemId extends string,
> = ItemConfigFromEnumerableValues<"button"> &
  (
    | ButtonConfigForUserSettings
    | ButtonInRoomConfig<
        RoomId,
        /** ids of items in this room */
        RoomItemId
      >
  );
