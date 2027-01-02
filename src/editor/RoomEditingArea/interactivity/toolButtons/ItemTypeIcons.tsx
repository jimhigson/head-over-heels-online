import type { SceneryName } from "../../../../sprites/planets";
import type { EditorJsonItemUnion } from "../../../editorTypes";
import { ItemIcon } from "../../../ItemIcon";

export type ItemTypeIconsProps = {
  jsonItems: readonly EditorJsonItemUnion[];
  scenery: SceneryName;
};

/**
 * one icon per type of item, eg a switch and a button
 */
export const ItemTypeIcons = ({ jsonItems, scenery }: ItemTypeIconsProps) => (
  // max-h-1 keeps tall sprites such as doors from stretching menu items
  // and the item tools buttons too tall
  <span class="inline-flex items-center max-h-1">
    {Map.groupBy<EditorJsonItemUnion["type"], EditorJsonItemUnion>(
      jsonItems,
      ({ type }) => type,
    )
      .values()
      .map(([firstJsonItem]) => (
        <ItemIcon
          key={firstJsonItem.type}
          item={firstJsonItem}
          scenery={scenery}
        />
      ))
      .toArray()}
  </span>
);
