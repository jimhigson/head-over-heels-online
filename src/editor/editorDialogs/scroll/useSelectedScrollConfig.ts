import type { ScrollConfig } from "../../../model/json/ItemConfigMap";
import { useSelectedJsonItems } from "../../RoomEditingArea/contextMenu/useSelectedJsonItems";

/**
 * the config of a single selected scroll, or undefined if none or multiple are selected
 */
export const useSelectedScrollConfig = (): ScrollConfig | undefined => {
  const selectedJsonItems = useSelectedJsonItems();
  const [item] = selectedJsonItems;

  return (
      selectedJsonItems.length === 1 &&
        item.type === "pickup" &&
        item.config.gives === "scroll"
    ) ?
      item.config
    : undefined;
};
