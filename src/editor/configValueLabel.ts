import { camelToSpaced, kebabToSpaced } from "../utils/casing";
import { entries } from "../utils/entries";
import { fixedWidth } from "../utils/fixedWidth";
import {
  directionXyz8Glyphs,
  rotationSenseGlyphs,
} from "../utils/vectors/directionGlyphs";
import type { DirectionXyz8 } from "../utils/vectors/vectors";

/**
 * the label of a value left out - of a config, or of a controller's change to
 * an item
 */
// full-width, the original game's 8px fixed-grid hyphen:
export const leftOutValueLabel = "－";

const capitalised = (words: string): string =>
  `${words.charAt(0).toUpperCase()}${words.slice(1)}`;

/**
 * a config field's label, eg "walkTowardsRadius" → "Walk towards radius"
 */
export const configFieldLabel = (
  field: string,
  /**
   * words after the field's name, eg "for on"
   */
  qualifier?: string,
): string => {
  const fieldLabel = capitalised(camelToSpaced(field));
  return qualifier === undefined ? fieldLabel : `${fieldLabel} ${qualifier}`;
};

/**
 * a placeholder field's label: the last word of its name, eg
 * "walkTowardsRadius" → "Radius"
 */
export const placeholderFieldLabel = (field: string): string =>
  capitalised(camelToSpaced(field).replace(/^.* /, ""));

/**
 * how the editor shows a listed config value, in fixed-width characters: a
 * name as words, eg "player-near" as "player near", `undefined`
 * as left out, `null` as "none", and an object by its fields, eg
 * `{type: "player-near", radius: 3}` as "type player near radius 3"
 */
export const configValueLabel = (listedValue: unknown): string =>
  fixedWidth(
    listedValue === undefined ? leftOutValueLabel
    : listedValue === null ? "none"
    : typeof listedValue === "object" ?
      // listed objects are json objects:
      entries(listedValue as Readonly<Record<string, unknown>>)
        .map(
          ([field, fieldValue]) => `${field} ${configValueLabel(fieldValue)}`,
        )
        .join(" ")
    : kebabToSpaced(`${listedValue}`),
  );

const isDirectionName = (value: unknown): value is DirectionXyz8 =>
  typeof value === "string" && value in directionXyz8Glyphs;

const isRotationSense = (
  value: unknown,
): value is keyof typeof rotationSenseGlyphs =>
  typeof value === "string" && value in rotationSenseGlyphs;

/**
 * the labels a switch shows listed values with: directions as arrows (where
 * every value but leaving out is one), senses of rotation as their glyphs,
 * and the rest by {@link configValueLabel}
 */
export const listedValueLabels = (
  listedValues: readonly unknown[],
): string[] => {
  const areDirections = listedValues.every(
    (listedValue) =>
      listedValue === undefined ||
      listedValue === leftOutValueLabel ||
      isDirectionName(listedValue),
  );
  return listedValues.map((listedValue) =>
    areDirections && isDirectionName(listedValue) ?
      directionXyz8Glyphs[listedValue]
    : isRotationSense(listedValue) ? rotationSenseGlyphs[listedValue]
    : configValueLabel(listedValue),
  );
};
