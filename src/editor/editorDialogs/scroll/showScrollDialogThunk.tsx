import nanoEqual from "nano-equal";
import { Suspense } from "preact/compat";

import type { ScrollConfig } from "../../../model/json/ItemConfigMap";
import type { EditorThunk } from "../../../store/store";
import { SpinnerHeels } from "../../../ui/Spinner";
import {
  closeItemContextMenu,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedScrollsConfig,
} from "../../slice/levelEditorSlice";
import { showDialog } from "../../toolbar/showDialog";
import { LazyScrollDialog } from "./ScrollDialog.lazy";

/**
 * let the user edit what the selected scroll says, and save what they change it
 * to
 */
export const showScrollDialogThunk =
  (
    /**
     * the config of the selected scroll
     */
    scrollConfig: ScrollConfig,
  ): EditorThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const [scrollId] =
      selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections(
        getState(),
      );
    dispatch(closeItemContextMenu());
    const maybeEditedConfig = await showDialog<ScrollConfig | undefined>(
      (settle) => (
        <Suspense fallback={<SpinnerHeels loadingBorder />}>
          <LazyScrollDialog
            scrollId={scrollId}
            scrollConfig={scrollConfig}
            onOk={settle}
            onCancel={() => settle(undefined)}
          />
        </Suspense>
      ),
    );
    if (
      maybeEditedConfig !== undefined &&
      !nanoEqual(maybeEditedConfig, scrollConfig)
    ) {
      dispatch(
        setSelectedScrollsConfig({
          scrollConfig: maybeEditedConfig,
          timestamp: Date.now(),
        }),
      );
    }
  };
