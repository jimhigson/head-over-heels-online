import { type Color, Container, type Filter } from "pixi.js";

import type { ItemInPlayType } from "../../../../model/itemInPlay/ItemInPlay";
import { isInRoomModifierItem } from "../../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import { roomItemsIterable } from "../../../../model/roomItemsInPlayIterators";
import { effectPixiColour } from "../../../../sprites/palette/pixiPalette";
import { spritesheetPixiPalettes } from "../../../../sprites/palette/spritesheetPixiPalettes";
import { getAmbientSwoppedColour } from "../../../../utils/palette/palette";
import { OneColourFilter } from "../../filters/OneColourFilter";
import { OutlineFilter } from "../../filters/OutlineFilter";
import type {
  ItemRenderContext,
  ItemTickContext,
} from "../../ItemRenderContexts";
import {
  zxSpectrumPixiColor,
  zxSpectrumPixiColors,
} from "../../palette/zxSpectrumPixiColours";
import type { DecorateItemRenderer } from "./DecorateItemRenderer";
import type { ItemChainPixiRenderer } from "./ItemPixiRenderer";

const flashDurationMs = 75;

class ItemFlashOnSwitchedRenderer<
  T extends ItemInPlayType,
> implements ItemChainPixiRenderer<T> {
  public readonly output: Container = new Container({
    label: "ItemFlashOnSwitchedRenderer",
  });

  #colourFilters: Record<`${boolean}`, Filter>;
  #outlineFilter: Filter;

  readonly renderContext: ItemRenderContext<T>;
  #childRenderer: ItemChainPixiRenderer<T>;

  constructor(
    renderContext: ItemRenderContext<T>,
    childRenderer: ItemChainPixiRenderer<T>,
  ) {
    this.renderContext = renderContext;
    this.#childRenderer = childRenderer;
    this.output.addChild(childRenderer.output);

    const { spritesheets, spritesheetMeta } = renderContext.general;
    const { color: roomColor } = renderContext.room;

    const useDim = roomColor.shade === "dimmed";

    let onColour: Color;
    let offColour: Color;
    if (spritesheetMeta.isUncolourisedOf !== undefined) {
      // Speccy is two-tone - either room colour or black:
      onColour = zxSpectrumPixiColor(roomColor);
      offColour = zxSpectrumPixiColors.black;
    } else {
      onColour = effectPixiColour(spritesheetMeta, useDim, "true");
      offColour = effectPixiColour(spritesheetMeta, useDim, "false");
    }

    // shared via the room renderer's filter cache (one of each per colour
    // serves every switch-modified item in the room), so flashing is applied
    // by attaching/detaching them, never by mutating the filters:
    const { filterCache } = renderContext;
    this.#colourFilters = {
      true: filterCache.getOrInsertComputed(
        `oneColour(${onColour.toHex()})`,
        () => new OneColourFilter(onColour),
      ),
      false: filterCache.getOrInsertComputed(
        `oneColour(${offColour.toHex()})`,
        () => new OneColourFilter(offColour),
      ),
    };

    const outlineColour =
      spritesheetMeta.isUncolourisedOf !== undefined ?
        zxSpectrumPixiColors.black
      : getAmbientSwoppedColour<string>(
          spritesheetPixiPalettes[spritesheetMeta.name].basic,
          spritesheetMeta.effectColours.outline,
          spritesheets.spritesheetForCurrentRoom.ambient,
        );
    this.#outlineFilter = filterCache.getOrInsertComputed(
      `outline(${outlineColour.toHex()})`,
      () => new OutlineFilter({ color: outlineColour }),
    );
  }

  /**
   * the flash shown: for the controller turning on ("true") or off ("false"),
   * or none
   */
  #appliedFlash: "none" | `${boolean}` = "none";

  tick(tickContext: ItemTickContext) {
    const {
      renderContext: {
        item: {
          state: { switchedAtRoomTime, controllerTurnedOn },
        },
        room: { roomTime },
      },
    } = this;

    const isFlashing = roomTime - switchedAtRoomTime < flashDurationMs;
    const flash: "none" | `${boolean}` =
      !isFlashing ? "none" : `${controllerTurnedOn ?? false}`;

    if (flash !== this.#appliedFlash) {
      this.output.filters =
        flash === "none" ?
          []
        : [this.#colourFilters[flash], this.#outlineFilter];
      this.#appliedFlash = flash;
    }

    this.#childRenderer.tick(tickContext);
  }

  destroy(): void {
    this.output.destroy();
    this.#childRenderer.destroy();
  }
}

export const flashOnSwitchedDecorateItemRenderer: DecorateItemRenderer = (
  itemRenderContext,
  childRenderer,
) => {
  const {
    item,
    room: { items },
  } = itemRenderContext;

  // check if this item is modified by any switch etc in the room:
  const isModifiedItem = roomItemsIterable(items)
    .filter((roomItem) => isInRoomModifierItem(roomItem))
    .some(({ config: { modifies } }) => {
      return modifies.some((m) =>
        m.targets === undefined ?
          m.expectType === item.type
        : m.targets.includes(item.id),
      );
    });

  if (isModifiedItem) {
    return new ItemFlashOnSwitchedRenderer(itemRenderContext, childRenderer);
  }
  return childRenderer;
};
