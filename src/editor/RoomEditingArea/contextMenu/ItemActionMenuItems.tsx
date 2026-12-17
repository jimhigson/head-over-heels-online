import { BlockStyleMenuItems } from "./BlockStyleMenuItems";
import { ChangeBlocksDeadlinessMenuItem } from "./ChangeBlocksDeadlinessMenuItem";
import { CoalesceMenuItem } from "./CoalesceMenuItem";
import { ConfigFieldMenuItems } from "./ConfigFieldMenuItems";
import { DeleteMenuItem } from "./DeleteMenuItem";
import { DirectionMenuItems } from "./DirectionMenuItems";
import { DisappearingMenuItems } from "./DisappearingMenuItems";
import { DoorGameEndMenuItem } from "./DoorGameEndMenuItem";
import { DuplicateMenuItem } from "./DuplicateMenuItem";
import { ExplodeMenuItem } from "./ExplodeMenuItem";
import { FloorMenuItems } from "./FloorMenuItems";
import { MakeHoleMenuItem } from "./MakeHoleMenuItem";
import { MirrorOrientationMenuItems } from "./MirrorOrientationMenuItems";
import { SelectAllOfTypeMenuItems } from "./SelectAllOfTypeMenuItems";
import { SnapToGridMenuItems } from "./SnapToGridMenuItems";
import { TeleporterDestinationMenuItem } from "./TeleporterDestinationMenuItem";

/**
 * the actions available on the selected items, each deciding for itself
 * whether it applies to them
 */
export const ItemActionMenuItems = () => (
  <>
    <DeleteMenuItem />
    <DuplicateMenuItem />
    <ExplodeMenuItem />
    <CoalesceMenuItem />
    <MakeHoleMenuItem />
    <FloorMenuItems />
    <ChangeBlocksDeadlinessMenuItem />
    <BlockStyleMenuItems />
    <ConfigFieldMenuItems field="disabled" />
    <ConfigFieldMenuItems field="wakesOn" />
    <DisappearingMenuItems />
    <ConfigFieldMenuItems field="locomotion" />
    <TeleporterDestinationMenuItem />
    <DoorGameEndMenuItem />
    <DirectionMenuItems />
    <MirrorOrientationMenuItems />
    <SnapToGridMenuItems />
    <SelectAllOfTypeMenuItems />
  </>
);
