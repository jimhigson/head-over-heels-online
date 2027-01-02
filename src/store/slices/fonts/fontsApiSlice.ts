import smoothFontUrl from "../../../_generated/font/blockstack-head-over-heels-smooth.woff2";
import baseFontUrl from "../../../_generated/font/blockstack-head-over-heels.woff2";
import {
  uiFontFamilies,
  type UiFontVariant,
} from "../../../game/render/text/uiFont";
import { createApi } from "../../../utils/redux/api/createApi";

const uiFontUrls = {
  base: baseFontUrl,
  smooth: smoothFontUrl,
} as const satisfies { [V in UiFontVariant]: string };

/**
 * the fonts of the ui and the hud. Clearing the user's data keeps them, since
 * what is on screen is using them
 */
export const fontsApi = createApi({
  name: "fonts",
  endpoints: {
    /**
     * a variant of the ui font - usable once loaded, since
     * `registerFontsListeners` adds it to the document. There is no css
     * `@font-face`, so only the variants asked for are downloaded
     */
    ui: {
      load: ({ variant }: { variant: UiFontVariant }) =>
        new FontFace(
          uiFontFamilies[variant],
          `url(${uiFontUrls[variant]}) format("woff2")`,
        ).load(),
      externalCache: true,
    },
  },
});

export const { loadFontsUi, selectFontsUi, useFontsUiRequest } = fontsApi;
