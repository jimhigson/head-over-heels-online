import { unload } from "swr";

import { startAppListening } from "../listenerMiddleware";
import { clearAllData } from "./clearAllData";

/**
 * slices reset themselves on `clearAllData`; this wipes the data fetched
 * through swr (campaigns, releases, users) alongside them
 */
export const registerSwrClearAllDataListener = () => {
  startAppListening({
    actionCreator: clearAllData,
    effect() {
      unload();
    },
  });
};
