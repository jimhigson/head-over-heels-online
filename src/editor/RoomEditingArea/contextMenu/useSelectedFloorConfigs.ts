import type { EditorJsonItem } from "../../editorTypes";
import { useSelectedJsonItems } from "./useSelectedJsonItems";

/**
 * the configs of the selected floors, or undefined unless floors are all that is
 * selected
 */
export const useSelectedFloorConfigs = ():
  EditorJsonItem<"floor">["config"][] | undefined => {
  const selectedJsonItems = useSelectedJsonItems();

  return (
      selectedJsonItems.length > 0 &&
        selectedJsonItems.every((item) => item.type === "floor")
    ) ?
      selectedJsonItems.map(({ config }) => config)
    : undefined;
};
