import { store } from "../../store/store";
import { audioCtx } from "../audioCtx";
import type { ItemSoundRenderContext } from "../ItemSoundRenderContext";
import type { ItemSoundRenderer } from "../ItemSoundRenderer";
import { createAudioNode } from "../soundUtils/createAudioNode";

export class FiredDoughnutSoundRenderer implements ItemSoundRenderer<"firedDoughnut"> {
  public readonly output: GainNode = audioCtx.createGain();

  readonly renderContext: ItemSoundRenderContext<"firedDoughnut">;

  constructor(renderContext: ItemSoundRenderContext<"firedDoughnut">) {
    this.renderContext = renderContext;
    createAudioNode(store.getState(), {
      soundId: "hooter",
      connectTo: this.output,
    });
  }

  tick() {}

  destroy(): void {}
}
