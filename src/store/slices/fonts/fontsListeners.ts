import { startAppListening } from "../../listenerMiddleware";
import { fontsApi } from "./fontsApiSlice";

export const registerFontsListeners = () => {
  /**
   * each font is added to the document as it loads, so that it can be drawn with
   */
  startAppListening({
    actionCreator: fontsApi.slice.actions.requestFulfilled,
    effect({ payload: { endpoint, args } }, { getState }) {
      const maybeFontFace = fontsApi.selectApiData(getState(), {
        endpoint,
        args,
      });
      if (import.meta.env.DEV && maybeFontFace === undefined) {
        throw new Error("a font was loaded but not kept");
      }
      document.fonts.add(maybeFontFace!);
    },
  });
};
