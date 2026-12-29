import { fetchAndPreprocessArt } from "../../../sprites/spritesheet/fetchAndPreprocessArt";
import type { SpritesheetName } from "../../../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { createApi } from "../../../utils/redux/api/createApi";

export type OriginalSpritesheetArtArgs = {
  spritesheetName: SpritesheetName;
  /**
   * where the sheet's art is now, which changes if the player overrides it
   */
  sourceUrl: string;
};

/**
 * the images that spritesheets are made from. Clearing the user's data keeps
 * them, since a running game is using them
 */
export const spritesheetArtApi = createApi({
  name: "spritesheetArt",
  endpoints: {
    /**
     * a sheet's art as it was drawn, decoded
     */
    original: {
      load: ({ sourceUrl }: OriginalSpritesheetArtArgs) =>
        fetchAndPreprocessArt(sourceUrl),
      // overriding a sheet's art replaces what was kept for it:
      cacheKey: ({ spritesheetName }: OriginalSpritesheetArtArgs) =>
        spritesheetName,
      externalCache: true,
    },
  },
});
