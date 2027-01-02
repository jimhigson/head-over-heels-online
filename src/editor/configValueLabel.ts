import { camelToSpaced, kebabToSpaced } from "../utils/casing";

/**
 * a placeholder field's label: the last word of its name, eg
 * "wakeIfNearRadius" → "Radius"
 */
export const placeholderFieldLabel = (field: string): string => {
  const lastWord = camelToSpaced(field).replace(/^.* /, "");
  return `${lastWord.charAt(0).toUpperCase()}${lastWord.slice(1)}`;
};

/**
 * how the editor shows the name of a listed config value - the value, or an
 * object form's type - eg "until player near"
 */
export const configValueLabel = (name: boolean | string): string =>
  kebabToSpaced(`${name}`);
