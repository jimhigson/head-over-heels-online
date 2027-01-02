import { useAppDispatch } from "../../../../store/hooks";
import { SwitchN } from "../../../../ui/Switch";
import { listedValueLabels } from "../../../configValueLabel";
import { setSelectedItemsDirection } from "../../../slice/levelEditorSlice";
import { switchSmallHeightClassNames } from "../../../toolbar/buttonSizeClassNames";
import { useSelectedItemsDirection } from "../../contextMenu/useSelectedItemsDirection";
import { useSelectedJsonItems } from "../../contextMenu/useSelectedJsonItems";

/**
 * a switch for the way the selected lifts start moving, or the selected
 * conveyors and lamps face. Hidden for any other selection
 */
export const DirectionSwitch = () => {
  const dispatch = useAppDispatch();
  const selectedJsonItems = useSelectedJsonItems();
  const maybeSelectedItemsDirection = useSelectedItemsDirection();

  const areLifts = selectedJsonItems.every(({ type }) => type === "lift");
  if (
    maybeSelectedItemsDirection === undefined ||
    !(
      areLifts ||
      selectedJsonItems.every(
        ({ type }) => type === "conveyor" || type === "lamp",
      )
    )
  ) {
    return null;
  }
  const { supportedDirections, direction } = maybeSelectedItemsDirection;

  return (
    <SwitchN
      class={switchSmallHeightClassNames}
      label={areLifts ? "Starts" : undefined}
      ariaLabel="Direction"
      tooltipContent={
        areLifts ? "The way it starts moving" : "The way it faces"
      }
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
