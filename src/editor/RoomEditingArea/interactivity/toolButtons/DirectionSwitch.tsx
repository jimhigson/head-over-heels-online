import { useAppDispatch } from "../../../../store/hooks";
import { SwitchN } from "../../../../ui/Switch";
import { configFieldLabel, listedValueLabels } from "../../../configValueLabel";
import { setSelectedItemsDirection } from "../../../slice/levelEditorSlice";
import { switchSmallHeightClassNames } from "../../../toolbar/buttonSizeClassNames";
import { useSelectedItemsDirection } from "../../contextMenu/useSelectedItemsDirection";

/**
 * a switch for the selected items' direction, shown as an arrow. Hidden unless
 * every selected item has a direction that can be changed
 */
export const DirectionSwitch = () => {
  const dispatch = useAppDispatch();
  const maybeSelectedItemsDirection = useSelectedItemsDirection();

  if (maybeSelectedItemsDirection === undefined) {
    return null;
  }
  const { supportedDirections, direction } = maybeSelectedItemsDirection;
  const label = configFieldLabel("direction");

  return (
    <SwitchN
      class={switchSmallHeightClassNames}
      // the arrow is clear enough to save the space a visible label takes:
      tooltipContent={label}
      ariaLabel={label}
      values={supportedDirections}
      valueLabels={listedValueLabels(supportedDirections)}
      value={direction}
      onChange={(newDirection) => {
        dispatch(
          setSelectedItemsDirection({
            direction: newDirection,
            timestamp: Date.now(),
          }),
        );
      }}
    />
  );
};
