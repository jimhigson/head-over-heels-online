import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { showScrollDialogThunk } from "../../editorDialogs/scroll/showScrollDialogThunk";
import { useSelectedScrollConfig } from "../../editorDialogs/scroll/useSelectedScrollConfig";

/**
 * edit what the selected scroll says. Hidden unless a scroll is all that is
 * selected
 */
export const ScrollMenuItem = () => {
  const maybeScrollConfig = useSelectedScrollConfig();

  if (maybeScrollConfig === undefined) {
    return null;
  }

  return (
    <CommandContextMenuItem
      command={{
        type: "action",
        label: "Edit scroll…",
        action: () => showScrollDialogThunk(maybeScrollConfig),
      }}
    />
  );
};
