import { Color, type ColorSource, Container, Graphics } from "pixi.js";

import type { ItemInPlayType } from "../../../../model/itemInPlay/ItemInPlay";
import { selectShowBoundingBoxTypesSet } from "../../../../store/slices/gameMenus/gameMenusSelectors";
import { store } from "../../../../store/store";
import { nearestQuarterAngle } from "../../../../utils/vectors/cameraAngleVectors";
import type { Aabb, Xy } from "../../../../utils/vectors/vectors";
import type { ItemRenderContext } from "../../ItemRenderContexts";
import { projectWorldXyzToScreenXy } from "../../projections";
import { TextContainer } from "../../text/TextContainer";
import type { ItemChainPixiRenderer } from "./ItemPixiRenderer";

const bbColorForType = (type: ItemInPlayType): string => {
  switch (type) {
    // players
    case "head":
      return "#0091FF";
    case "heels":
      return "#F200FF";
    case "headOverHeels":
      return "#FFB800";

    // structural / static geometry
    case "wall":
      return "#9B9B9B";
    case "floor":
      return "#EFB06D";
    case "block":
      return "#FFFFFF";
    case "doorFrame":
      return "#FF8000";
    case "doorLegs":
      return "#004ECC";

    // deadly / hazardous
    case "deadlyBlock":
      return "#FF2040";
    case "moveableDeadly":
      return "#D01030";
    case "slidingDeadly":
      return "#FF4060";
    case "spikes":
      return "#E00050";

    // enemies
    case "bubbleRobot":
    case "computerBot":
    case "cyberman":
    case "dalek":
    case "elephant":
    case "elephantHead":
    case "emperor":
    case "emperorsGuardian":
    case "helicopterBug":
    case "homingBot":
    case "monkey":
    case "skiHead":
    case "turtle":
      return "#FF6020";
    case "charles":
      return "#FF4500";
    case "hushPuppy":
      return "#E05820";

    // moveable / interactive blocks
    case "portableBlock":
      return "#CDA040";
    case "pushableBlock":
      return "#A08030";
    case "slidingBlock":
      return "#D4A850";

    // transport / movement
    case "portal":
      return "#FF00FF";
    case "teleporter":
      return "#CAEFFE";
    case "portableTeleporter":
      return "#AA66FF";
    case "lift":
      return "#4488FF";
    case "conveyor":
      return "#2266DD";
    case "spring":
      return "#00BBFF";

    // pickups & rewards
    case "pickup":
      return "#00C4FF";
    case "sceneryCrown":
      return "#FFD700";

    // switches & triggers
    case "switch":
      return "#CCDD00";
    case "button":
      return "#AACC00";
    case "joystick":
      return "#DDEE22";
    case "timer":
      return "#EEDD00";

    // lamps, mirrors and light:
    case "lamp":
      return "#FFF080";
    case "mirror":
      return "#C0E8FF";
    case "lightBeam":
      return "#FFFFC0";

    // emitters & projectiles
    case "emitter":
      return "#00FFFF";
    case "firedDoughnut":
      return "#00DDAA";
    case "bubbles":
      return "#88EEFF";

    // platforms
    case "movingPlatform":
      return "#20B0A0";

    // barriers & blockers
    case "barrier":
      return "#A0A0C0";
    case "blocker":
      return "#973BFF";
    case "outOfBounds":
      return "#606060";
    case "stopAutowalk":
      return "#FF8080";

    // visual effects / non-physical
    case "particle":
      return "#DD88FF";
    case "editorGhost":
      return "#CCCCCC";
    case "floatingText":
      return "#8000FF";
    case "soundEffect":
      return "#B060D0";
    case "sceneryPlayer":
      return "#FFB060";

    // misc
    case "ball":
      return "#FF9944";
    default:
      return type satisfies never;
  }
};

/** which single face of the box to faintly shade in, if any */
type ShadeFace = "bottom" | "none" | "top";

const addCuboidPathsToGraphics = (
  cuboid: Aabb,
  graphics: Graphics,
  cameraQuarterAngle: Xy,
  shadeFace: ShadeFace = "none",
  color?: ColorSource,
) => {
  const bottomFace = [
    projectWorldXyzToScreenXy({}, cameraQuarterAngle),
    projectWorldXyzToScreenXy({ x: cuboid.x }, cameraQuarterAngle),
    projectWorldXyzToScreenXy({ x: cuboid.x, y: cuboid.y }, cameraQuarterAngle),
    projectWorldXyzToScreenXy({ y: cuboid.y }, cameraQuarterAngle),
  ];
  const topFace = [
    projectWorldXyzToScreenXy({ z: cuboid.z }, cameraQuarterAngle),
    projectWorldXyzToScreenXy({ x: cuboid.x, z: cuboid.z }, cameraQuarterAngle),
    projectWorldXyzToScreenXy(
      { x: cuboid.x, y: cuboid.y, z: cuboid.z },
      cameraQuarterAngle,
    ),
    projectWorldXyzToScreenXy({ y: cuboid.y, z: cuboid.z }, cameraQuarterAngle),
  ];

  // faintly shade one face - the footprint (bottom) or the top - in the box's
  // own colour:
  if (shadeFace !== "none" && color !== undefined) {
    graphics
      .poly(shadeFace === "top" ? topFace : bottomFace)
      .fill({ color, alpha: 0.5 });
  }

  graphics
    // bottom:
    .poly(bottomFace)
    // right:
    .poly([
      projectWorldXyzToScreenXy({}, cameraQuarterAngle),
      projectWorldXyzToScreenXy({ z: cuboid.z }, cameraQuarterAngle),
      projectWorldXyzToScreenXy(
        { y: cuboid.y, z: cuboid.z },
        cameraQuarterAngle,
      ),
      projectWorldXyzToScreenXy({ y: cuboid.y }, cameraQuarterAngle),
    ])
    // left:
    .poly([
      projectWorldXyzToScreenXy({ x: cuboid.x }, cameraQuarterAngle),
      projectWorldXyzToScreenXy(
        { x: cuboid.x, z: cuboid.z },
        cameraQuarterAngle,
      ),
      projectWorldXyzToScreenXy(cuboid, cameraQuarterAngle),
      projectWorldXyzToScreenXy(
        { x: cuboid.x, y: cuboid.y },
        cameraQuarterAngle,
      ),
    ])
    // top:
    .poly(topFace);
};

const bbLineWidth = 0.66;

const renderBB = (
  aabb: Aabb,
  color: ColorSource,
  cameraQuarterAngle: Xy,
  lineWidth = bbLineWidth,
  shadeFace: ShadeFace = "none",
) => {
  const graphics = new Graphics();
  addCuboidPathsToGraphics(
    aabb,
    graphics,
    cameraQuarterAngle,
    shadeFace,
    color,
  );

  graphics.stroke({
    width: lineWidth,
    color,
    alpha: 1,
  });

  graphics.eventMode = "static";
  graphics.on("pointerenter", () => {
    graphics.fill({ color, alpha: 0.5 });
  });
  graphics.on("pointerleave", () => {
    graphics.clear();
    addCuboidPathsToGraphics(aabb, graphics, cameraQuarterAngle, "none", color);

    graphics.stroke({
      width: lineWidth,
      color,
      alpha: 1,
    });
  });

  return graphics;
};

export class ItemBoundingBoxRenderer<
  T extends ItemInPlayType,
> implements ItemChainPixiRenderer<T> {
  #container: Container;
  #shown = false;
  /**
   * the dimensions last drawn, so the overlay can be redrawn when an item's
   * bounding box changes size (eg light beams). Position changes replace the
   * box object without resizing it, so the three d-fields are compared, not
   * the reference
   */
  #lastRenderedSize: Aabb | undefined;
  /**
   * the camera angle last drawn, so the overlay redraws on rotation: the box shape and the
   * renderAabb's offset are both projected with the angle, and renderAabbOffset is re-derived
   * per angle too - none of which changes the item's aabb reference
   */
  #lastRenderedCameraAngle: undefined | Xy;

  readonly renderContext: ItemRenderContext<T>;

  constructor(renderContext: ItemRenderContext<T>) {
    this.renderContext = renderContext;
    this.#container = new Container({
      label: `ItemBoundingBoxRenderer ${renderContext.item.id}`,
    });
  }

  /** (re)build the overlay graphics for the item's current bounding box */
  #draw() {
    this.#container.removeChildren();
    this.#container.removeAllListeners();

    const { item } = this.renderContext;
    const { cameraAngle } = this.renderContext.general;
    const cameraQuarterAngle = nearestQuarterAngle(cameraAngle);
    const color = bbColorForType(item.type);

    // the box draws every corner at its true projected position (project(worldCorner)
    // via the inherited container transform), so boxes stay consistent with each
    // other at all angles - and coincide with sprites, which are anchored at their
    // footprint's near corner (see footprintNearCornerXY):

    if (item.type === "portal") {
      const relativePointScreenXy = projectWorldXyzToScreenXy(
        item.config.relativePoint,
        cameraQuarterAngle,
      );
      this.#container.addChild(
        new Graphics()
          .circle(relativePointScreenXy.x, relativePointScreenXy.y, 5)
          .stroke(color),
      );
      this.#container.addChild(
        new Graphics()
          .circle(relativePointScreenXy.x, relativePointScreenXy.y, 2)
          .fill(color),
      );
    }

    this.#container.addChild(
      new Graphics({ label: "objectOrigin" }).circle(0, 0, 2).fill(color),
    );
    const { box } = item.state;
    const physicalSize: Aabb = { x: box.xd, y: box.yd, z: box.zd };
    this.#container.addChild(
      renderBB(
        physicalSize,
        color,
        cameraQuarterAngle,
        undefined,
        item.type === "floor" ? "top" : "bottom",
      ),
    );
    const renderBox = this.renderContext.renderBoxes.get(item);
    if (renderBox) {
      const renderAabbGraphics = renderBB(
        renderBox.renderAabb,
        color,
        cameraQuarterAngle,
        bbLineWidth / 2,
      );
      if (renderBox.renderAabbOffset) {
        const offset = projectWorldXyzToScreenXy(
          renderBox.renderAabbOffset,
          cameraQuarterAngle,
        );
        renderAabbGraphics.position.set(offset.x, offset.y);
        renderAabbGraphics.circle(0, 0, 2).fill(color);
      }
      this.#container.addChild(renderAabbGraphics);
    }

    this.#container.eventMode = "static";
    // the game's own sprite-font (TextContainer), not pixi's Text: this is
    // the only Text usage in the game/editor, so avoiding it lets the
    // bundler tree-shake all of pixi's text rendering away
    let textNode: Container | undefined;
    this.#container.on("pointerenter", () => {
      if (textNode !== undefined) {
        return;
      }
      const { pixiRenderer, spritesheets } = this.renderContext.general;
      const lines = [
        `${item.id} ${item.type}`,
        `at (${item.state.box.x}, ${item.state.box.y}, ${item.state.box.z})`,
        `size (${item.state.box.xd}, ${item.state.box.yd}, ${item.state.box.zd})`,
      ];
      textNode = new Container({ label: "bbHoverInfo" });
      for (const [i, line] of lines.entries()) {
        textNode.addChild(
          new TextContainer({
            pixiRenderer,
            resolution: spritesheets.spritesheetSmoothUpscale,
            text: line,
            colour: new Color(color),
            y: i * 10,
            outline: true,
          }),
        );
      }
      this.#container.addChild(textNode);
    });
    this.#container.on("pointerleave", () => {
      if (textNode === undefined) {
        return;
      }
      this.#container.removeChild(textNode);
      textNode = undefined;
    });

    this.#lastRenderedSize = physicalSize;
    this.#lastRenderedCameraAngle = cameraQuarterAngle;
  }

  #show() {
    this.#draw();
    // the box draws its corners at the item's true projected origin, so it must not inherit
    // the near-corner offset applied to the item's sprites: parent it to the item position
    // container (outside the offset) rather than leaving it nested in the offset container:
    this.renderContext.itemPositionContainer?.addChild(this.#container);
    this.renderContext.frontLayer.attach(this.#container);
    this.#shown = true;
  }

  #clear() {
    this.#shown = false;
    this.#container.removeChildren();
    this.#container.removeAllListeners();
    this.renderContext.frontLayer.detach(this.#container);
  }

  tick() {
    const shouldShow = selectShowBoundingBoxTypesSet(store.getState()).has(
      this.renderContext.item.type,
    );

    if (shouldShow !== this.#shown) {
      if (shouldShow) {
        this.#show();
      } else {
        this.#clear();
      }
      return;
    }

    // already showing: redraw if the bounding box changed size or the
    // camera rotated (the box shape and the renderAabb offset are camera-dependent)
    const cameraQuarterAngle = nearestQuarterAngle(
      this.renderContext.general.cameraAngle,
    );
    const { box } = this.renderContext.item.state;
    if (
      shouldShow &&
      (this.#lastRenderedSize === undefined ||
        box.xd !== this.#lastRenderedSize.x ||
        box.yd !== this.#lastRenderedSize.y ||
        box.zd !== this.#lastRenderedSize.z ||
        cameraQuarterAngle.x !== this.#lastRenderedCameraAngle?.x ||
        cameraQuarterAngle.y !== this.#lastRenderedCameraAngle?.y)
    ) {
      this.#draw();
    }
  }

  destroy(): void {
    this.#container.destroy({ children: true });
  }
  get output() {
    return this.#container;
  }
}
