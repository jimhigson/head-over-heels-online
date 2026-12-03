import type { TextureTailwindClass } from "../../../../../../sprites/spritesheet/spritesheetData/TextureTailwindClass";
import {
  useInputDirectionMode,
  useInputDirectionModeSetting,
} from "../../../../../../store/slices/gameMenus/gameMenusSelectors";
import {
  type InputDirectionMode,
  inputDirectionModeSettings,
  nextInputDirectionMode,
} from "../../../../../../store/slices/userSettings/userSettingsSlice";
import { useDispatchActionCallback } from "../../../../../../store/useDispatchActionCallback";
import { SwitchN } from "../../../../../../ui/Switch";
import { BlockyMarkdown } from "../../../../BlockyMarkdown";
import {
  optionsHintMarkdownClassname,
  spriteLeaderClasses,
} from "../../../dialogClasses";
import { MenuItem } from "../../MenuItem";

const directions4HintMarkdown =
  "**4-way**: True to the 1987 original - move in 4 directions";
const directions8HintMarkdown =
  "**8-way**: New for the remake - *diagonal* movement";
const analogueDirectionsHintMarkdown =
  "**Analogue**: Move in *any* direction with analogue stick";
const autoDirectionsHintMarkdown = (inputDirectionMode: InputDirectionMode) =>
  `**Auto**: 8-way for touch controls, otherwise analogue - *currently ${inputDirectionMode}*`;

export const InputDirectionModeMenuItem = () => {
  const inputDirectionModeSetting = useInputDirectionModeSetting();
  const inputDirectionMode = useInputDirectionMode();
  return (
    <MenuItem
      id="analogueControl"
      label="Directions"
      leader={
        <span
          class={`${spriteLeaderClasses} ${"texture-joystick_whole" satisfies TextureTailwindClass} sprites-normal-height`}
        />
      }
      valueElement={
        <SwitchN
          class="ml-auto"
          values={inputDirectionModeSettings}
          valueLabels={["auto", "4-way", "8-way", "anlg"]}
          value={inputDirectionModeSetting}
        />
      }
      onSelect={useDispatchActionCallback(nextInputDirectionMode)}
      verticalAlignItemsCentre
      doubleHeight
      hint={
        <BlockyMarkdown
          class={optionsHintMarkdownClassname}
          markdown={
            inputDirectionModeSetting === "auto" ?
              autoDirectionsHintMarkdown(inputDirectionMode)
            : inputDirectionModeSetting === "analogue" ?
              analogueDirectionsHintMarkdown
            : inputDirectionModeSetting === "8-way" ?
              directions8HintMarkdown
            : directions4HintMarkdown
          }
        />
      }
    />
  );
};
