import {
  type MarkdownPageName,
  markdownPages,
} from "../../../../../../manual/pages";
import { useAppSelector } from "../../../../../../store/hooks";
import { closeMenuThunk } from "../../../../../../store/slices/gameMenus/closeMenuThunk";
import { useDispatchActionCallback } from "../../../../../../store/useDispatchActionCallback";
import { Border } from "../../../../../../ui/Border";
import { Dialog } from "../../../../../../ui/Dialog";
import { DialogPortal } from "../../../../../../ui/DialogPortal";
import type { DialogId } from "../../DialogId";
import { DialogTitleBar } from "../DialogTitleBar";
import { markdownDialogColourClasses } from "../markdownDialogColourClasses";
import { useScrollingFromInputRef } from "../useScrollingFromInputRef";
import { MarkdownScrollArea } from "./MarkdownScrollArea";

const MarkdownDialog = (
  props: (
    | {
        source: "inline";
        markdown: string;
      }
    | {
        source: "manual";
        pageName: MarkdownPageName;
      }
  ) & {
    dialogId: DialogId;
  },
) => {
  const markdown =
    props.source === "manual" ? markdownPages[props.pageName] : props.markdown;
  const scrollingContentRef = useScrollingFromInputRef();
  const isSubmenuFromManual = useAppSelector((state) => {
    const { openMenus } = state.gameMenus;
    return openMenus.some((menu) => menu.menuId === "readTheManual");
  });
  const isTopLevelMenu = useAppSelector((state) => {
    const { openMenus } = state.gameMenus;
    return openMenus.length === 1;
  });

  const goBackCallback = useDispatchActionCallback(
    closeMenuThunk,
    props.dialogId,
  );

  return (
    <DialogPortal>
      {isTopLevelMenu || (
        // if a top level menu, let the game show through under:
        <Border
          class="bg-midGrey zx:bg-zxWhiteDimmed toppy:bg-toppyGrey2"
          onClick={goBackCallback}
        />
      )}
      <Dialog
        tall={!isTopLevelMenu}
        class={
          `${markdownDialogColourClasses} ` +
          `text-shadow zx:text-zxWhite toppy:text-toppyCool4 !gap-y-0 py-0 ` +
          "selectedMenuItem:text-shadow zx:selectedMenuItem:text-zxBlack toppy:selectedMenuItem:text-toppyBlack"
        }
        dialogId={props.dialogId}
      >
        <DialogTitleBar
          dialogId={props.dialogId}
          class={`pl-1 mobile:px-3 ${isTopLevelMenu ? "hidden" : "pt-1"}`}
          path={isSubmenuFromManual ? ["Manual"] : []}
        />
        <MarkdownScrollArea
          markdown={markdown}
          ref={scrollingContentRef}
          // although we have a back button, you can actually click/tap anywhere to exit
          onClick={goBackCallback}
        />
      </Dialog>
    </DialogPortal>
  );
};

/** default export for preact/compat lazy() */
export default MarkdownDialog;
