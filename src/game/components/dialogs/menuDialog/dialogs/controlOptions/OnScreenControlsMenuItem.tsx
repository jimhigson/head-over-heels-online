import {
  useOnScreenControlsSetting,
  useShouldRenderOnScreenControls,
} from "../../../../../../store/slices/gameMenus/gameMenusSelectors";
import {
  onScreenControlsSettings,
  setOnScreenControls,
} from "../../../../../../store/slices/userSettings/userSettingsSlice";
import { useDispatchActionCallback } from "../../../../../../store/useDispatchActionCallback";
import { SwitchN } from "../../../../../../ui/Switch";
import { BlockyMarkdown } from "../../../../BlockyMarkdown";
import { optionsHintMarkdownClassname } from "../../../dialogClasses";
import { MenuItem } from "../../MenuItem";

const autoHintMarkdown = (shown: boolean) =>
  `**Auto**: on for phones and tablets, off when a gamepad is connected - *currently ${shown ? "on" : "off"}*`;
const onHintMarkdown =
  "**On**: on-screen controls for mobile, tablet, or any device with a touch-screen";
const offHintMarkdown = "**Off**: for phones paired with gamepads or keyboards";

export const OnScreenControlsMenuItem = () => {
  const onScreenControlsSetting = useOnScreenControlsSetting();
  const shouldRenderOnScreenControls = useShouldRenderOnScreenControls();
  return (
    <MenuItem
      doubleHeight
      id="onScreenControls"
      label={<span class="text-multi-line mobile:w-max">Touch controls</span>}
      valueElement={
        <SwitchN
          class="ml-auto"
          values={onScreenControlsSettings}
          value={onScreenControlsSetting}
        />
      }
      onSelect={useDispatchActionCallback(setOnScreenControls, undefined)}
      verticalAlignItemsCentre
      hint={
        <BlockyMarkdown
          class={optionsHintMarkdownClassname}
          markdown={
            onScreenControlsSetting === "auto" ?
              autoHintMarkdown(shouldRenderOnScreenControls)
            : onScreenControlsSetting === "on" ?
              onHintMarkdown
            : offHintMarkdown
          }
        />
      }
    />
  );
};
