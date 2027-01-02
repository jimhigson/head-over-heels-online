import type { CampaignVersionDao } from "../../db/getCampaignVersions";
import { campaignFormatVersion } from "../../model/modelTypes";
import { plural } from "../../utils/plural";
import { timeFromNow } from "../../utils/timeFromNow";

/**
 * a sentence on how many versions of a campaign there are and how far back they
 * go, as markdown. Warns if it has to be migrated before it can be opened
 */
export const campaignVersionsSummary = (
  /**
   * newest first, and at least one
   */
  versions: CampaignVersionDao[],
): string => {
  const { amount, unit } = timeFromNow(versions.at(-1)!.created_at);
  const age = Math.abs(amount);

  const howMany =
    versions.length === 1 ?
      "There has been **1** version"
    : `There have been **${versions.length}** versions`;
  const howLong =
    age <= 1 ? `the last ${unit}` : `the last **${age}** ${plural(unit)}`;
  const needsMigration =
    versions.every(
      ({ format_version }) => format_version !== campaignFormatVersion,
    ) &&
    // the oldest were saved before formats had numbers. Newer formats than this
    // editor's can't be migrated to it
    versions.some(
      ({ format_version }) => (format_version ?? 0) < campaignFormatVersion,
    );

  return `${howMany} over ${howLong}.${needsMigration ? " *None in the current format, needs migration*" : ""}`;
};
