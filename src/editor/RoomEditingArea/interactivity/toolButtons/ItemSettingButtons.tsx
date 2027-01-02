import { DirectionSwitch } from "./DirectionSwitch";
import { FloorTypeButtons } from "./FloorTypeButtons";
import { StartsSwitch } from "./StartsSwitch";
import { TeleporterDestinationButton } from "./TeleporterDestinationButton";

/**
 * the main settings of the items selected in the active open room, each deciding
 * for itself whether it applies to them
 */
export const ItemSettingButtons = () => (
  <>
    <TeleporterDestinationButton />
    <DirectionSwitch />
    <StartsSwitch />
    <FloorTypeButtons />
  </>
);
