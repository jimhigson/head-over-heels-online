import {
  editorStore,
  store,
  useEditorAppSelector,
} from "../../../../store/store";
import { showScrollDialogThunk } from "../../../editorDialogs/scroll/showScrollDialogThunk";
import { useSelectedScrollConfig } from "../../../editorDialogs/scroll/useSelectedScrollConfig";
import {
  selectActiveOpenRoomId,
  selectOpenRoomRoomJson,
  selectOpenRoomSelectedJsonItems,
  switchToTargetTool,
} from "../../../slice/levelEditorSlice";
import { itemsListSuitableForTargetsTool } from "../../../targetsTool/itemsListSuitableForTargetsTool";
import { ToolbarButton } from "../../../toolbar/buttons/ToolbarButton";
import { buttonSmallHeightClassNames } from "../../../toolbar/buttonSizeClassNames";
import { useSelectedJsonItems } from "../../contextMenu/useSelectedJsonItems";
import { useOpenRoomPane } from "../../useOpenRoomPane";
import { ItemSettingButtons } from "./ItemSettingButtons";
import { ItemTypeIcons } from "./ItemTypeIcons";

/**
 * what is selected in this open room. In the active one, also a button to
 * choose what the selected controllers target, when they can all have them
 * chosen together, or to edit the selected scroll, and the selected items' main
 * settings
 */
export const PointerToolButtons = () => {
  const { openRoomId } = useOpenRoomPane();
  const isActiveOpenRoom =
    useEditorAppSelector(selectActiveOpenRoomId) === openRoomId;
  const scenery = useEditorAppSelector(
    (state) => selectOpenRoomRoomJson(state, openRoomId)?.planet,
  );
  const openRoomSelectedJsonItems = useEditorAppSelector((state) =>
    selectOpenRoomSelectedJsonItems(state, openRoomId),
  );
  const canModifyTargets = itemsListSuitableForTargetsTool(
    useSelectedJsonItems(),
  );

  const maybeScrollConfig = useSelectedScrollConfig();

  // nothing selected, or the open room was closed:
  if (openRoomSelectedJsonItems.length === 0 || scenery === undefined) {
    return null;
  }
  const [[firstSelectedId]] = openRoomSelectedJsonItems;

  return (
    // wraps upwards in a narrow pane, above whatever is beside it:
    <div class="flex flex-wrap items-end justify-end gap-1">
      <span
        class={`inline-flex items-center gap-x-1 text-lightGrey ${buttonSmallHeightClassNames}`}
      >
        <ItemTypeIcons
          jsonItems={openRoomSelectedJsonItems.map(([, jsonItem]) => jsonItem)}
          scenery={scenery}
        />
        <span class="text-single-line whitespace-nowrap">
          {/* the icons say the types, which saves the space for buttons: */}
          {openRoomSelectedJsonItems.length === 1 ?
            `‘${firstSelectedId}’`
          : `${openRoomSelectedJsonItems.length} items`}
        </span>
      </span>
      {isActiveOpenRoom && canModifyTargets && (
        <ToolbarButton
          small
          class="w-auto px-1"
          tooltipContent="Choose what the selected items target, by clicking items in the room"
          onClick={() => store.dispatch(switchToTargetTool())}
        >
          <span class="text-single-line">Modify targets</span>
        </ToolbarButton>
      )}
      {isActiveOpenRoom && maybeScrollConfig !== undefined && (
        <ToolbarButton
          small
          class="w-auto px-1"
          tooltipContent="Choose what the scroll says"
          onClick={() =>
            editorStore.dispatch(showScrollDialogThunk(maybeScrollConfig))
          }
        >
          <span class="text-single-line">Edit scroll</span>
        </ToolbarButton>
      )}
      {isActiveOpenRoom && (
        <ItemSettingButtons
          // new for each selection, as a switch makes its sound when its value
          // changes:
          key={openRoomSelectedJsonItems.map(([id]) => id).join()}
        />
      )}
    </div>
  );
};
