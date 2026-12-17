import createTransform from "redux-persist/es/createTransform";

import type { EditorCampaign } from "../../editor/editorTypes";
import { migrateFlipToGangInPlace } from "../../model/inPlaceMutators/migrateFlipToGangInPlace";
import { migrateModifiesToControlsInPlace } from "../../model/inPlaceMutators/migrateModifiesToControlsInPlace";
import { migrateMonsterControlsInPlace } from "../../model/inPlaceMutators/migrateMonsterControlsInPlace";
import { migrateRenamedConfigFieldsInPlace } from "../../model/inPlaceMutators/migrateRenamedConfigFieldsInPlace";
import { migrateRoomIdInPlace } from "../../model/inPlaceMutators/migrateRoomIdInPlace";
import { migrateSwitchSettingsInPlace } from "../../model/inPlaceMutators/migrateSwitchSettingsInPlace";
import { migrateTeleporterActivationInPlace } from "../../model/inPlaceMutators/migrateTeleporterActivationInPlace";
import { migrateVerticalLinkDirectionsInPlace } from "../../model/inPlaceMutators/migrateVerticalLinkDirectionsInPlace";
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
    // freshly parsed from storage, so ours to migrate in place:
    for (const room of valuesIter(storedCampaign?.rooms ?? {})) {
      migrateRoomIdInPlace(room);
      migrateTeleporterActivationInPlace(room);
      migrateSwitchSettingsInPlace(room);
      migrateModifiesToControlsInPlace(room);
      migrateFlipToGangInPlace(room);
      migrateRenamedConfigFieldsInPlace(room);
      migrateMonsterControlsInPlace(room);
      migrateVerticalLinkDirectionsInPlace(room);
    }
    return storedCampaign;
  },
  { whitelist: ["campaignInProgress", "remoteCampaign"] },
);
