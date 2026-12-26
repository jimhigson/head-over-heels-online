import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import { nextItemIdInItems } from "../../model/inPlaceMutators/nextItemId";
import {
  itemBehaviourKey,
  type ItemInPlay,
  type ItemInPlayType,
} from "../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { LightBeamEnd } from "../../model/itemInPlay/ItemStateMap";
import { typePrefix } from "../../model/json/typePrefix";
import { reflectedFacingVector } from "../../model/MirrorOrientation";
import { roomSpatialIndexKey, type RoomState } from "../../model/RoomState";
import { emptyArray } from "../../utils/empty";
import {
  type AxisXy,
  boxMaxOnAxis,
  boxSizeOnAxis,
  boxWithSize,
  dominantAxisXy,
  perpendicularAxisXy,
  unitXyz,
  type Xyz,
  type XyzBox,
  xyzBoxEqual,
} from "../../utils/vectors/vectors";
import type { GameState } from "../gameState/GameState";
import { defaultBaseState } from "../gameState/loadRoom/itemDefaultState";
import { addItemToRoom } from "../gameState/mutators/addItemToRoom";
import { deleteItemFromRoom } from "../gameState/mutators/deleteItemFromRoom";
import {
  stampWithMovedProgression,
  updateItemBox,
} from "../gameState/mutators/updateItemBox";
import type { SpatialIndex } from "../physics/gridSpace/SpatialIndex";
import type { MechanicResult } from "../physics/MechanicResult";
import {
  blockSizePx,
  lightBeamHeightPx,
  lightBeamWidthPx,
  maxMirrorMisalignmentPx,
} from "../physics/mechanicsConstants";
import { shadowFullBlock } from "../render/shadows/shadowCastTextures";
import { getBehaviourForItemTypeAndConfig } from "./attachBehaviourToItem";
import { DisabledStateMixin } from "./DisabledStateMixin";
import { ItemBehaviour } from "./ItemBehaviour";

/** how far above the bottom of each block of the emitting lamp the beam sits */
const lightBeamLiftPx = 2;

/** fallback for rooms with an open edge in the beam's path - nothing real is this long */
const maxBeamLengthPx = blockSizePx.x * 128;

const idPrefix = typePrefix.lightBeam;

/**
 * one straight run of one block-row of a beam, as a world-space box. Tall lamps
 * cast one ray per block of their height, each run becoming its own
 * single-height beam item
 */
type BeamSegment = {
  direction: Xyz;
  /** the segment's world-space box */
  box: XyzBox;
  end: LightBeamEnd;
};

const beamSegmentAabb = (axis: AxisXy, lengthPx: number): Xyz => ({
  x: axis === "x" ? lengthPx : lightBeamWidthPx,
  y: axis === "y" ? lengthPx : lightBeamWidthPx,
  z: lightBeamHeightPx,
});

// the beam's cross-section is constant on each perpendicular axis (its width
// horizontally, its height in z), so a band is its min coordinate and size

const bandsOverlapStrictly = (
  itemMin: number,
  itemMax: number,
  bandMin: number,
  bandSize: number,
) => itemMax > bandMin && itemMin < bandMin + bandSize;

/**
 * does the item's extent contain the beam's cross-section at bandMin, short
 * by at most `tolerance` at either edge?
 */
const containsBand = (
  itemMin: number,
  itemMax: number,
  bandMin: number,
  bandSize: number,
  tolerance: number,
) =>
  itemMin <= bandMin + tolerance && itemMax >= bandMin + bandSize - tolerance;

/** which side a beam turns to when its direction reflects to another */
const turnOfReflection = (
  from: Xyz,
  to: Xyz,
): "reflect-left" | "reflect-right" =>
  from.x * to.y - from.y * to.x > 0 ? "reflect-left" : "reflect-right";

/**
 * a world position on a horizontal axis → the spatial index cell on that axis
 */
const worldToCell = <RoomId extends string, RoomItemId extends string>(
  index: SpatialIndex<RoomId, RoomItemId>,
  axis: AxisXy,
  world: number,
): number =>
  axis === "x" ? index.worldXToCellX(world) : index.worldYToCellY(world);

/**
 * a spatial index cell on a horizontal axis → the world position of its low edge
 */
const cellToWorld = <RoomId extends string, RoomItemId extends string>(
  index: SpatialIndex<RoomId, RoomItemId>,
  axis: AxisXy,
  cell: number,
): number =>
  axis === "x" ? index.cellXToWorldX(cell) : index.cellYToWorldY(cell);

/**
 * walk one block-row of the beam from the lamp, reflecting at mirrors,
 * stopping at the first solid item in its path. Yields one segment per
 * straight run. Each row is cast independently, so a tall beam that only
 * partially hits a mirror splits: the covered rows reflect while the rest
 * carry straight on
 */
const castBeamRowSegments = <RoomId extends string, RoomItemId extends string>(
  lamp: ItemInPlay<"lamp", RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
  zMin: number,
  /** straight runs found are appended here, avoiding a per-row generator */
  segments: BeamSegment[],
): void => {
  // the item the beam is currently being emitted from - initially the lamp,
  // then each mirror it reflects off:
  let source: UnionOfAllItemInPlayTypes<RoomId, RoomItemId> = lamp;
  let {
    config: { direction },
  } = lamp;

  // no explicit cycle guard is needed: reflection is reversible, so a lamp's
  // beam traces a simple, non-repeating path of (mirror, direction) states and
  // always ends at a solid blocker (including the opaque source lamp, should
  // mirrors route the beam back into it) or the room's edge
  for (;;) {
    const axis = dominantAxisXy(direction);
    const perpAxis = perpendicularAxisXy(axis);
    const sign = direction[axis];

    const sourceBox = source.state.box;
    // the cross-section, centred in the source's perpendicular footprint:
    const perpMin: number =
      sourceBox[perpAxis] +
      (boxSizeOnAxis(sourceBox, perpAxis) - lightBeamWidthPx) / 2;

    const startPlane =
      sign > 0 ? boxMaxOnAxis(sourceBox, axis) : sourceBox[axis];

    let nearestBlocker:
      undefined | UnionOfAllItemInPlayTypes<RoomId, RoomItemId>;
    let nearestDistance = maxBeamLengthPx;

    /*
     * march the spatial index cells along the beam's thin path, near-to-far,
     * instead of scanning every item in the room. The per-item narrow phase
     * below is identical to a full scan - the index only shrinks the candidate
     * set to the cells the beam could pass through, so the result is the same.
     */
    const index = room[roomSpatialIndexKey];
    const extent = index.getOccupiedCuboidCellExtent();
    if (extent !== undefined) {
      // the beam is no wider than a cell, so straddles at most two perpendicular cells:
      const perpCellLo = worldToCell(index, perpAxis, perpMin);
      const perpCellHi = worldToCell(
        index,
        perpAxis,
        perpMin + lightBeamWidthPx,
      );

      const startCell = worldToCell(index, axis, startPlane);
      // bound the walk: never past the index's occupied extent on this axis,
      // nor past the hard max-length cap (the open, wall-less edge fallback):
      const capCell = worldToCell(
        index,
        axis,
        startPlane + sign * maxBeamLengthPx,
      );
      const extentCell =
        sign > 0 ?
          axis === "x" ?
            extent.maxCellX
          : extent.maxCellY
        : axis === "x" ? extent.minCellX
        : extent.minCellY;
      const stopCell =
        sign > 0 ?
          Math.min(capCell, extentCell)
        : Math.max(capCell, extentCell);

      for (
        let alongCell = startCell;
        sign > 0 ? alongCell <= stopCell : alongCell >= stopCell;
        alongCell += sign
      ) {
        // cells are visited in increasing along-distance, so once a cell's
        // near edge is beyond the nearest hit so far, nothing closer remains:
        const cellNearAlong =
          sign > 0 ?
            cellToWorld(index, axis, alongCell)
          : cellToWorld(index, axis, alongCell + 1);
        const cellNearDistance =
          sign > 0 ? cellNearAlong - startPlane : startPlane - cellNearAlong;
        if (cellNearDistance > nearestDistance) {
          break;
        }

        for (let perpCell = perpCellLo; perpCell <= perpCellHi; perpCell++) {
          const bin = index.getCellByCellCoords(
            axis === "x" ? alongCell : perpCell,
            axis === "x" ? perpCell : alongCell,
          );
          if (bin === undefined) {
            continue;
          }
          // an item spanning several cells is re-tested in each; harmless
          // (nearestDistance is a min), so no dedup is needed:
          for (const item of bin) {
            // the current emitter (the lamp on the first segment, a mirror
            // after that) cannot block its own outgoing beam; but the lamp
            // must still stop a beam that loops back into it through mirrors,
            // so only `source` - not the lamp itself - is excluded here:
            if (item === source || item.type === "lightBeam") {
              continue;
            }
            // the beam is blocked by anything (generally) solid - including
            // monsters and the players' own bodies:
            if (item[itemBehaviourKey].isNonSolid(item)) {
              continue;
            }
            const itemBox = item.state.box;
            if (
              !bandsOverlapStrictly(
                itemBox[perpAxis],
                boxMaxOnAxis(itemBox, perpAxis),
                perpMin,
                lightBeamWidthPx,
              ) ||
              !bandsOverlapStrictly(
                itemBox.z,
                itemBox.z + itemBox.zd,
                zMin,
                lightBeamHeightPx,
              )
            ) {
              continue;
            }

            const distance =
              sign > 0 ?
                itemBox[axis] - startPlane
              : startPlane - boxMaxOnAxis(itemBox, axis);

            // items entirely behind the start plane can't block:
            if (
              sign > 0 ?
                boxMaxOnAxis(itemBox, axis) <= startPlane
              : itemBox[axis] >= startPlane
            ) {
              continue;
            }

            const clampedDistance = Math.max(0, distance);
            if (clampedDistance < nearestDistance) {
              nearestDistance = clampedDistance;
              nearestBlocker = item;
            }
          }
        }
      }
    }

    /*
     * decide before yielding whether the beam reflects onwards here: only
     * off a mirror that covers this row's cross-section - across the beam,
     * give or take a little misalignment (a mirror further out of line just
     * blocks like any other solid item). The reflected beam is centred on
     * the mirror, so any misalignment is corrected from there on
     */
    const reflectingMirror =
      (
        nearestBlocker !== undefined &&
        nearestBlocker.type === "mirror" &&
        containsBand(
          nearestBlocker.state.box[perpAxis],
          boxMaxOnAxis(nearestBlocker.state.box, perpAxis),
          perpMin,
          lightBeamWidthPx,
          maxMirrorMisalignmentPx,
        ) &&
        containsBand(
          nearestBlocker.state.box.z,
          nearestBlocker.state.box.z + nearestBlocker.state.box.zd,
          zMin,
          lightBeamHeightPx,
          0,
        )
      ) ?
        nearestBlocker
      : undefined;

    const reflectedDirection =
      reflectingMirror === undefined ? undefined : (
        reflectedFacingVector(reflectingMirror.state.orientation, direction)
      );

    // note that a blocker right against the source still gets a (zero-length) segment
    // rendered as just the terminus
    const along = sign > 0 ? startPlane : startPlane - nearestDistance;
    segments.push({
      direction,
      box: boxWithSize(
        {
          x: axis === "x" ? along : perpMin,
          y: axis === "y" ? along : perpMin,
          z: zMin,
        },
        beamSegmentAabb(axis, nearestDistance),
      ),
      end:
        reflectedDirection !== undefined ?
          turnOfReflection(direction, reflectedDirection)
          // the energy dissipates where the beam hits something, but
          // not at the open-edge fallback length:
        : nearestBlocker !== undefined ? "terminus"
        : "none",
    });

    if (reflectingMirror === undefined || reflectedDirection === undefined) {
      // this row of the beam has reached its destination and stops:
      return;
    }

    direction = reflectedDirection;
    source = reflectingMirror;
  }
};

/**
 * cast beams for every z of the lamp
 */
export const castBeamSegments = <
  RoomId extends string,
  RoomItemId extends string,
>(
  lamp: ItemInPlay<"lamp", RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
): BeamSegment[] => {
  const lampTimesZ = lamp.config.times.z;

  const segments: BeamSegment[] = [];
  for (let row = 0; row < lampTimesZ; row++) {
    const rowBaseZ = lamp.state.box.z + row * blockSizePx.z;
    const zMin = rowBaseZ + lightBeamLiftPx;
    castBeamRowSegments(lamp, room, zMin, segments);
  }

  return segments;
};

/**
 * (re)casts a lamp's light beam, syncing the room's lightBeam items to the
 * beam's current path. Runs every tick so the beam reacts immediately to
 * items moving into/out of its path and to mirrors flipping.
 *
 * The lamp's segments form a linked list - `lamp.state.firstBeam` to the head,
 * each segment's `state.next` to the one after. The reconcile walks that chain,
 * reusing its items in order for the new segments (cheaper than recreating, and
 * each reused item keeps its renderer/animation), creating items only where the
 * path has grown, and deleting the leftover tail by following its links. Beam
 * ids are arbitrary now the chain connects them, so new ones come from the
 * shared item-id generator rather than a deterministic per-lamp scheme.
 */
export const tickLampLightBeams = <
  RoomId extends string,
  RoomItemId extends string,
>(
  lamp: ItemInPlay<"lamp", RoomId, RoomItemId>,
  room: RoomState<RoomId, RoomItemId>,
): undefined => {
  const segments =
    lamp.state.disabled ?
      (emptyArray as BeamSegment[])
    : castBeamSegments(lamp, room);

  let cursorId = lamp.state.firstBeam;
  let previousBeam: ItemTypeUnion<"lightBeam", RoomId, RoomItemId> | undefined;

  for (const segment of segments) {
    const existing = cursorId === undefined ? undefined : room.items[cursorId];

    let beam: ItemTypeUnion<"lightBeam", RoomId, RoomItemId>;
    if (existing !== undefined && existing.type === "lightBeam") {
      // reuse the next item in the chain, mutating it to this segment:
      cursorId = existing.state.next;
      existing.config.direction = segment.direction;
      existing.state.end = segment.end;
      // the beam is recast from scratch every tick, so a lamp shining at a
      // static scene re-derives the identical segment box each time - only
      // hand it on when it really differs, or the beam would count as moving
      // on every tick and never let the room's render gates go quiet:
      if (!xyzBoxEqual(existing.state.box, segment.box)) {
        updateItemBox(room, existing, segment.box);
        stampWithMovedProgression(room, existing);
      }
      beam = existing;
    } else {
      // the existing chain has run out - create a new segment. Earlier creates
      // this tick are already in room.items, so each gets a distinct id:
      cursorId = undefined;
      const id = nextItemIdInItems(room.items, idPrefix);
      const config = {
        direction: segment.direction,
        sourceItemId: lamp.id,
        times: unitXyz,
      };
      beam = {
        type: "lightBeam",
        // light beams never animate, so the hash (only used to de-synchronise animations) is irrelevant:
        hash: 0,
        id,
        config,
        [itemBehaviourKey]: getBehaviourForItemTypeAndConfig(
          "lightBeam",
          config,
        ),
        state: {
          ...defaultBaseState<RoomItemId>(),
          box: segment.box,
          end: segment.end,
        },
      };
      addItemToRoom({
        room,
        item: beam as UnionOfAllItemInPlayTypes<RoomId, RoomItemId>,
      });
    }

    if (previousBeam === undefined) {
      lamp.state.firstBeam = beam.id;
    } else {
      previousBeam.state.next = beam.id;
    }
    previousBeam = beam;
  }

  // cut the new chain off after its last segment (or empty it):
  if (previousBeam === undefined) {
    lamp.state.firstBeam = undefined;
  } else {
    previousBeam.state.next = undefined;
  }

  // delete the leftover tail of the old (longer) chain by following its links:
  while (cursorId !== undefined) {
    const staleBeam = room.items[cursorId];
    if (staleBeam === undefined) {
      break;
    }
    cursorId =
      staleBeam.type === "lightBeam" ? staleBeam.state.next : undefined;
    deleteItemFromRoom({ room, item: staleBeam });
  }
};

/**
 * emits a beam of light along an axis when activated
 */
export class LampBehaviour extends DisabledStateMixin(ItemBehaviour) {
  constructor() {
    super({
      shadowCastTexture: shadowFullBlock,
      isCuboidWarped: true,
    });
  }

  override mechanicResults<RoomId extends string, RoomItemId extends string>(
    lamp: ItemTypeUnion<"lamp", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
    _gameState: GameState<RoomId>,
    _deltaMS: number,
    _into: Array<MechanicResult<ItemInPlayType, RoomId, RoomItemId>>,
  ): void {
    tickLampLightBeams(lamp, room);
  }

  /**
   * beams are cast straight away, so they exist at roomTime=0
   */
  override onRoomLoaded<RoomId extends string, RoomItemId extends string>(
    lamp: ItemTypeUnion<"lamp", RoomId, RoomItemId>,
    room: RoomState<RoomId, RoomItemId>,
  ): void {
    tickLampLightBeams(lamp, room);
  }
}
