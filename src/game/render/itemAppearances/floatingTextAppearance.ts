import { type Color, Container } from "pixi.js";

import { spritesheetPixiPalettes } from "../../../sprites/palette/spritesheetPixiPalettes";
import type { AppSpritesheet } from "../../../sprites/spritesheet/AppSpritesheet";
import type { SpritesheetMetadata } from "../../../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { getAmbientSwoppedColour } from "../../../utils/palette/palette";
import {
  blockSizePx,
  moveSpeedPixPerMs,
} from "../../physics/mechanicsConstants";
import { TextContainer } from "../text/TextContainer";
import type { ItemAppearance } from "./ItemAppearance";

const floatingTextRiseSpeedPxPerMs = moveSpeedPixPerMs.floatingText;
const lineHeightPx = 12;

/** above this height, lines are hidden */
const maxLineHeight = blockSizePx.z * 3;

const buildFadeOrder = <PaletteColourName extends string>(
  spritesheetMeta: SpritesheetMetadata<PaletteColourName>,
  spritesheet: AppSpritesheet,
): Color[] => {
  const lightening = spritesheetMeta.floatingTextGradient.map((name) =>
    getAmbientSwoppedColour<string>(
      spritesheetPixiPalettes[spritesheetMeta.name].basic,
      name,
      spritesheet.ambient,
    ),
  );
  const peakColour = lightening[lightening.length - 1];
  return [
    ...lightening,
    ...new Array<Color>(20).fill(peakColour),
    ...lightening.toReversed(),
  ];
};

type FloatingTextRenderProps = {
  fadeOrder: Color[];
};

export const floatingTextAppearance: ItemAppearance<
  "floatingText",
  FloatingTextRenderProps
> = ({
  renderContext: {
    item: {
      config: { textLines, appearanceRoomTime = 0, sway },
    },
    room: { roomTime },
    general: { spritesheets, spritesheetMeta, pixiRenderer },
    frontLayer,
  },
  currentRendering,
}) => {
  // cache the fade order on renderProps between frames — the result only
  // changes when the current-room spritesheet variant is rebuilt, at which
  // point the room renderer itself is recreated (taking its renderProps with it)
  const fadeOrder =
    currentRendering ?
      currentRendering.renderProps.fadeOrder
    : buildFadeOrder(spritesheetMeta, spritesheets.spritesheetForCurrentRoom);
  const previousRendering = currentRendering?.output;
  let mainContainer: Container<TextContainer>;

  const age = roomTime - appearanceRoomTime;

  const itemRenderHeight = age * floatingTextRiseSpeedPxPerMs;

  if (previousRendering === undefined) {
    mainContainer = new Container<TextContainer>();
    frontLayer?.attach(mainContainer);

    // add all lines early, even if some will be hidden right away:
    for (let i = 0; i < textLines.length; i++) {
      const textLine = textLines[i];
      const lineContainer = new TextContainer({
        pixiRenderer,
        resolution: spritesheets.spritesheetSmoothUpscale,
        y: i * lineHeightPx,
        outline: true,
        text: textLine,
      });
      mainContainer.addChild(lineContainer);
    }
  } else {
    mainContainer = previousRendering as Container<TextContainer>;
  }

  let anyVisible = false;
  // set line colours/visibility (every frame):
  for (let i = 0; i < textLines.length; i++) {
    const lineContainer = mainContainer.children[i];

    const lineHeight = itemRenderHeight + i * -lineHeightPx;

    const visible = lineHeight > 0 && lineHeight < maxLineHeight;

    lineContainer.visible = visible;
    anyVisible ||= visible;

    if (visible && sway) {
      lineContainer.x = Math.sin(lineHeight * 0.3) * 4;
    }

    if (visible) {
      const colourIndex = Math.floor(
        (lineHeight / maxLineHeight) * fadeOrder.length,
      );
      lineContainer.colour = fadeOrder[colourIndex];
    }
  }

  // pixi crashes sometimes if we destroy renderers and there are filters
  // in render layers (???) - this can be avoided by making the container
  // not visible when it isn't needed - this means it will be invisible when
  // it its renderer is destroyed/removed
  mainContainer.visible = anyVisible;

  mainContainer.y = -itemRenderHeight;

  // the container is changed in place, so only the first render is new:
  return currentRendering === undefined ?
      { output: mainContainer, renderProps: { fadeOrder } }
    : "no-update";
};
