import { shadowFullBlock } from "../render/shadows/shadowCastTextures";
import { DisabledMixin } from "./DisabledMixin";
import { ItemBehaviour } from "./ItemBehaviour";
import { TeleporterMixin } from "./TeleporterMixin";

export class TeleporterBehaviour extends TeleporterMixin(
  DisabledMixin(ItemBehaviour),
) {
  constructor() {
    super({
      shadowCastTexture: shadowFullBlock,
      isCuboidWarped: true,
    });
  }
}
