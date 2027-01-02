import { useEditorAppSelector } from "../../../store/store";
import { selectTool } from "../../slice/levelEditorSlice";
import { BlockStyleMenuItems } from "./BlockStyleMenuItems";
import { ChangeBlocksDeadlinessMenuItem } from "./ChangeBlocksDeadlinessMenuItem";
import { CoalesceMenuItem } from "./CoalesceMenuItem";
import { ConfigFieldMenuItems } from "./ConfigFieldMenuItems";
import { DeleteMenuItem } from "./DeleteMenuItem";
import { DirectionMenuItems } from "./DirectionMenuItems";
import { DoorGameEndMenuItem } from "./DoorGameEndMenuItem";
import { DuplicateMenuItem } from "./DuplicateMenuItem";
import { EditTargetsMenuItem } from "./EditTargetsMenuItem";
import { ExplodeMenuItem } from "./ExplodeMenuItem";
import { FlipSwitchMenuItem } from "./FlipSwitchMenuItem";
import { FloorMenuItems } from "./FloorMenuItems";
import { MakeHoleMenuItem } from "./MakeHoleMenuItem";
import { MirrorOrientationMenuItems } from "./MirrorOrientationMenuItems";
import { ScrollMenuItem } from "./ScrollMenuItem";
import { SelectAllOfTypeMenuItems } from "./SelectAllOfTypeMenuItems";
import { SnapToGridMenuItems } from "./SnapToGridMenuItems";
import { TargetedByMenuItems } from "./TargetedByMenuItems";
import { TeleporterDestinationMenuItem } from "./TeleporterDestinationMenuItem";

/**
 * the actions available on the selected items, each deciding for itself
 * whether it applies to them. None while the targets tool is used
 */
export const ItemActionMenuItems = () => {
  const isTargetsTool = useEditorAppSelector(
    (state) => selectTool(state).type === "targets",
  );

  if (isTargetsTool) {
    return null;
  }

  return (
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
      <ConfigFieldMenuItems field="disappearing" />
      <ConfigFieldMenuItems field="locomotion" />
      <TeleporterDestinationMenuItem />
      <ScrollMenuItem />
      <EditTargetsMenuItem />
      <FlipSwitchMenuItem />
      <DoorGameEndMenuItem />
      <DirectionMenuItems />
      <MirrorOrientationMenuItems />
      <SnapToGridMenuItems />
      <SelectAllOfTypeMenuItems />
      <TargetedByMenuItems />
    </>
  );
};
