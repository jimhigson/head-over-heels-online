import { Suspense } from "preact/compat";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";

import { CssUpscaleVariables } from "../game/components/CssUpscaleVariables";
import { isOlderCampaignFormat } from "../model/migrations/isOlderCampaignFormat";
import { usePageAsAnApp } from "../pages/gamePage/usePageAsAnApp";
import { useAddCssToDomForCurrentSpritesheet } from "../sprites/css/useAddCssToDomForCurrentSpritesheet";
import { useAppDispatch } from "../store/hooks";
import {
  errorDismissed,
  selectCaughtErrors,
} from "../store/slices/errors/errorsSlice";
import { useEditorAppSelector } from "../store/store";
import { SpinnerHead, SpinnerHeels } from "../ui/Spinner";
import { useCommandShortcuts } from "./commands/useCommandShortcuts";
import { EditorNonIdealState } from "./editorDialogs/EditorNonIdealState";
import { MigrateCampaignDialog } from "./editorDialogs/MigrateCampaignDialog";
import { SaveAndLoadDialogs } from "./editorDialogs/SaveAndLoadDialogs";
import { EditorErrorBoundary } from "./EditorErrorBoundary";
import { EditorMapWithErrorBoundary } from "./EditorMap/EditorMap";
import { LazyJsonRoomEditor } from "./JsonRoomEditor/JsonRoomEditor.lazy";
import { EditorMenuBar } from "./menuBar/EditorMenuBar";
import { LazyPaneLayoutView } from "./RoomEditingArea/PaneLayoutView.lazy";
import {
  localCampaignMigrated,
  selectCurrentCampaignFormatVersion,
} from "./slice/levelEditorSlice";
import { LevelEditorToolbar } from "./toolbar/LevelEditorToolbar";

const LevelEditorPanels = () => {
  useCommandShortcuts();

  return (
    <>
      <SaveAndLoadDialogs />
      <div class="flex flex-col w-full h-full">
        <EditorMenuBar />
        <PanelGroup direction="horizontal" className="w-full flex-1 min-h-0">
          <Panel id="jsonEditor" defaultSize={18} minSize={12} collapsible>
            <Suspense fallback={<SpinnerHead loadingBorder />}>
              <LazyJsonRoomEditor />
            </Suspense>
          </Panel>
          <PanelResizeHandle className="scale-editor w-1 bg-metallicBlueHalfbrite  hover:border-moss hover:bg-moss border-r-[calc(1px*var(--scale))] border-metallicBlue" />
          <Panel id="centre">
            <PanelGroup direction="vertical">
              <Panel id="map" collapsible minSize={10} defaultSize={25}>
                <EditorMapWithErrorBoundary />
              </Panel>
              <PanelResizeHandle className="scale-editor h-1 bg-metallicBlueHalfbrite  hover:border-moss hover:bg-moss border-b-[calc(1px*var(--scale))] border-metallicBlue" />
              <Panel id="editingArea">
                <Suspense fallback={<SpinnerHeels loadingBorder />}>
                  <LazyPaneLayoutView />
                </Suspense>
              </Panel>
            </PanelGroup>
          </Panel>
          <PanelResizeHandle className="scale-editor w-1 bg-metallicBlueHalfbrite  hover:border-moss hover:bg-moss border-l-[calc(1px*var(--scale))] border-metallicBlue" />
          <Panel
            id="toolbar"
            defaultSize={20}
            maxSize={33}
            minSize={10}
            collapsible
          >
            <LevelEditorToolbar />
          </Panel>
        </PanelGroup>
      </div>
    </>
  );
};

const LevelEditor = () => {
  usePageAsAnApp();
  useAddCssToDomForCurrentSpritesheet();
  const caughtErrors = useEditorAppSelector(selectCaughtErrors);
  const localCampaignFormatVersion = useEditorAppSelector(
    selectCurrentCampaignFormatVersion,
  );
  const dispatch = useAppDispatch();

  return (
    <EditorErrorBoundary asDialog>
      <CssUpscaleVariables>
        {caughtErrors.length > 0 ?
          // the editor may not be usable (eg its room failed to load), so
          // shows only the errors:
          <EditorNonIdealState
            componentName="Level Editor"
            errors={caughtErrors}
            onDismiss={() => dispatch(errorDismissed())}
            asDialog
          />
        : isOlderCampaignFormat(localCampaignFormatVersion) ?
          // we have a campaign held locally from last boot that's in an old format
          // - this has to hold up the whole editor until migrated since that
          // probably isn't safe to edit
          <MigrateCampaignDialog
            formatVersion={localCampaignFormatVersion}
            onMigrate={() => dispatch(localCampaignMigrated())}
          />
        : <LevelEditorPanels />}
      </CssUpscaleVariables>
    </EditorErrorBoundary>
  );
};

export default LevelEditor;
