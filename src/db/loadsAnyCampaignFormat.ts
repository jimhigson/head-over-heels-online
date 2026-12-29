/**
 * whether this app lists campaigns in any format, and loads the version asked
 * for in any format: the editor does, to migrate older ones and refuse newer
 * ones. The game uses only its own format
 */
export const loadsAnyCampaignFormat =
  // no import.meta.env outside vite (eg a playwright spec), which loads as the game:
  import.meta.env !== undefined && import.meta.env.VITE_APP === "editor";
