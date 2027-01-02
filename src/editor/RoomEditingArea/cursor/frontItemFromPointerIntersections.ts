import type { RenderBoxes } from "../../../game/render/renderBox/makeItemRenderBoxAtCameraAngle";
import { DrawOrderBroadPhase } from "../../../game/render/sortZ/DrawOrderBroadPhase";
import { participatesInDrawOrder } from "../../../game/render/sortZ/fixedZIndexes";
import { updateZEdges } from "../../../game/render/sortZ/updateZEdges";
import { itemBehaviourKey } from "../../../model/itemInPlay/ItemInPlay";
import { Graph } from "../../../utils/graph/Graph";
import type { Xy } from "../../../utils/vectors/vectors";
import type { EditorUnionOfAllItemInPlayTypes } from "../../editorTypes";
import type { Tool } from "../interactivity/Tool";
import type { ToolHandler } from "../interactivity/toolHandlers/ToolHandler";
import type { PointerItemIntersection } from "./pointIntersectsItemAABB";

const intersectionPrecedence = [
  // rendered are highest:
  "intersects-rendered",
  // then everything else unrendered
  "intersects-unrendered",
] as const satisfies PointerItemIntersection[];

/**
 * whether an item is on a side of the room that the camera can see
 */
const isInView = (
  item: EditorUnionOfAllItemInPlayTypes,
  cameraAngle: Xy,
  tool: Tool,
  toolHandler: ToolHandler,
): boolean =>
  toolHandler.pointsAtFixedFaceOnly(item, tool) ?
    toolHandler.isFixedFaceInView(item, cameraAngle)
  : participatesInDrawOrder(item, cameraAngle);

export const frontItemFromPointerIntersections = (
  intersections: Array<
    [EditorUnionOfAllItemInPlayTypes, PointerItemIntersection]
  >,
  cameraAngle: Xy,
  /** the drawn extents, from the editor's room renderer */
  renderBoxes: RenderBoxes<EditorUnionOfAllItemInPlayTypes>,
  /**
   * the tool doing the pointing
   */
  tool: Tool,
  /**
   * the handler of @see tool
   */
  toolHandler: ToolHandler,
): EditorUnionOfAllItemInPlayTypes | undefined => {
  // find the highest-precedence kind of intersection that appears in the intersections list,
  // only this intersection type will be considered
  const highestPrecedenceIntersectionType = intersectionPrecedence.find(
    (intersection) => intersections.some(([, int]) => int === intersection),
  );

  // filter out intersections that are not of the highest precedence type that we
  // have available to choose from:
  const items = intersections
    .filter(([, int]) => int === highestPrecedenceIntersectionType)
    .map(([item]) => item)
    // previews re-add items to the room, so where nothing else decides between
    // items, don't let their order in the room decide:
    .toSorted((ia, ib) => (ia.id < ib.id ? -1 : 1));

  // doors can be put on hidden walls, but not where there is a visible one:
  const itemsInView = items.filter((item) =>
    isInView(item, cameraAngle, tool, toolHandler),
  );
  const candidateItems = itemsInView.length > 0 ? itemsInView : items;

  const maybeItemPointedAtByFace = candidateItems.find((item) =>
    toolHandler.pointsAtFixedFaceOnly(item, tool),
  );
  if (maybeItemPointedAtByFace !== undefined) {
    return maybeItemPointedAtByFace;
  }

  const topographicallySortableItems = candidateItems.filter((item) =>
    participatesInDrawOrder(item, cameraAngle),
  );

  if (topographicallySortableItems.length === 0) {
    // all items have fixed z-index (don't work in topographic sort) - return
    // the highest from them:
    return candidateItems
      .toSorted(
        (ia, ib) =>
          ib[itemBehaviourKey].fixedZIndexAtAngle(ib, cameraAngle)! -
          ia[itemBehaviourKey].fixedZIndexAtAngle(ia, cameraAngle)!,
      )
      .at(0);
  }

  if (topographicallySortableItems.length === 1) {
    return topographicallySortableItems[0];
  }

  const sortableItemsSet = new Set(topographicallySortableItems);
  // SMELL: this re-derives draw order from scratch on every pointer event, over
  // only the items under the pointer - so constraints running through excluded
  // items are missing and the answer can disagree with what the renderer
  // actually drew. The room renderer resolves a full-room order every tick
  // already; asking it which of these items it drew last would be both cheaper
  // and correct. That needs the sort to keep each node's position (which would
  // also answer "the frontmost" without sorting again here), and the renderer
  // to expose the query - it already hands this function its render boxes
  const broadPhase = new DrawOrderBroadPhase<EditorUnionOfAllItemInPlayTypes>(
    cameraAngle,
  );
  broadPhase.updateManyItems(
    sortableItemsSet,
    renderBoxes,
    // the editor is always settled at a quarter angle:
    cameraAngle,
  );
  const zEdges = new Graph<EditorUnionOfAllItemInPlayTypes>();
  updateZEdges(sortableItemsSet, broadPhase, zEdges, renderBoxes);
  const order = zEdges.topologicalSortInPlace();

  // items are sorted back-to-front, so we need the last one this could be more efficient than
  // doing a full sort - just get the last node from the graph instead
  return order.at(-1);
};
