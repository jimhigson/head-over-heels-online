import type { SpritesheetFrameData } from "pixi.js";

import type { SceneryName, Wall } from "../sprites/planets";
import type { RoomJson } from "./RoomJson";

export const individualCharacterNames = ["head", "heels"] as const;
export const characterNames = [
  ...individualCharacterNames,
  "headOverHeels",
] as const;
export type IndividualCharacterName = (typeof individualCharacterNames)[number];
export type CharacterName = (typeof characterNames)[number];
export const otherIndividualCharacterName = (
  name: IndividualCharacterName,
): IndividualCharacterName => (name === "head" ? "heels" : "head");

export type AnyWall = Wall<SceneryName>;

/**
 * Version of the campaign json this build reads and writes. Increment this any time
 * the campaign format chagnges
 */
export const campaignFormatVersion = 5;

export type CampaignRooms<RoomId extends string> = Record<
  RoomId,
  RoomJson<RoomId, string, SceneryName>
>;

export type Campaign<
  RoomId extends string,
  /**
   * the legal ways to look up this campaign
   */
  TCampaignLocator extends CampaignLocator | UnsavedCampaignLocator =
    CampaignLocator,
> = {
  /**
   * the {@link campaignFormatVersion} of the build that saved the campaign, or
   * null if it was saved before formats were recorded
   */
  formatVersion: null | number;
  rooms: CampaignRooms<RoomId>;
  locator: TCampaignLocator;
  meta?: {
    published: boolean;
    /**
     * so that when we come back, we can continue editing the campaign
     * from where we were
     */
    //lastEditedRoom: EditorRoomId;
  };
};

type SpriteFrame = SpritesheetFrameData["frame"];
export type SpriteSize = Pick<SpriteFrame, "h" | "w">;

/**
 * the version in a locator for whichever version of the campaign is the latest
 */
export const latestCampaignVersion = -1;

type BaseCampaignLocator = {
  /**
   * the id (from supabase at auth.users.id, which is a uuid) of the user who
   * created this campaign, or the sentinel `originalUserId` (`@@original`)
   * for the bundled original campaign.
   */
  userId: string;
  campaignName: string;
};

/**
 * a campaign bundled with the game, so never fetched from the db, and with only
 * one version
 */
export type BundledCampaignLocator = BaseCampaignLocator & {
  type: "bundled";
};

/**
 * a campaign in the db
 */
export type DbCampaignLocator = BaseCampaignLocator & {
  type: "db";
  /**
   * can be {@link latestCampaignVersion}
   */
  version: number;
};

/**
 * a campaign that is in its own locator, eg for playtesting from the editor
 */
export type DataCampaignLocator = BaseCampaignLocator & {
  type: "data";
  /**
   * the format of the rooms. Required in the locator for data campaigns since
   * there is nowhere else to put it - roomsData contains only the rooms
   *
   * @see Campaign.formatVersion
   */
  formatVersion: number;
  /**
   * the campaign's rooms: columnar-encoded, gzipped, then url-safe base64. The
   * same as `data` in a campaign's db row
   */
  roomsData: string;
};

/**
 * a campaign that has never been saved, so isn't anywhere yet
 */
export type UnsavedCampaignLocator = { type: "unsaved" };

/**
 * where a campaign is located, and which one it is there
 */
export type CampaignLocator =
  BundledCampaignLocator | DataCampaignLocator | DbCampaignLocator;
