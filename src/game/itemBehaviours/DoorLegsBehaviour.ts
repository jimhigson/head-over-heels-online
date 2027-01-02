import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import {
  alongAxisOfDirectionXy,
  perpendicularAxisXy,
  type Xy,
  type Xyz,
} from "../../utils/vectors/vectors";
import { doorTunnelLengthBlocks } from "../gameState/loadRoom/loadDoorConstants";
import {
  blockSizePx,
  collisionOrderLeastImpactful,
} from "../physics/mechanicsConstants";
import { doorLegsHalf } from "../render/itemAppearances/door/doorLegsHalf";
import { isDoorPartInHiddenWall } from "../render/renderBox/makeItemRenderBoxAtCameraAngle";
import { shadowDoorFloatingThresholds } from "../render/shadows/shadowCastTextures";
import { ItemBehaviour } from "./ItemBehaviour";

type DoorLegs<RoomId extends string, RoomItemId extends string> = ItemTypeUnion<
  "doorLegs",
  RoomId,
  RoomItemId
>;

/**
 * door legs configs never change in play, so their offsets are reused
 */
const shadowOffsets = new WeakMap<object, Partial<Xyz>>();

/**
 * the legs a door stands on, when it is raised above the floor
 */
export class DoorLegsBehaviour extends ItemBehaviour {
  constructor() {
    super({
      collisionDoesNotStopAutowalk: true,
      // doors align to their wall rather than anchoring at their nearest corner:
      isExemptFromNearCornerOffset: true,
      isCuboidWarped: true,
    });
  }

  override readonly collisionOrder = collisionOrderLeastImpactful;

  // the floating threshold only shows (and casts) in a hidden wall:
  override shadowCastTexture<RoomId extends string, RoomItemId extends string>(
    { config }: DoorLegs<RoomId, RoomItemId>,
    cameraAngle: Xy,
  ) {
    if (!isDoorPartInHiddenWall(config, cameraAngle)) {
      return undefined;
    }
    const thresholdShadows =
      shadowDoorFloatingThresholds[alongAxisOfDirectionXy(config.direction)];
    const firstHalf = doorLegsHalf(config, 0, cameraAngle);
    return (
      config.part !== "whole" ? thresholdShadows[firstHalf]
      : firstHalf === "near" ? thresholdShadows.nearThenFar
      : thresholdShadows.farThenNear
    );
  }

  override castsShadowWhileStoodOn<
    RoomId extends string,
    RoomItemId extends string,
  >({ config }: DoorLegs<RoomId, RoomItemId>, cameraAngle: Xy) {
    return isDoorPartInHiddenWall(config, cameraAngle);
  }

  override shadowOffset<RoomId extends string, RoomItemId extends string>({
    config,
  }: DoorLegs<RoomId, RoomItemId>) {
    const existingOffset = shadowOffsets.get(config);
    if (existingOffset !== undefined) {
      return existingOffset;
    }
    const throughDoorAxis = perpendicularAxisXy(
      alongAxisOfDirectionXy(config.direction),
    );
    const outIsNegative = config.direction[throughDoorAxis] < 0;
    const offset = {
      // bring shadows up to the top of the legs:
      z: config.height * blockSizePx.z,
      [throughDoorAxis]:
        outIsNegative ? doorTunnelLengthBlocks * blockSizePx.x : undefined,
    };
    shadowOffsets.set(config, offset);
    return offset;
  }
}
