import { valuesIter } from "../../utils/entries";
import type { AnyRoomJson } from "../RoomJson";
import { migrateRoomIdInPlace } from "./migrateRoomIdInPlace";
import { migrateSwitchSettingsInPlace } from "./migrateSwitchSettingsInPlace";
import { migrateTeleporterActivationInPlace } from "./migrateTeleporterActivationInPlace";
import { migrateTowersInPlace } from "./migrateTowersInPlace";
import { migrateWallTilesInPlace } from "./migrateWallTilesInPlace";

/**
 * migrate every room of a campaign to the current json format. Only for
 * campaigns from the db (community/sequel campaigns), which could have been
 * authored under an older format.
 *
 * Once all campaigns in the db have been re-saved in the v26 format (walls
 * always carrying tiles), this migration can be removed.
 */
export const migrateCampaignInPlace = (campaign: {
  rooms: Record<string, AnyRoomJson>;
}): void => {
  for (const room of valuesIter(campaign.rooms)) {
    migrateRoomIdInPlace(room);
    migrateWallTilesInPlace(room);
    migrateTowersInPlace(room);
    migrateTeleporterActivationInPlace(room);
    migrateSwitchSettingsInPlace(room);
  }
};
