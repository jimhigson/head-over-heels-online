/**
 * whether this app loads campaigns from the db in any format: the editor does,
 * to migrate older ones and refuse newer ones. The game loads only the latest
 * version in its own
 */
export const loadsAnyCampaignFormat =
  // no import.meta.env outside vite (eg a playwright spec), which loads as the game:
  import.meta.env !== undefined && import.meta.env.VITE_APP === "editor";
