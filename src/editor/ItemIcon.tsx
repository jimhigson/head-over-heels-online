import type { SceneryName } from "../sprites/planets";
import { itemGlyph, textureForItem } from "../sprites/textureForItem";
import { twClass } from "../utils/twClass.tsx";
import type { EditorJsonItemUnion } from "./editorTypes";

export type ItemIconProps = {
  item: EditorJsonItemUnion;
  scenery: SceneryName;
};

/**
 * a small picture of an item, inline in html, at the sprite's own pixel size
 */
export const ItemIcon = ({ item, scenery }: ItemIconProps) => {
  const glyph = itemGlyph(item);
  return glyph !== undefined ?
      <span class="text-single-line inline-block [--scale:1]">{glyph}</span>
    : <span
        class={twClass(
          `sprite ${textureForItem(item, scenery)} inline-block [--scale:1]`,
        )}
      />;
};
