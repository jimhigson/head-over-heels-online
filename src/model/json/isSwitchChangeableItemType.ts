import type { ItemInPlayType } from "../itemInPlay/ItemInPlay";
import type { JsonItemType } from "./JsonItem";
import type { SwitchChangeableItemType } from "./SwitchItemModificationUnion";
import { switchModifiesTable } from "./switchModifiesTable";

export const isSwitchChangeableItemType = (
  type: ItemInPlayType | JsonItemType,
): type is SwitchChangeableItemType => type in switchModifiesTable;
