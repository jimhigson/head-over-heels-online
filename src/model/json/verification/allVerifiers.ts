import { MissingCrownVerifier } from "./campaign/MissingCrownVerifier";
import { MissingExitVerifier } from "./campaign/MissingExitVerifier";
import { MissingPlayerStartVerifier } from "./campaign/MissingPlayerStartVerifier";
import { SchemaComplianceVerifier } from "./campaign/SchemaComplianceVerifier";
import { UnreachableRoomVerifier } from "./campaign/UnreachableRoomVerifier";
import type { CampaignVerifier } from "./CampaignVerification";
import { ControllerTargetsVerifier } from "./controllers/ControllerTargetsVerifier";
import { DanglingDoorTargetVerifier } from "./doors/DanglingDoorTargetVerifier";
import { DoorAboveRoomHeightVerifier } from "./doors/DoorAboveRoomHeightVerifier";
import { DoorAmbiguousLinkVerifier } from "./doors/DoorAmbiguousLinkVerifier";
import { DoorDirectionMismatchVerifier } from "./doors/DoorDirectionMismatchVerifier";
import { DoorNoReturnVerifier } from "./doors/DoorNoReturnVerifier";
import { DoorOffFloorVerifier } from "./doors/DoorOffFloorVerifier";
import { DoorRoomMissingVerifier } from "./doors/DoorRoomMissingVerifier";
import { DoorToSameRoomVerifier } from "./doors/DoorToSameRoomVerifier";
import { DoorTwoWayLinkVerifier } from "./doors/DoorTwoWayLinkVerifier";
import { RedundantToDoorVerifier } from "./doors/RedundantToDoorVerifier";
import { ItemOffFloorVerifier } from "./rooms/ItemOffFloorVerifier";
import { MapGeometryVerifier } from "./rooms/MapGeometryVerifier";
import { RedundantTimesVerifier } from "./rooms/RedundantTimesVerifier";
import { RoomPerimeterCoverageVerifier } from "./rooms/RoomPerimeterCoverageVerifier";
import { SolidItemsOverlapVerifier } from "./rooms/solidItemsOverlap/SolidItemsOverlapVerifier";
import { SubRoomsFitFloorVerifier } from "./rooms/SubRoomsFitFloorVerifier";
import { ScrollMarkdownVerifier } from "./scrolls/ScrollMarkdownVerifier";
import { NonContiguousMirrorVerifier } from "./subRooms/NonContiguousMirrorVerifier";
import { RedundantToSubRoomVerifier } from "./subRooms/RedundantToSubRoomVerifier";
import { SubRoomAdjacencyVerifier } from "./subRooms/SubRoomAdjacencyVerifier";
import { SubRoomInvertedExtentVerifier } from "./subRooms/SubRoomInvertedExtentVerifier";
import { VerticalLinkAmbiguousSubRoomVerifier } from "./subRooms/VerticalLinkAmbiguousSubRoomVerifier";
import { VerticalLinkBadSubRoomVerifier } from "./subRooms/VerticalLinkBadSubRoomVerifier";
import { VerticalLinkCollisionVerifier } from "./subRooms/VerticalLinkCollisionVerifier";
import { VerticalLinkOneWayVerifier } from "./subRooms/VerticalLinkOneWayVerifier";
import { RedundantTeleporterItemVerifier } from "./teleporters/RedundantTeleporterItemVerifier";
import { TeleporterLandingUnresolvableVerifier } from "./teleporters/TeleporterLandingUnresolvableVerifier";
import { TeleporterRoomMissingVerifier } from "./teleporters/TeleporterRoomMissingVerifier";
import { TeleporterTargetInvalidVerifier } from "./teleporters/TeleporterTargetInvalidVerifier";

/**
 * one of every verifier the editor runs. Each is authored with its own typed
 * `issueData` and erased to `unknown` here, since the orchestrator treats them
 * opaquely and only passes them back to their own verifier's `fix`.
 */
const allVerifierInstances: readonly CampaignVerifier<unknown, string>[] = [
  new DanglingDoorTargetVerifier(),
  new DoorRoomMissingVerifier(),
  new DoorNoReturnVerifier(),
  new DoorAmbiguousLinkVerifier(),
  new DoorDirectionMismatchVerifier(),
  new DoorTwoWayLinkVerifier(),
  new DoorToSameRoomVerifier(),
  new TeleporterRoomMissingVerifier(),
  new TeleporterTargetInvalidVerifier(),
  new TeleporterLandingUnresolvableVerifier(),
  new RedundantToDoorVerifier(),
  new RedundantToSubRoomVerifier(),
  new RedundantTeleporterItemVerifier(),
  new ControllerTargetsVerifier(),
  new VerticalLinkOneWayVerifier(),
  new VerticalLinkBadSubRoomVerifier(),
  new VerticalLinkAmbiguousSubRoomVerifier(),
  new VerticalLinkCollisionVerifier(),
  new NonContiguousMirrorVerifier(),
  new SubRoomInvertedExtentVerifier(),
  new SubRoomAdjacencyVerifier(),
  new SubRoomsFitFloorVerifier(),
  new RoomPerimeterCoverageVerifier(),
  new ItemOffFloorVerifier(),
  new SolidItemsOverlapVerifier(),
  new DoorAboveRoomHeightVerifier(),
  new DoorOffFloorVerifier(),
  new RedundantTimesVerifier(),
  new UnreachableRoomVerifier(),
  new MapGeometryVerifier(),
  new MissingPlayerStartVerifier(),
  new MissingExitVerifier(),
  new MissingCrownVerifier(),
  new ScrollMarkdownVerifier(),
  new SchemaComplianceVerifier(),
];

/**
 * every verifier, for a campaign with room ids of type `RoomId`
 */
export const allVerifiers = <
  RoomId extends string,
>(): readonly CampaignVerifier<unknown, RoomId>[] =>
  // verifiers hold no state, so the same instances serve every room id type
  allVerifierInstances as readonly CampaignVerifier<unknown, RoomId>[];
