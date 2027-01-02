import { blockSizePx } from "../../../game/physics/mechanicsConstants";
import { unprojectScreenXyToWorldXyzOnFace } from "../../../game/render/projections";
import { makeItemRenderBoxAtCameraAngle } from "../../../game/render/renderBox/makeItemRenderBoxAtCameraAngle";
import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import { orthoPlaneForNormal } from "../../../utils/vectors/orthoPlane";
import type { Xy, Xyz } from "../../../utils/vectors/vectors";
import type {
  EditorRoomItemId,
  EditorRoomRenderer,
  EditorRoomState,
  EditorUnionOfAllItemInPlayTypes,
} from "../../editorTypes";
import type { GridResolution } from "../../slice/levelEditorSlice";
import type { Tool } from "../interactivity/Tool";
import type { ToolHandler } from "../interactivity/toolHandlers/ToolHandler";
import { frontItemFromPointerIntersections } from "./frontItemFromPointerIntersections";
import { pointerIntersectionCorner } from "./pointerIntersectionCorner";
import { pointerIntersectionEdge } from "./pointerIntersectionEdge";
import { pointerIntersectionFace } from "./pointerIntersectionFace";
import type { MaybePointingAtSomething, PointingAtNothing } from "./PointingAt";
import {
  type PointerItemIntersection,
  type PointerItemMaybeIntersection,
  pointIntersectsItemAABB,
} from "./pointIntersectsItemAABB";

export const roundXyzProjection = (
  /** the world position to round */
  positionXyzPx: Xyz,

  /**
   * the plane projected onto to get the @see positionXyzPx -
   * applies rounding, but not in the direction of a normal to this plane
   */
  planeNormal: Xyz,
  gridResolution: GridResolution,
) => {
  // potentially allow items to be positioned on half-blocks for x and y
  // (unlike original hoh)
  const incrementXy = blockSizePx.x * gridResolution;
  const incrementZ = blockSizePx.z;

  const biasXy =
    gridResolution === 1 ?
      // not sure why, but for full blocks it feels more natural to have no bias
      0
      // bias centres the position towards the bottom of the square while the pointer points to
      // the middle of it
    : blockSizePx.x / 2;
  const biasZ = incrementZ / 2;

  const orthoPlane = orthoPlaneForNormal(planeNormal);

  return {
    x:
      orthoPlane === "yz" ?
        // normal to plane: snap to the nearest increment since could be placing based off an item that is
        // smaller than a full block (face pointer is on is not on a (half) grid boundary)
        Math.round(positionXyzPx.x / incrementXy) * incrementXy
        // tangent to plane: apply rounding to place on the surface in half-block increments:
      : Math.floor((positionXyzPx.x - biasXy) / incrementXy) * incrementXy,
    y:
      orthoPlane === "xz" ?
        Math.round(positionXyzPx.y / incrementXy) * incrementXy
      : Math.floor((positionXyzPx.y - biasXy) / incrementXy) * incrementXy,
    z:
      orthoPlane === "xy" ?
        Math.round(positionXyzPx.z / incrementZ) * incrementZ
      : Math.floor((positionXyzPx.z + biasZ) / incrementZ) * incrementZ,
  };
};

const worldPositionOnFaceForScreenPosition = (
  { state: { box } }: EditorUnionOfAllItemInPlayTypes,
  // vector pointing to the face, from the middle of the item.
  // the face we are projecting onto is described by all vectors at a normal to
  // this vector
  plane: Xyz,
  gameEngineXy: Xy,
  /**
   * the grid to snap to - the tool's, which may be coarser than the editor's
   */
  gridResolution: GridResolution,
  cameraAngle: Xy,
): Xyz => {
  const pointOnPlane = {
    x: box.x + (plane.x < 0 ? 0 : box.xd),
    y: box.y + (plane.y < 0 ? 0 : box.yd),
    z: box.z + (plane.z < 0 ? 0 : box.zd),
  };

  const cursorWorldPosition = unprojectScreenXyToWorldXyzOnFace(
    pointOnPlane,
    plane,
    gameEngineXy,
    cameraAngle,
  );

  // apply rounding: don't let the rounding take the xyz point
  // off the face, only allow it to snap to a new position on that face.
  const rounded = roundXyzProjection(
    cursorWorldPosition,
    plane,
    gridResolution,
  );

  return rounded;
};

export type FindPointerPointingAtOptions = {
  scrXy: Xy;
  room: EditorRoomState;
  tool: Tool;
  /**
   * the handler of @see tool, which decides what it points at
   */
  toolHandler: ToolHandler;
  gridResolution: GridResolution;
  cameraAngle: Xy;
  /**
   * the editor's current room renderer, whose render boxes (drawn extents)
   * picking selects by. Undefined = no renderer exists yet (first load, or
   * between renderer swaps), so nothing has been drawn and there is nothing
   * to point at
   */
  roomRenderer: EditorRoomRenderer | undefined;
  /**
   * items that are in the room only because they are being previewed as an
   * addition - they are drawn, but can't be pointed at
   */
  previewOnlyJsonItemIds: ReadonlySet<EditorRoomItemId>;
};

export const findPointerPointingAt = ({
  scrXy,
  room,
  tool,
  toolHandler,
  gridResolution,
  cameraAngle,
  roomRenderer,
  previewOnlyJsonItemIds,
}: FindPointerPointingAtOptions): MaybePointingAtSomething => {
  if (roomRenderer === undefined) {
    return { roomId: room.id, scrXy, world: undefined };
  }
  const {
    renderBoxes: renderedItemBoxes,
    renderContext: {
      general: { spritesheetMeta },
    },
  } = roomRenderer;

  type IntersectionsArray = Array<
    [EditorUnionOfAllItemInPlayTypes, PointerItemIntersection]
  >;

  const isPointable = (item: EditorUnionOfAllItemInPlayTypes) =>
    // the tool's own preview is not a surface in the room - the pointer goes
    // through it, onto whatever it is being previewed against
    (item.jsonItemId === undefined ||
      !previewOnlyJsonItemIds.has(item.jsonItemId)) &&
    toolHandler.isPointableItem(item, tool, room);

  // what the preview was built against is picked, not its previewed version, so
  // that a preview never changes what the pointer is on:
  const overriddenItems = roomItemsIterable(room.itemsOverriddenByPreview)
    .filter(isPointable)
    .toArray();
  const overriddenJsonItemIds = new Set(
    overriddenItems.map(({ jsonItemId }) => jsonItemId),
  );
  const committedItems = roomItemsIterable(room.items)
    .filter(
      (item) =>
        isPointable(item) && !overriddenJsonItemIds.has(item.jsonItemId),
    )
    .toArray()
    .concat(overriddenItems);

  // the overridden items aren't being rendered, so have no render boxes yet:
  const renderBoxes = new Map(renderedItemBoxes);
  for (const item of overriddenItems) {
    if (!item[itemBehaviourKey].isPositionless(item)) {
      renderBoxes.set(
        item,
        makeItemRenderBoxAtCameraAngle(item, cameraAngle, spritesheetMeta),
      );
    }
  }

  const intersectionOf = (item: EditorUnionOfAllItemInPlayTypes) =>
    pointIntersectsItemAABB(
      scrXy,
      toolHandler,
      item,
      cameraAngle,
      renderBoxes,
      toolHandler.pointsAtFixedFaceOnly(item, tool) ?
        toolHandler.fixedPointerFace(item, tool)
      : undefined,
    );

  const intersectionsArray: IntersectionsArray = committedItems
    .map((item): [typeof item, PointerItemMaybeIntersection] => [
      item,
      intersectionOf(item),
    ])
    .filter(
      // remove non-intersecting from the tuple array
      (tup): tup is [(typeof tup)[0], PointerItemIntersection] =>
        tup[1] !== "non-intersecting",
    );

  // find the item(s) that the mouse is over:
  const itemPointingTo: EditorUnionOfAllItemInPlayTypes | undefined =
    frontItemFromPointerIntersections(
      intersectionsArray,
      cameraAngle,
      renderBoxes,
      tool,
      toolHandler,
    );

  const roomId = room.id;

  if (itemPointingTo) {
    const face =
      toolHandler.fixedPointerFace(itemPointingTo, tool) ??
      pointerIntersectionFace(itemPointingTo, scrXy, cameraAngle);

    // special case - some items get an immutable empty object for their stoodOnBy
    // because they are impossible to stand on in-game. Detect this and skip them.
    // (eg, the tops of walls)
    const skipDueToImpossibleToStandOn =
      face.z > 0 && !Object.isExtensible(itemPointingTo.state.stoodOnBy);

    if (!skipDueToImpossibleToStandOn) {
      return {
        roomId,
        scrXy,
        world: {
          itemId: itemPointingTo.id,
          onItem: {
            face,
            corner: pointerIntersectionCorner(
              itemPointingTo,
              scrXy,
              tool,
              cameraAngle,
            ),
            edge: pointerIntersectionEdge(
              itemPointingTo,
              scrXy,
              face,
              tool,
              cameraAngle,
            ),
          },
          position: worldPositionOnFaceForScreenPosition(
            itemPointingTo,
            face,
            scrXy,
            toolHandler.pointerGridResolution(tool, gridResolution),
            cameraAngle,
          ),
        },
      };
    }
  }

  return {
    roomId,
    scrXy,
    world: undefined,
    // no world - did not find anything in the world that we were pointing at
  } satisfies PointingAtNothing;
};
