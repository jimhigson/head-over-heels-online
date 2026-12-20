import createTransform from "redux-persist/es/createTransform";
import type { SetOptional } from "type-fest";

import type { EditorCampaign } from "../../editor/editorTypes";

/**
 * a campaign as the editor kept it locally: editors from before formats were
 * recorded kept no format
 */
type StoredEditorCampaign = SetOptional<EditorCampaign, "formatVersion">;

/**
 * restores the editor's locally kept campaigns as they were kept, recording a
 * campaign kept without a format as being from before formats were recorded.
 * Never migrates: the editor asks before migrating an older format
 */
export const levelEditorCampaignFormatTransform = createTransform<
  EditorCampaign | undefined,
  StoredEditorCampaign | undefined
>(
  (campaign) => campaign,
  (storedCampaign) =>
    storedCampaign === undefined ? undefined : (
      { ...storedCampaign, formatVersion: storedCampaign.formatVersion ?? null }
    ),
  { whitelist: ["campaignInProgress", "remoteCampaign"] },
);
