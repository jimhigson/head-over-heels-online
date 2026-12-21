import { selectBooleanUserSetting } from "../../store/slices/gameMenus/gameMenusSelectors";
import { store } from "../../store/store";
import { audioCtx } from "../audioCtx";
import type { ItemSoundRenderContext } from "../ItemSoundRenderContext";
import type { ItemSoundRenderer } from "../ItemSoundRenderer";
import { createAudioNode } from "../soundUtils/createAudioNode";

export class SwitchSoundRenderer implements ItemSoundRenderer<"switch"> {
  public readonly output: GainNode = audioCtx.createGain();

  // add the walking buffer sources to here to play them
  #channelNode: GainNode = audioCtx.createGain();

  #currentIsOn: boolean | undefined = undefined;

  readonly renderContext: ItemSoundRenderContext<"switch">;

  constructor(renderContext: ItemSoundRenderContext<"switch">) {
    this.renderContext = renderContext;
    this.#channelNode.connect(this.output);
  }

  tick() {
    const {
      renderContext: {
        item: {
          state: { isOn: stateIsOn },
          config: switchConfig,
        },
      },
    } = this;

    const isOn =
      switchConfig.type === "in-store" ?
        selectBooleanUserSetting(
          store.getState().userSettings,
          switchConfig.path,
        )
      : stateIsOn;

    if (this.#currentIsOn !== undefined && this.#currentIsOn !== isOn) {
      createAudioNode(store.getState(), {
        soundId: "switchClick",
        playbackRate: isOn ? 1.05 : 0.95,
        connectTo: this.#channelNode,
      });
    }
    this.#currentIsOn = isOn;
  }

  destroy(): void {}
}
