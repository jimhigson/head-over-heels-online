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
import { DoorsTooCloseVerifier } from "./doors/DoorsTooCloseVerifier";
import { DoorToSameRoomVerifier } from "./doors/DoorToSameRoomVerifier";
import { DoorTwoWayLinkVerifier } from "./doors/DoorTwoWayLinkVerifier";
import { RedundantDoorToItemIdVerifier } from "./doors/RedundantDoorToItemIdVerifier";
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
  DanglingDoorTargetVerifier,
  DoorRoomMissingVerifier,
  DoorNoReturnVerifier,
  DoorAmbiguousLinkVerifier,
  DoorDirectionMismatchVerifier,
  DoorTwoWayLinkVerifier,
  DoorToSameRoomVerifier,
  TeleporterRoomMissingVerifier,
  TeleporterTargetInvalidVerifier,
  TeleporterLandingUnresolvableVerifier,
  RedundantDoorToItemIdVerifier,
  RedundantToSubRoomVerifier,
  RedundantTeleporterItemVerifier,
  ControllerTargetsVerifier,
  VerticalLinkOneWayVerifier,
  VerticalLinkBadSubRoomVerifier,
  VerticalLinkAmbiguousSubRoomVerifier,
  VerticalLinkCollisionVerifier,
  NonContiguousMirrorVerifier,
  SubRoomInvertedExtentVerifier,
  SubRoomAdjacencyVerifier,
  SubRoomsFitFloorVerifier,
  RoomPerimeterCoverageVerifier,
  ItemOffFloorVerifier,
  SolidItemsOverlapVerifier,
  DoorAboveRoomHeightVerifier,
  DoorOffFloorVerifier,
  DoorsTooCloseVerifier,
  RedundantTimesVerifier,
  UnreachableRoomVerifier,
  MapGeometryVerifier,
  MissingPlayerStartVerifier,
  MissingExitVerifier,
  MissingCrownVerifier,
  ScrollMarkdownVerifier,
  SchemaComplianceVerifier,
].map((C) => new C());

/**
 * every verifier, for a campaign with room ids of type `RoomId`
 */
export const allVerifiers = <
  RoomId extends string,
>(): readonly CampaignVerifier<unknown, RoomId>[] =>
  // verifiers hold no state, so the same instances serve every room id type
  // (via unknown, as ts can't relate the rooms of a string to those of a RoomId)
  allVerifierInstances as unknown as readonly CampaignVerifier<
    unknown,
    RoomId
  >[];
