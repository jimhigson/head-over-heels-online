import type { SwitchConfig } from "../../../model/json/SwitchConfig";
import { variantTextureId } from "../../../sprites/spritesheet/variantTextureId";
import { selectBooleanUserSetting } from "../../../store/slices/gameMenus/gameMenusSelectors";
import { store } from "../../../store/store";
import { createSprite } from "../createSprite";
import type { ItemAppearance } from "./ItemAppearance";

type SwitchRenderProps = {
  isOn: boolean;
  disabled: boolean;
};

const isOnFromStore = (
  switchConfig: Extract<SwitchConfig<string, string>, { type: "in-store" }>,
): boolean => {
  const { userSettings } = store.getState();

  try {
    return selectBooleanUserSetting(userSettings, switchConfig.path);
  } catch (e) {
    throw new Error(
      `Error getting switch setting from store for switch with path "${switchConfig.path}"\n
while store has: ${JSON.stringify(userSettings, null, 2)}`,
      { cause: e },
    );
  }
};

export const switchAppearance: ItemAppearance<"switch", SwitchRenderProps> = ({
  renderContext: {
    isReflection,
    item: {
      state: { isOn: stateIsOn, disabled },
      config: switchConfig,
    },
    general: { spritesheets },
  },
  currentRendering,
}) => {
  const currentlyRenderedProps = currentRendering?.renderProps;

  // for store switches, ignore the switch's own state and read from the store:
  const isOn =
    switchConfig.type === "in-store" ? isOnFromStore(switchConfig) : stateIsOn;

  const render =
    currentlyRenderedProps === undefined ||
    isOn !== currentlyRenderedProps.isOn ||
    disabled !== currentlyRenderedProps.disabled;

  if (!render) {
    return "no-update";
  }

  return {
    output: createSprite({
      textureId: variantTextureId(
        `switch.${isOn}`,
        isReflection,
        false,
        disabled,
        false,
      ),
      spritesheet: spritesheets.spritesheetForCurrentRoom,
    }),
    renderProps: { isOn, disabled },
  };
};
