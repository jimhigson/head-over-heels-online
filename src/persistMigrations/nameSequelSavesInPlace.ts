import { sequelCampaignLocator } from "../gameInfo";
import { gameStateLocatorKey } from "../store/slices/savedGames/savedGamesSlice";
import type { StoredCampaignLocator } from "./addTypeToCampaignLocatorInPlace";
import { savesInReincarnationChain } from "./savesInReincarnationChain";

/**
 * a save, as far as naming its campaign
 */
type SequelSave = {
  saveTime: number;
  gameInPlay: {
    campaignLocator?: StoredCampaignLocator;
    reincarnationPoint?: SequelSave;
  };
};

/**
 * the names v23 to v27 loaded the sequel by, when each release had a campaign
 * of its own for it
 */
const releasesSequelNames = ["sequel_23", "sequel_25", "sequel_26"];

const nameSequelInPlace = (locator: StoredCampaignLocator | undefined) => {
  if (
    locator?.userId === sequelCampaignLocator.userId &&
    locator.campaignName !== undefined &&
    releasesSequelNames.includes(locator.campaignName)
  ) {
    locator.campaignName = sequelCampaignLocator.campaignName;
  }
};

/**
 * move saves of the sequel to the one name it now has, so that games of it
 * carry on. A campaign has one save, so if there are several, only the one saved
 * last is kept.
 *
 * Needed for saves from v23 (released June 2026) to v27 (released August 2026).
 */
export const nameSequelSavesInPlace = ({
  saves,
  lastSavedCampaignLocator,
}: {
  /**
   * by the key of their campaign's locator
   */
  saves: Record<string, SequelSave>;
  lastSavedCampaignLocator?: StoredCampaignLocator;
}): void => {
  const sequelKey = gameStateLocatorKey(sequelCampaignLocator);
  for (const campaignName of releasesSequelNames) {
    const releaseKey = gameStateLocatorKey({
      ...sequelCampaignLocator,
      campaignName,
    });
    const maybeSave = saves[releaseKey] as SequelSave | undefined;
    const maybeSequelSave = saves[sequelKey] as SequelSave | undefined;
    if (maybeSave === undefined) {
      continue;
    }
    delete saves[releaseKey];
    if (
      maybeSequelSave !== undefined &&
      maybeSequelSave.saveTime > maybeSave.saveTime
    ) {
      continue;
    }
    for (const chainedSave of savesInReincarnationChain(maybeSave)) {
      nameSequelInPlace(chainedSave.gameInPlay.campaignLocator);
    }
    saves[sequelKey] = maybeSave;
  }
  nameSequelInPlace(lastSavedCampaignLocator);
};
