import nanoEqual from "nano-equal";
import { useCallback, useState } from "preact/hooks";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";

import { MarkdownScrollArea } from "../../../game/components/dialogs/menuDialog/dialogs/markdown/MarkdownScrollArea";
import { markdownDialogColourClasses } from "../../../game/components/dialogs/menuDialog/dialogs/markdownDialogColourClasses";
import {
  type MarkdownPageName,
  markdownPages,
  pageTitle,
} from "../../../manual/pages";
import type { ScrollConfig } from "../../../model/json/ItemConfigMap";
import { resolutions } from "../../../originalGame";
import { Border } from "../../../ui/Border";
import { Dialog } from "../../../ui/Dialog";
import { DialogHeader } from "../../../ui/DialogHeader";
import { DialogPortal } from "../../../ui/DialogPortal";
import { OkOrCancel } from "../../../ui/OkOrCancel";
import { Select } from "../../../ui/Select";
import { Switch } from "../../../ui/Switch";
import {
  type ShortcutKeys,
  useKeyboardShortcut,
} from "../../../ui/useKeyboardShortcut";
import { keys } from "../../../utils/entries";
import { useElementSize } from "../../../utils/preact/useElementSize";
import type { EditorRoomItemId } from "../../editorTypes";
import { editorUiScale } from "../../editorUiScale";
import { ScrollMarkdownEditor } from "./ScrollMarkdownEditor";

const okShortcutKeys: ShortcutKeys = ["⌘Enter", "^Enter"];

const titleOfPageNamed = (pageName: MarkdownPageName): string =>
  pageTitle(markdownPages[pageName]);

/**
 * in alphabetical order of their titles
 */
const markdownPageNames = keys(markdownPages).toSorted((a, b) =>
  titleOfPageNamed(a).localeCompare(titleOfPageNamed(b)),
);

/**
 * smallest share of the dialog the text or its preview can be resized to, in
 * percent
 */
const minPanelSize = 20;

/**
 * how wide a scroll is in the game, at the editor's scale
 */
const scrollWidthPx = resolutions.zxSpectrum.size.x * editorUiScale;

/**
 * how wide the divider between the panels is: one block, at the editor's scale
 */
const dividerWidthPx = 8 * editorUiScale;

/**
 * the largest share of the panels the preview can be given, in percent, for it
 * to be no wider than a scroll is in the game
 */
const previewMaxSizeForWidth = (
  /**
   * undefined until the panels have been measured
   */
  panelsWidthPx: number | undefined,
) =>
  panelsWidthPx === undefined ? 100 : (
    Math.min(100, (100 * scrollWidthPx) / (panelsWidthPx - dividerWidthPx))
  );

export type ScrollDialogProps = {
  scrollId: EditorRoomItemId;
  scrollConfig: ScrollConfig;
  onOk: (scrollConfig: ScrollConfig) => void;
  onCancel: () => void;
};

/**
 * choose what a scroll says, beside how it looks when read in the game: either
 * markdown written here, or a page of the manual
 */
const ScrollDialog = ({
  scrollId,
  scrollConfig,
  onOk,
  onCancel,
}: ScrollDialogProps) => {
  const [usesManualPage, setUsesManualPage] = useState(
    scrollConfig.source === "manual",
  );
  const [pageName, setPageName] = useState<MarkdownPageName>(
    scrollConfig.source === "manual" ? scrollConfig.page : markdownPageNames[0],
  );
  const initialWrittenMarkdown =
    scrollConfig.source === "inline" ? scrollConfig.markdown : undefined;
  // kept while a page of the manual is used, to go back to. Undefined until
  // there is any:
  const [writtenMarkdown, setWrittenMarkdown] = useState(
    initialWrittenMarkdown,
  );

  const handleUsesManualPageChange = (newUsesManualPage: boolean) => {
    setUsesManualPage(newUsesManualPage);
    if (!newUsesManualPage) {
      // with nothing written yet, start from a copy of the page:
      setWrittenMarkdown((previous) => previous ?? markdownPages[pageName]);
    }
  };

  const editedConfig: ScrollConfig =
    usesManualPage || writtenMarkdown === undefined ?
      { gives: "scroll", source: "manual", page: pageName }
    : { gives: "scroll", source: "inline", markdown: writtenMarkdown };
  const shownMarkdown =
    editedConfig.source === "manual" ?
      markdownPages[editedConfig.page]
    : editedConfig.markdown;
  const finish = () => onOk(editedConfig);

  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);
  const dialogRef = useCallback((el: HTMLDialogElement | null) => {
    setDialogEl(el);
    el?.focus();
  }, []);
  useKeyboardShortcut(
    ["Escape"],
    // a stray press mustn't lose what has been written:
    writtenMarkdown !== initialWrittenMarkdown ||
      !nanoEqual(editedConfig, scrollConfig),
    onCancel,
    dialogEl,
  );
  useKeyboardShortcut(okShortcutKeys, false, finish, dialogEl);

  const { ref: panelsRef, width: panelsWidthPx } =
    useElementSize<HTMLDivElement>();
  const previewMaxSize = previewMaxSizeForWidth(panelsWidthPx);

  const title = `Edit scroll ‘${scrollId}’`;

  return (
    <DialogPortal>
      <Border class="scale-editor" scrim />
      <div class="contents no-keyboard-shortcuts">
        <Dialog
          ref={dialogRef}
          tall
          wide
          ariaLabel={title}
          class="scale-editor p-1 max-w-[calc(100dvw-4*var(--block))]"
        >
          <DialogHeader>{title}</DialogHeader>
          <div class="flex items-center gap-1 h-2">
            <Switch
              label="Use manual page"
              ariaLabel="Use manual page"
              trueLabel="YES"
              falseLabel="NO"
              value={usesManualPage}
              onChange={handleUsesManualPageChange}
            />
            {usesManualPage && (
              <Select
                value={pageName}
                values={markdownPageNames}
                onSelect={setPageName}
                placeholder="Find a page"
                valueDisplayFormat={titleOfPageNamed}
                triggerButtonLabel={titleOfPageNamed(pageName)}
                triggerButtonClassName="w-32"
                tooltipContent="The page of the manual that the scroll shows"
              />
            )}
          </div>
          <div class="flex-1 min-h-0" ref={panelsRef}>
            <PanelGroup direction="horizontal">
              <Panel id="scrollMarkdown" minSize={minPanelSize}>
                {usesManualPage && (
                  <ScrollMarkdownEditor
                    markdown={markdownPages[pageName]}
                    readOnly
                    onSubmit={finish}
                  />
                )}
                {writtenMarkdown !== undefined && (
                  // only hidden while a page is shown, to keep its undo history:
                  <div class={usesManualPage ? "hidden" : "h-full"}>
                    <ScrollMarkdownEditor
                      markdown={writtenMarkdown}
                      onChange={setWrittenMarkdown}
                      onSubmit={finish}
                    />
                  </div>
                )}
              </Panel>
              <PanelResizeHandle className="scale-editor w-1 bg-white hover:bg-pastelBlue" />
              <Panel
                id="scrollPreview"
                minSize={Math.min(minPanelSize, previewMaxSize)}
                maxSize={previewMaxSize}
              >
                <div class={`h-full ${markdownDialogColourClasses}`}>
                  <MarkdownScrollArea markdown={shownMarkdown} />
                </div>
              </Panel>
            </PanelGroup>
          </div>
          <OkOrCancel
            onOk={finish}
            okShortcutKeys={okShortcutKeys}
            onCancel={onCancel}
          />
        </Dialog>
      </div>
    </DialogPortal>
  );
};

// default export for lazy loading
export default ScrollDialog;
