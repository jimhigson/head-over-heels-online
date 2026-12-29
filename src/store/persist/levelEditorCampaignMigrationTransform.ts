import createTransform from "redux-persist/es/createTransform";

import type { EditorCampaign } from "../../editor/editorTypes";
import { migrateRoomIdInPlace } from "../../model/inPlaceMutators/migrateRoomIdInPlace";
import { migrateSwitchSettingsInPlace } from "../../model/inPlaceMutators/migrateSwitchSettingsInPlace";
import { migrateTeleporterActivationInPlace } from "../../model/inPlaceMutators/migrateTeleporterActivationInPlace";
import type { UnsavedCampaignLocator } from "../../model/modelTypes";
import {
  addTypeToCampaignLocatorInPlace,
  type StoredCampaignLocator,
} from "../../persistMigrations/addTypeToCampaignLocatorInPlace";
import { valuesIter } from "../../utils/entries";

/**
 * brings the editor's locally kept campaigns up to the current json format as
 * they are restored, so a campaign worked on before a format change reads in
 * the new form. Runs on every restore, so the migrations it applies must be
 * idempotent
 */
export const levelEditorCampaignMigrationTransform = createTransform<
  EditorCampaign | undefined,
  EditorCampaign | undefined
>(
  (campaign) => campaign,
  (storedCampaign) => {
    if (storedCampaign === undefined) {
      return undefined;
    }
    // freshly parsed from storage, so ours to migrate in place:
    const storedLocator = storedCampaign.locator as
      StoredCampaignLocator | UnsavedCampaignLocator;
    // v27 and earlier stored a campaign never saved as one without a name:
    if (
      storedLocator.type === "unsaved" ||
      storedLocator.campaignName === undefined
    ) {
      storedCampaign.locator = { type: "unsaved" };
    } else {
      addTypeToCampaignLocatorInPlace(storedLocator);
    }
    for (const room of valuesIter(storedCampaign.rooms)) {
      migrateRoomIdInPlace(room);
      migrateTeleporterActivationInPlace(room);
      migrateSwitchSettingsInPlace(room);
    }
    return storedCampaign;
  },
  { whitelist: ["campaignInProgress", "remoteCampaign"] },
);
