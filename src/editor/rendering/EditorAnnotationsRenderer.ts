import { type Color, Container } from "pixi.js";

import { OutlineFilter } from "../../game/render/filters/OutlineFilter";
import { RevertColouriseFilter } from "../../game/render/filters/RevertColouriseFilter";
import { noFilters } from "../../game/render/filters/standardFilters";
import type { DecorateItemMaybeRenderer } from "../../game/render/item/itemRender/DecorateItemRenderer";
import type { ItemChainPixiRenderer } from "../../game/render/item/itemRender/ItemPixiRenderer";
import type {
  ItemRenderContext,
  ItemTickContext,
} from "../../game/render/ItemRenderContexts";
import { TextContainer } from "../../game/render/text/TextContainer";
import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import { isControllerJsonItem } from "../../model/json/ControllerJsonItem";
import { getControlledItemIdsForControllerItem } from "../../model/json/getControlledItemIdsForControllerItem";
import { getTypeOrValue } from "../../model/json/getTypeOrValue";
import { exitGameRoomId } from "../../model/json/ItemConfigMap";
import type {
  JsonLocomotion,
  WakesOn,
} from "../../model/json/utilityJsonConfigTypes";
import { blockstackPixiPalettes } from "../../sprites/palette/spritesheetPixiPalettes";
import { editorStore, store } from "../../store/store";
import { valuesIter } from "../../utils/entries";
import {
  type DirectionXyz4Glyph,
  directionXyz4Glyphs,
  rotationSenseGlyphs,
} from "../../utils/vectors/directionGlyphs";
import { rotateXy } from "../../utils/vectors/rotateXy";
import {
  isNegativeSideXy,
  nonZeroVectorClosestDirectionXy4,
  type Xy,
} from "../../utils/vectors/vectors";
import { type EditorColour, editorColours } from "../editorColours";
import type {
  EditorItemInPlayUnion,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
  EditorUnionOfAllItemInPlayTypes,
} from "../editorTypes";
import { editorUiScale } from "../editorUiScale";
import type { TargetsTool, Tool } from "../RoomEditingArea/interactivity/Tool";
import type { EditorViewport } from "../RoomEditingArea/viewport/EditorViewport";
import {
  selectOpenRoomSelection,
  selectTargetsToolTargetedIds,
  selectTool,
  setClickableAnnotationHovered,
} from "../slice/levelEditorSlice";
import type { OpenRoomId } from "../slice/OpenRoom";
import { maybeLayoutNode } from "../slice/PaneLayout";
import type { SelectionEntry } from "../slice/SelectionEntry";
import { isTargetableByTargetsTool } from "../targetsTool/isTargetableByTargetsTool";

const editorPixiColour = (meaning: EditorColour): Color =>
  blockstackPixiPalettes.basic[editorColours[meaning]];

const monsterWakesColour = editorPixiColour("monsterWakes");

/**
 * while choosing targets, items in the targets tool's room are coloured by
 * what they are to its controllers
 */
type TargetsToolFilters = {
  untargetable: RevertColouriseFilter;
  targetable: RevertColouriseFilter;
  targeted: RevertColouriseFilter;
  controller: RevertColouriseFilter;
};

/**
 * the filters every tool has - its own version of any of them, or else the
 * shared one
 */
type AnyToolFilters = {
  selected: RevertColouriseFilter;
  hovered: OutlineFilter;
  controlHighlight: OutlineFilter;
  monsterWakes: OutlineFilter;
};

/**
 * the filters the annotations use, by the tool that uses them - "*" for the
 * shared ones. The outlines among them are owned by the editor,
 * their width tracking the viewport zoom so outlines are always one *game*
 * pixel thick - unlike the shared prebaked {@link blackOutlineFilter}, whose
 * width follows the game's global upscale
 */
type EditorFilters = {
  [ToolType in Tool["type"]]?: Partial<AnyToolFilters>;
} & {
  "*": AnyToolFilters;
  targets: TargetsToolFilters;
};

/**
 * the tool's own version of one of the filters every tool has, or the shared
 * one if it has none
 */
const filterForTool = <Name extends keyof AnyToolFilters>(
  editorFilters: EditorFilters,
  toolType: Tool["type"],
  name: Name,
): AnyToolFilters[Name] => {
  const toolFilters: Partial<AnyToolFilters> | undefined =
    editorFilters[toolType];
  return toolFilters?.[name] ?? editorFilters["*"][name];
};

const targetsToolFilter = (
  item: EditorUnionOfAllItemInPlayTypes,
  /**
   * which of its item's editor ghosts this is, if it is one - ghosts can't be
   * targeted
   */
  whichEditorGhost: SelectionEntry["whichEditorGhost"],
  tool: TargetsTool,
  /**
   * the targets tool's room
   */
  roomJson: EditorRoomJson,
  targetedIds: readonly EditorRoomItemId[],
  targetsToolFilters: TargetsToolFilters,
): RevertColouriseFilter => {
  const { jsonItemId } = item;
  if (jsonItemId === undefined || whichEditorGhost !== undefined) {
    return targetsToolFilters.untargetable;
  }
  if (tool.controllerItemIds.includes(jsonItemId)) {
    return targetsToolFilters.controller;
  }
  if (!isTargetableByTargetsTool(item, tool, roomJson)) {
    return targetsToolFilters.untargetable;
  }
  return targetedIds.includes(jsonItemId) ?
      targetsToolFilters.targeted
    : targetsToolFilters.targetable;
};

const outlineFilter = (meaning: EditorColour) =>
  new OutlineFilter({ color: editorPixiColour(meaning), width: 1 });

const recolourFilter = (meaning: EditorColour) =>
  new RevertColouriseFilter(editorPixiColour(meaning));

const makeEditorFilters = (viewport: EditorViewport): EditorFilters => {
  const filters = {
    "*": {
      selected: recolourFilter("selected"),
      hovered: outlineFilter("hovered"),
      controlHighlight: outlineFilter("controller"),
      monsterWakes: outlineFilter("monsterWakes"),
    },
    eyeDropper: {
      hovered: outlineFilter("eyeDropperHovered"),
    },
    targets: {
      untargetable: recolourFilter("untargetable"),
      targetable: recolourFilter("targetable"),
      targeted: recolourFilter("targeted"),
      controller: recolourFilter("controller"),
    },
  } satisfies EditorFilters;

  // the outline is always exactly one game pixel, aligned to the sprite's own
  // pixel grid: the filter's *resolution* tracks the inverse of the zoom, so it
  // rasterises the item at one texel per game pixel, dilates by one texel, and
  // nearest-upscales back to the screen blocky.
  // The subscription lives as long as the viewport (which lives as long as
  // the pixi app):
  const trackZoom = () => {
    const { zoom } = viewport;
    for (const toolFilters of valuesIter(filters)) {
      for (const filter of valuesIter(toolFilters)) {
        if (filter instanceof OutlineFilter) {
          filter.resolution = 1 / zoom;
          // width is in screen pixels, so one game pixel is `zoom` of them:
          filter.width = zoom;
        }
      }
    }
  };
  viewport.onChange(trackZoom);
  trackZoom();

  return filters;
};
const textAnnotationNormalColour = editorPixiColour("annotationText");
const textAnnotationErrorColour = editorPixiColour("annotationTextError");
const textClickableAnnotationHoverColour = editorPixiColour(
  "clickableAnnotationHovered",
);

/**
 * the isometric arrow glyph pointing along a cardinal direction vector, as it
 * appears on screen - give it {@link apparentDirection}, not a world direction
 */
const directionArrow = (direction: Xy): DirectionXyz4Glyph =>
  directionXyz4Glyphs[nonZeroVectorClosestDirectionXy4(direction)];

/**
 * the direction a world direction appears in on screen at the camera's angle -
 * so arrows annotating item get the direction consistent with the world rendering
 */
const apparentDirection = (worldDirection: Xy, cameraAngle: Xy): Xy =>
  rotateXy(worldDirection, cameraAngle);

const locomotionAnnotationText = (
  locomotion: JsonLocomotion,
  /**
   * the apparent start direction, as given by {@link apparentDirection}
   */
  direction: Xy,
) => {
  const { x, y } = direction;

  switch (locomotion) {
    case "back-forth":
      return (
        x > 0 ?
          "↖↘" // left
        : x < 0 ?
          "↘↖" // right
        : y > 0 ?
          "↗↙" // away
        : "↙↗" // towards
      );

    case "forwards":
      return (
        x > 0 ?
          "↖" // left
        : x < 0 ?
          "↘" // right
        : y > 0 ?
          "↗" // away
        : "↙" // towards
      );

    case "clockwise":
    case "anticlockwise":
      return rotationSenseGlyphs[locomotion];

    case "towards-analogue":
      return "➡.⬅";
  }
  // something we didn't write one for yet
  return "";
};

/** adds annotations on top of the normal item renderer, for items
 *
 * that get extra rendering in the editor:
 *    * selected item visual effect
 *    * hovered item visual effect
 *    * doors (destination and clickthrough)
 */
class EditorAnnotationsRenderer<
  T extends ItemInPlayType,
> implements ItemChainPixiRenderer<T> {
  public readonly output: Container = new Container({
    label: "EditorAnnotationsRenderer",
  });

  readonly renderContext: ItemRenderContext<T>;
  #childRenderer: ItemChainPixiRenderer<T>;
  #viewport: EditorViewport;
  #openRoomId: OpenRoomId;
  #editable: boolean;
  #onFollowLink: (roomId: EditorRoomId) => void;
  #filters: EditorFilters;
  /** text annotations, counter-scaled so they read at a constant size under zoom */
  #annotations: TextContainer[] = [];

  constructor(
    renderContext: ItemRenderContext<T>,
    childRenderer: ItemChainPixiRenderer<T>,
    viewport: EditorViewport,
    /**
     * the open room rendering the item, since hover and selection are per open room
     */
    openRoomId: OpenRoomId,
    /**
     * whether that open room is editable, or only picked from
     */
    editable: boolean,
    /**
     * a link annotation (eg a door's room) was clicked
     */
    onFollowLink: (roomId: EditorRoomId) => void,
    editorFilters: EditorFilters,
  ) {
    this.renderContext = renderContext;
    this.#childRenderer = childRenderer;
    this.#viewport = viewport;
    this.#openRoomId = openRoomId;
    this.#editable = editable;
    this.#onFollowLink = onFollowLink;
    this.#filters = editorFilters;
    this.output.addChild(childRenderer.output);

    this.#initAnnotations();
  }

  #initAnnotations() {
    const item = this.renderContext.item as unknown as EditorItemInPlayUnion<T>;
    const { cameraAngle } = this.renderContext.general;

    if (
      // only some items have wakesOn; it is undefined for others:
      getTypeOrValue((item.config as { wakesOn?: WakesOn }).wakesOn) ===
      "player-near"
    ) {
      this.#addTextAnnotation({
        annotationText: "wake",
        tint: monsterWakesColour,
        yAdj: -12,
      });
    }

    switch (item.type) {
      case "pickup":
        if (
          item.config.gives === "shield" ||
          item.config.gives === "extra-life" ||
          item.config.gives === "jumps" ||
          item.config.gives === "fast"
        ) {
          // in-game, the 'gives' of the white rabbit is not shown, but in-editor
          // let the editor know this
          const annotationText = {
            shield: "🛡",
            jumps: "♨",
            fast: "⚡",
            "extra-life": "+2",
          };

          this.#addTextAnnotation({
            annotationText: annotationText[item.config.gives],
            yAdj: -16,
          });
        }
        break;

      case "doorFrame":
        if (
          // by annotating the near part of the door, the annotation won't be
          // covered up by a closer part of the same door (render layers don't impact
          // pointer hit testing)
          item.config.part === "near"
        ) {
          const { rooms } =
            editorStore.getState().levelEditor.campaignInProgress;

          const {
            config: { toRoom, direction },
          } = item;

          if (toRoom !== exitGameRoomId) {
            const toRoomExists = !!rooms[toRoom];

            // laid out as the door appears, which depends on the camera:
            const apparentDoorDirection = apparentDirection(
              direction,
              cameraAngle,
            );
            const arrow = directionArrow(apparentDoorDirection);
            const text =
              apparentDoorDirection.y > 0 || apparentDoorDirection.x < 0 ?
                `${toRoom}${arrow}`
              : `${arrow}${toRoom}`;

            this.#addTextAnnotation({
              annotationText: text,
              yAdj: !isNegativeSideXy(apparentDoorDirection) ? -48 : 0,
              tint:
                toRoomExists ?
                  textAnnotationNormalColour
                : textAnnotationErrorColour,
              linkedRoomId: toRoomExists ? toRoom : undefined,
            });
          }
        }
        break;

      case "teleporter":
      case "portableTeleporter":
        {
          const { rooms } =
            editorStore.getState().levelEditor.campaignInProgress;

          const {
            config: { toRoom, toItemId },
          } = item;

          const toRoomExists =
            // teleporter to finish game:
            toRoom === exitGameRoomId ||
            // same room teleporter:
            toRoom === undefined ||
            !!rooms[toRoom];

          const annotationText = `➡${toRoom ?? "."}${toItemId ? `:${toItemId}` : ""}`;

          this.#addTextAnnotation({
            annotationText,
            yAdj: -12,
            tint:
              toRoomExists ?
                textAnnotationNormalColour
              : textAnnotationErrorColour,
            // a link only to another room in the campaign:
            linkedRoomId:
              (
                toRoom !== undefined &&
                toRoom !== exitGameRoomId &&
                toRoomExists
              ) ?
                toRoom
              : undefined,
          });
        }
        break;

      case "conveyor":
        {
          const {
            config: { direction },
            state: { disappearing },
          } = item;

          // a disappearing conveyor shows the disappear marker in place of its
          // direction arrow:
          this.#addTextAnnotation({
            annotationText:
              disappearing ? "*" : (
                directionArrow(apparentDirection(direction, cameraAngle))
              ),
            yAdj: -12,
          });
        }
        break;

      case "block":
      case "barrier":
        // disappearing blocks/barriers look identical to permanent ones in the
        // editor, so mark them:
        if (item.state.disappearing) {
          this.#addTextAnnotation({ annotationText: "*", yAdj: -12 });
        }
        break;

      case "lift":
        this.#addTextAnnotation({
          annotationText:
            directionXyz4Glyphs[item.config.direction.z > 0 ? "up" : "down"],
          yAdj: -12,
        });
        break;

      case "movingPlatform":
      case "turtle":
      case "skiHead":
        {
          const {
            config: { locomotion, direction },
          } = item;

          this.#addTextAnnotation({
            annotationText: locomotionAnnotationText(
              getTypeOrValue(locomotion),
              apparentDirection(direction, cameraAngle),
            ),
            yAdj: -12,
          });
        }
        break;
    }
  }

  #addTextAnnotation({
    annotationText,
    yAdj = 0,
    tint = textAnnotationNormalColour,
    linkedRoomId,
  }: {
    annotationText: string;
    yAdj?: number;
    tint?: Color;
    /**
     * the room the annotation links to - clicking it follows the link
     */
    linkedRoomId?: EditorRoomId;
  }) {
    // this needs pixi 8.10, but that had some regressions when I tried it:
    // function renderJSXToDOM(jsx: ReactElement): HTMLDivElement {
    //   const container = document.createElement("div");
    //   const root = createRoot(container);
    //   root.render(jsx);
    //   return container;
    // }
    // const textArea = new DOMContainer({
    //   element: document.createElement("textarea"),
    //   anchor: { x: 0, y: 0 },
    // });

    const {
      renderContext: {
        frontLayer,
        general: { pixiRenderer, spritesheets },
      },
    } = this;

    const annotationContainer = new TextContainer({
      pixiRenderer,
      resolution: spritesheets.spritesheetSmoothUpscale,
      label: "EditorAnnotationTextContainer",
      outline: true,
      colour: tint,
      text: annotationText,
      y: yAdj,
    });

    // following a link navigates, so is allowed whether or not the room is
    // editable:
    if (linkedRoomId !== undefined) {
      const openRoomId = this.#openRoomId;

      annotationContainer.eventMode = "static";

      annotationContainer.on("click", () => {
        // ⬇️ doesn't work (won't stop click getting to the div wrapping the canvas that the editor is listening to)
        // e.nativeEvent.stopPropagation();
        this.#onFollowLink(linkedRoomId);
      });
      annotationContainer.on("mouseover", () => {
        // an editable room's links are followed only with the pointer tool:
        if (
          this.#editable &&
          editorStore.getState().levelEditor.tool.type !== "pointer"
        ) {
          return;
        }
        // TODO: this is over-dispatching - need some way to
        // prevent firing when enter/leave children
        store.dispatch(
          setClickableAnnotationHovered({ openRoomId, hovered: true }),
        );
        annotationContainer.colour = textClickableAnnotationHoverColour;
      });
      annotationContainer.on("mouseout", () => {
        store.dispatch(
          setClickableAnnotationHovered({ openRoomId, hovered: false }),
        );
        annotationContainer.colour = tint;
      });
      annotationContainer.cursor = "pointer";
    }

    this.output.addChild(annotationContainer);
    frontLayer.attach(annotationContainer);
    this.#annotations.push(annotationContainer);
  }

  #destroyAnnotations() {
    const { frontLayer } = this.renderContext;
    for (const annotation of this.#annotations) {
      frontLayer.detach(annotation);
      annotation.destroy({ children: true });
    }
    this.#annotations = [];
  }

  /**
   * annotations are a ui overlay rather than part of the room, so they render
   * at a constant on-screen size: counter-scale them by the inverse of the
   * viewport zoom
   */
  #updateAnnotationScale() {
    if (this.#annotations.length === 0) {
      return;
    }
    // annotations counter-scale against the viewport zoom so they stay at the
    // editor ui's constant on-screen size (matching `.scale-editor`'s --scale):
    const onScreenScale = editorUiScale / this.#viewport.zoom;
    if (this.#annotations[0].scale.x === onScreenScale) {
      return;
    }
    for (const annotation of this.#annotations) {
      annotation.scale = onScreenScale;
    }
  }

  tick(tickContext: ItemTickContext) {
    if (tickContext.cameraAngleChanged) {
      // arrows and label layouts follow the camera, so draw them afresh:
      this.#destroyAnnotations();
      this.#initAnnotations();
    }
    this.#updateSelectedAndHovered();
    this.#updateAnnotationScale();

    this.#childRenderer.tick(tickContext);
  }

  #updateSelectedAndHovered() {
    const {
      renderContext: { room },
    } = this;
    const item = this.renderContext.item as unknown as EditorItemInPlayUnion<T>;

    const { jsonItemId } = item;
    // which of its item's editor ghosts this is, if it is one:
    const whichEditorGhost =
      item.type === "editorGhost" ? item.config.whichEditorGhost : undefined;

    const state = editorStore.getState();
    const openRoom = maybeLayoutNode(
      state.levelEditor.layout,
      this.#openRoomId,
    );
    // check the room wasn't closed (in case we have a stale openRoomId
    // reference) - eg a frame drawn after its tab closed but before its pane
    // unmounts:
    if (openRoom === undefined) {
      return;
    }
    const { clickableAnnotationHovered, hoveredItem: hoveredJsonItem } =
      openRoom;
    const selection = selectOpenRoomSelection(state, this.#openRoomId);
    // a non-editable open room only ever points:
    const tool = selectTool(state);
    const toolType = this.#editable ? tool.type : "pointer";

    const isHovered =
      jsonItemId !== undefined &&
      hoveredJsonItem?.jsonItemId === jsonItemId &&
      hoveredJsonItem.whichEditorGhost === whichEditorGhost &&
      !clickableAnnotationHovered;
    const isSelected =
      jsonItemId !== undefined &&
      selection.some(
        (selectionEntry) =>
          selectionEntry.jsonItemId === jsonItemId &&
          selectionEntry.whichEditorGhost === whichEditorGhost,
      );

    // highlight what the hovered item controls, and what controls it:
    const showControlHighlight = () => {
      const hoveredJsonItemId = hoveredJsonItem?.jsonItemId;
      if (jsonItemId === undefined || hoveredJsonItemId === undefined) {
        return false;
      }
      const { roomJson } = room;
      const hoveredItemJson = roomJson.items[hoveredJsonItemId];
      const itemJson = roomJson.items[jsonItemId];
      return (
        (hoveredItemJson !== undefined &&
          isControllerJsonItem(hoveredItemJson) &&
          getControlledItemIdsForControllerItem(hoveredItemJson, roomJson).some(
            (targetId) => targetId === jsonItemId,
          )) ||
        (itemJson !== undefined &&
          isControllerJsonItem(itemJson) &&
          getControlledItemIdsForControllerItem(itemJson, roomJson).some(
            (targetId) => targetId === hoveredJsonItemId,
          ))
      );
    };

    if (
      this.#editable &&
      tool.type === "targets" &&
      tool.roomId === openRoom.roomId
    ) {
      // ghosts of no item (eg the crosshair) mark points, not items to target:
      if (item.type === "editorGhost" && jsonItemId === undefined) {
        this.output.filters = noFilters;
        return;
      }
      const colourFilter = targetsToolFilter(
        item,
        whichEditorGhost,
        tool,
        state.levelEditor.campaignInProgress.rooms[
          tool.roomId
        ] as EditorRoomJson,
        selectTargetsToolTargetedIds(state),
        this.#filters.targets,
      );
      this.output.filters =
        isHovered ?
          [colourFilter, filterForTool(this.#filters, toolType, "hovered")]
        : colourFilter;
      return;
    }

    // clicking part of the selection with the eye dropper takes all of it
    // (but doors, which it leaves out), so all of it is outlined as the hovered item is:
    const isSampledWithHoveredItem =
      toolType === "eyeDropper" &&
      isSelected &&
      hoveredJsonItem !== undefined &&
      !clickableAnnotationHovered &&
      selection.some(
        (selectionEntry) =>
          selectionEntry.jsonItemId === hoveredJsonItem.jsonItemId &&
          selectionEntry.whichEditorGhost === hoveredJsonItem.whichEditorGhost,
      ) &&
      room.roomJson.items[jsonItemId]?.type !== "door";

    this.output.filters =
      (isHovered || isSampledWithHoveredItem) && isSelected ?
        [
          filterForTool(this.#filters, toolType, "selected"),
          filterForTool(this.#filters, toolType, "hovered"),
        ]
      : isHovered ? filterForTool(this.#filters, toolType, "hovered")
      : isSelected ? filterForTool(this.#filters, toolType, "selected")
      : showControlHighlight() ?
        filterForTool(this.#filters, toolType, "controlHighlight")
      : (
        getTypeOrValue((item.config as { wakesOn?: WakesOn }).wakesOn) ===
        "player-near"
      ) ?
        filterForTool(this.#filters, toolType, "monsterWakes")
      : noFilters;
  }

  destroy(): void {
    this.output.destroy();
    this.#childRenderer.destroy();
  }
}

/**
 * makes a {@link DecorateItemRenderer} that wraps an item's appearance in
 * {@link EditorAnnotationsRenderer}. Registered via
 * `RoomRenderer.itemDecorators` when the level editor starts; a factory so the
 * renderer can counter-scale its annotations against the viewport's zoom.
 */
export const makeEditorAnnotationsDecorateItemRenderer = (
  viewport: EditorViewport,
  /**
   * the open room rendering the items
   */
  openRoomId: OpenRoomId,
  editable: boolean,
  /**
   * a link annotation was clicked
   */
  onFollowLink: (roomId: EditorRoomId) => void,
): DecorateItemMaybeRenderer => {
  const editorFilters = makeEditorFilters(viewport);
  return (itemRenderContext, childRenderer) =>
    childRenderer ?
      new EditorAnnotationsRenderer(
        itemRenderContext,
        childRenderer,
        viewport,
        openRoomId,
        editable,
        onFollowLink,
        editorFilters,
      )
    : undefined;
};
