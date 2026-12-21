export type UiFontVariant = "base" | "smooth";

export const uiFontFamilies = {
  base: "HeadOverHeels",
  smooth: "HeadOverHeelsSmooth",
} as const satisfies { [V in UiFontVariant]: string };

/**
 * the variant to draw with at a given backing-store resolution: above 1x the
 * extra pixels are only worth having if the glyph outlines have detail to put
 * in them, which is what the smooth variant's traced curves provide
 */
export const uiFontVariantAtResolution = (resolution: number): UiFontVariant =>
  resolution > 1 ? "smooth" : "base";
