import { useEffect, useState } from "preact/hooks";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { errorCaught } from "../../store/slices/errors/errorsSlice";
import { useFontsUiRequest } from "../../store/slices/fonts/fontsApiSlice";
import { selectSpritesheetSmoothUpscale } from "../../store/slices/smoothing/selectSpritesheetSmoothUpscale";
import { persistor } from "../../store/store";
import { createSerialisableErrors } from "../../utils/redux/createSerialisableErrors";
import { appTicker } from "../../utils/ticker/appTickerInstance";
import {
  uiFontFamilies,
  type UiFontVariant,
  uiFontVariantAtResolution,
} from "../render/text/uiFont";

/**
 * css property (on :root) that switches all ui text between the base and
 * smooth fonts - read by the tailwind base font-family
 */
const uiFontProperty = "--ui-font";

/**
 * true once redux-persist has rehydrated - the ui font choice can't be made
 * before then without risking fetching both variants (the wrong one first,
 * then the persisted one)
 */
const usePersistRehydrated = (): boolean => {
  const [rehydrated, setRehydrated] = useState(
    persistor.getState().bootstrapped,
  );
  useEffect(
    () =>
      persistor.subscribe(() => {
        if (persistor.getState().bootstrapped) {
          setRehydrated(true);
        }
      }),
    [],
  );
  return rehydrated;
};

const applyUiFont = (variant: UiFontVariant) => {
  if (variant === "smooth") {
    document.documentElement.style.setProperty(
      uiFontProperty,
      `"${uiFontFamilies.smooth}"`,
    );
    // the base font is drawn as whole pixels and wants the hard edges
    // that `body`'s font-smoothing: none gives it. The smoothed one is
    // drawn as curves, so it wants the browser's antialiasing back -
    // the utility layer this class sits in overrides that base rule
    document.body.classList.add("antialiased");
  } else {
    document.documentElement.style.removeProperty(uiFontProperty);
    document.body.classList.remove("antialiased");
  }
};

/**
 * Matches the html ui's text to the game's upscale: the smooth font when the
 * sprites are smoothed, the base font otherwise.
 *
 * The font is loaded dynamically - a player boots straight into whichever
 * variant their persisted settings say, fetching only that one.
 */
export const useUiFontForSmoothUpscale = (): void => {
  const rehydrated = usePersistRehydrated();
  // the same number the game engine smooths its sheet at - 1 when the setting is
  // off, and at 1 there is nothing to upscale
  const variant = uiFontVariantAtResolution(
    useAppSelector(selectSpritesheetSmoothUpscale),
  );
  const { data: fontFace, error } = useFontsUiRequest(
    { variant },
    { skip: !rehydrated },
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    // the text keeps the font it has until the new one has loaded
    if (fontFace !== undefined) {
      applyUiFont(variant);
    }
  }, [fontFace, variant]);

  useEffect(() => {
    if (error !== undefined) {
      dispatch(
        errorCaught({
          caughtErrors: createSerialisableErrors(
            new Error("could not load the ui font", { cause: error }),
          ),
          openedAt: appTicker.time,
        }),
      );
    }
  }, [error, dispatch]);
};
