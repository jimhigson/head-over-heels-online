import type { Container } from "pixi.js";

import type { PlayableItem } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { RoomState } from "../../../model/RoomState";
import type { Xy } from "../../../utils/vectors/vectors";
import type { BooleanAction } from "../../input/actions";
import type { InputStateTrackerInterface } from "../../input/InputStateTracker";
import type { Appearance } from "../appearance/Appearance";
import { AppearanceRenderer } from "../appearance/AppearanceRenderer";
import type { FilterCache } from "../filters/FilterCache";
import type { GeneralRenderContext } from "../room/RoomRenderContexts";

export type ButtonId =
  | "carry"
  | "carryAndJump"
  | "fire"
  | "jump"
  | "map"
  | "menu"
  | "rotateAnticlockwise"
  | "rotateClockwise";

type Button<Which extends ButtonId = ButtonId> = {
  id: string;
  which: Which;
  actions: BooleanAction[];
};

export type ButtonRenderContext<BT extends ButtonId, RoomId extends string> = {
  button: Button<BT>;
  inputStateTracker: InputStateTrackerInterface;
  general: GeneralRenderContext<RoomId>;
  /** for buttons that render items, eg the carried item on the carry button */
  filterCache: FilterCache;
};

export type ButtonTickContext = {
  room: RoomState<string, string>;
  currentPlayable: PlayableItem | undefined;
  screenSize: Xy;
  /** Delta time in milliseconds since last tick */
  deltaMS: number;
  hovered?: boolean;
};

export type ButtonAppearance<
  BT extends ButtonId,
  RoomId extends string,
  RP extends object,
  TContainer extends Container,
> = Appearance<
  ButtonRenderContext<BT, RoomId>,
  ButtonTickContext,
  RP,
  TContainer
>;

export const textYForButtonCentre = -11;

export class HudButtonRenderer<
  BT extends ButtonId,
  RoomId extends string,
  RP extends object,
  TContainer extends Container,
> extends AppearanceRenderer<
  ButtonRenderContext<BT, RoomId>,
  ButtonTickContext,
  RP,
  TContainer
> {
  hovered = false;

  constructor(
    renderContext: ButtonRenderContext<BT, RoomId>,
    // the room id type comes from the render context, not the appearance:
    appearance: ButtonAppearance<BT, NoInfer<RoomId>, RP, TContainer>,
    listenForHover = false,
  ) {
    super(renderContext, appearance);
    if (listenForHover) {
      this.output.eventMode = "static";
      this.output.cursor = "pointer";
      this.output.on("pointerover", () => {
        this.hovered = true;
      });
      this.output.on("pointerout", () => {
        this.hovered = false;
      });
    }
  }
}
