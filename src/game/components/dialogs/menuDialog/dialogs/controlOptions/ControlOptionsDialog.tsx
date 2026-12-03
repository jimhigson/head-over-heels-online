import { useCallback, useEffect, useState } from "preact/hooks";

import { closeMenuThunk } from "../../../../../../store/slices/gameMenus/closeMenuThunk";
import {
  selectInputAssignment,
  selectIsAssigningKeys,
  useInputDirectionMode,
  useIsAssigningKeys,
  useShouldRenderOnScreenControls,
} from "../../../../../../store/slices/gameMenus/gameMenusSelectors";
import {
  doneAssigningInput,
  inputAddedDuringAssignment,
} from "../../../../../../store/slices/userSettings/userSettingsSlice";
import { store } from "../../../../../../store/store";
import { useDispatchActionCallback } from "../../../../../../store/useDispatchActionCallback";
import { Border } from "../../../../../../ui/Border";
import { Button } from "../../../../../../ui/Button";
import { Dialog } from "../../../../../../ui/Dialog";
import { DialogPortal } from "../../../../../../ui/DialogPortal";
import { appTicker } from "../../../../../../utils/ticker/appTickerInstance";
import {
  optionsDialogClasses,
  optionsMenuScrollClasses,
  titleBarClasses,
} from "../../../dialogClasses";
import { useActionTap, useInputTap } from "../../../useActionTap";
import { MenuItems } from "../../MenuItems";
import { DialogTitleBar } from "../DialogTitleBar";
import { InputDirectionModeMenuItem } from "./InputDirectionModeMenuItem";
import { OnScreenControlsMenuItem } from "./OnScreenControlsMenuItem";
import { PresetMenuItem } from "./PresetMenuItem";
import { ScreenRelativeControlMenuItem } from "./ScreenRelativeControlMenuItem";
import { SelectKeysMenuFooter } from "./SelectKeysMenuFooter";
import { SelectTheKeysMenuItems } from "./SelectTheKeysMenuItems";

const describeGamepads = () =>
  JSON.stringify(
    navigator
      .getGamepads()
      .filter((gamepad) => gamepad !== null)
      .map((gamepad) => ({
        index: gamepad.index,
        id: gamepad.id,
        mapping: gamepad.mapping,
        pressedButtons: gamepad.buttons
          .entries()
          .filter(([, button]) => button.pressed)
          .map(([buttonNumber, button]) => `${buttonNumber}=${button.value}`)
          .toArray(),
        activeAxes: gamepad.axes
          .entries()
          .filter(([, axisValue]) => Math.abs(axisValue) > 0.2)
          .map(([axisNumber, axisValue]) => `${axisNumber}=${axisValue}`)
          .toArray(),
      })),
  );

// DEBUG: logs raw gamepad state whenever it changes while assigning
const useLogGamepadsWhileAssigning = (disabled: boolean) => {
  useEffect(() => {
    if (disabled) {
      return;
    }
    let lastDescription = "";
    const logGamepadsIfChanged = () => {
      const description = describeGamepads();
      if (description !== lastDescription) {
        console.log(`[key-assign] t=${appTicker.time} gamepads ${description}`);
        lastDescription = description;
      }
    };
    appTicker.add(logGamepadsIfChanged);
    return () => {
      appTicker.remove(logGamepadsIfChanged);
    };
  }, [disabled]);
};

const useKeyAssignmentInput = () => {
  const disabled = !useIsAssigningKeys();

  useEffect(() => {
    console.log(
      `[key-assign] t=${appTicker.time} ${disabled ? "stopped" : "started"} assigning`,
      JSON.stringify(store.getState().userSettings.assigningInput),
    );
  }, [disabled]);
  useLogGamepadsWhileAssigning(disabled);

  useActionTap({
    action: "menu_openOrExit",

    handler: useCallback(() => {
      console.log(
        `[key-assign] t=${appTicker.time} menu_openOrExit tapped - finishing`,
      );
      store.dispatch(doneAssigningInput());
    }, []),
    disabled,
  });
  useInputTap({
    handler: useCallback((inputPress, inputStateTracker) => {
      console.log(
        `[key-assign] t=${appTicker.time} input tap ${JSON.stringify(inputPress)}`,
        `menu_openOrExit=${inputStateTracker.currentActionPress("menu_openOrExit")}`,
        `(incl handled=${inputStateTracker.currentActionPress("menu_openOrExit", true)})`,
        `assigning=${selectIsAssigningKeys(store.getState())}`,
        `menu_openOrExit assignment=${JSON.stringify(selectInputAssignment(store.getState()).presses.menu_openOrExit)}`,
        `gamepads=${describeGamepads()}`,
      );
      if (
        inputStateTracker.currentActionPress("menu_openOrExit") !== "released"
      ) {
        // the only key that can't be assigned is one that maps to the action to stop assigning
        console.log("[key-assign] -> ignored: is the finish action");
        return;
      }
      if (!selectIsAssigningKeys(store.getState())) {
        // it isn't guaranteed we will be disabled in time for a second press
        console.log("[key-assign] -> ignored: no longer assigning");
        return;
      }

      console.log("[key-assign] -> assigned");
      store.dispatch(inputAddedDuringAssignment(inputPress));
    }, []),
    disabled,
  });
};

const ExpandToShowAll = ({ showAll }: { showAll: () => void }) => {
  return (
    <div class="text-metallicBlueHalfbrite zx:text-zxBlue toppy:text-toppyCool3">
      <span class="block mb-1 text-multi-line">Touch controls are on</span>
      <span class="block mb-1 text-multi-line">
        Additional settings for keys and gamepad buttons are designed for
        desktop/laptops, but you can use them on phones/tablets if you have a
        keyboard or gamepad connected
      </span>
      <Button
        class="block w-full mb-2 text-white p-1 bg-midRed zx:text-zxRed toppy:text-toppyPink2 toppy:bg-toppyWarm5 text-multi-line"
        onClick={showAll}
      >
        <span class="text-single-line">Tap here to show all settings</span>
      </Button>
    </div>
  );
};

const controlOptionsMenuItemsClass =
  " " +
  // a lot of these menu items run multi-line, so always have a block gap between:
  "!gap-y-1 "; // +
// on mobile, override the double-height of menu items (put in to give a bitter hit area) since they're big enough already
//"!sprites-normal-height";

const ControlOptionsDialog = () => {
  useKeyAssignmentInput();

  const [expanded, setExpanded] = useState<boolean>(false);
  const shouldRenderOnScreenControls = useShouldRenderOnScreenControls();
  // with touch controls showing, key and button settings start hidden
  const showAll = expanded || !shouldRenderOnScreenControls;
  const inputDirectionMode = useInputDirectionMode();

  return (
    <DialogPortal>
      <Border
        class="bg-lightGrey zx:bg-zxRedDimmed toppy:bg-toppyGrey1"
        onClick={useDispatchActionCallback(closeMenuThunk, "controlOptions")}
      />
      <Dialog fullScreen class={optionsDialogClasses} dialogId="controlOptions">
        <DialogTitleBar
          dialogId="controlOptions"
          path={["Options", "Controls"]}
          class={titleBarClasses}
        />
        <div class={optionsMenuScrollClasses}>
          <MenuItems class={`${controlOptionsMenuItemsClass} w-full`}>
            <InputDirectionModeMenuItem />
            {inputDirectionMode !== "4-way" && showAll && (
              <ScreenRelativeControlMenuItem />
            )}
            <OnScreenControlsMenuItem />

            {showAll && (
              <>
                <PresetMenuItem />
                <h1 class="text-midRed zx:text-zxBlue toppy:text-toppyPink2 mt-1 block col-span-3 text-center uppercase">
                  <span class="text-double-height">Select the Keys</span>
                </h1>
              </>
            )}
          </MenuItems>

          {showAll ?
            <>
              <MenuItems
                // normally on mobile, menu items are double-height, but select the keys
                // is dense and won't be commonly seen on mobile, so to keep it under control
                // it is forced to single height for now
                class={`${controlOptionsMenuItemsClass} !sprites-normal-height`}
              >
                <SelectTheKeysMenuItems />
              </MenuItems>
            </>
          : <>
              <ExpandToShowAll showAll={() => setExpanded(true)} />
            </>
          }
        </div>
        <SelectKeysMenuFooter />
      </Dialog>
    </DialogPortal>
  );
};

/** default export for preact/compat lazy() */
export default ControlOptionsDialog;
