import { Fragment } from "preact";
import type { UnknownRecord } from "type-fest";

import { numberPlaceholder } from "../../../model/json/ConfigFromEnumerableValues";
import type { ControllerJsonItem } from "../../../model/json/ControllerJsonItem";
import { getControlledItemIdsForControllerItem } from "../../../model/json/getControlledItemIdsForControllerItem";
import { booleanValues } from "../../../model/json/utilityJsonConfigTypes";
import { editorStore, useEditorAppSelector } from "../../../store/store";
import { MenuItem } from "../../../ui/menuBar/MenuItem";
import { MenuNumberInput } from "../../../ui/menuBar/MenuNumberInput";
import { noopFunction } from "../../../utils/empty";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { configFieldLabel, leftOutValueLabel } from "../../configValueLabel";
import {
  chooseTeleporterDestination,
  type TeleporterDestination,
} from "../../editorDialogs/chooseTeleporterDestination";
import type {
  EditorCampaign,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../../editorTypes";
import { jsonItemsLabel } from "../../jsonItemsLabel";
import { editTargetOptionsThunk } from "../../slice/editTargetOptionsThunk";
import {
  closeItemContextMenu,
  selectCurrentCampaignInProgress,
  toggleItemAsTargeted,
} from "../../slice/levelEditorSlice";
import type { TargetingControllers } from "../../targetsTool/TargetingControllers";
import {
  sideStatesOf,
  type TargetOptions,
} from "../../targetsTool/targetOptionsInControls";
import { targetOptionsOfTarget } from "../../targetsTool/targetOptionsOfTarget";
import { targetOptionsSettingValue } from "../../targetsTool/targetOptionsSettingValue";
import { targetOptionsWithShorthand } from "../../targetsTool/targetOptionsWithShorthand";
import { targetOptionsWithSideState } from "../../targetsTool/targetOptionsWithSideState";
import { targetsToolFields } from "../../targetsTool/targetsToolFields";
import { teleporterDestinationSideState } from "../../targetsTool/teleporterDestinationSideState";
import { ItemTypeIcons } from "../interactivity/toolButtons/ItemTypeIcons";
import { ConfigFieldSwitchMenuItem } from "./ConfigFieldSwitchMenuItem";
import { SwitchMenuItem } from "./SwitchMenuItem";

/**
 * the settings of the controllers, with the label each is shown with
 */
const sides = [
  { side: "trueState", label: "on" },
  { side: "falseState", label: "off" },
] as const;

/**
 * where a teleporter is sent for a setting, if it is to a room (and item)
 * still in the campaign
 */
const teleporterDestinationOf = (
  campaign: EditorCampaign,
  sideState: Readonly<Record<string, unknown>> | undefined,
): TeleporterDestination | undefined => {
  const toRoom = sideState?.toRoom as EditorRoomId | undefined;
  if (toRoom === undefined || !(toRoom in campaign.rooms)) {
    return undefined;
  }
  const toItemId = sideState?.toItemId as EditorRoomItemId | undefined;
  return {
    toRoom,
    toItemId:
      toItemId !== undefined && toItemId in campaign.rooms[toRoom].items ?
        toItemId
      : undefined,
  };
};

export type TargetOptionsMenuItemsProps = {
  /**
   * all joysticks, or all switches, buttons and timers - that target the item
   * with the same options, if at all
   */
  controllers: TargetingControllers;
  /**
   * an item the controllers can target
   */
  jsonItemId: EditorRoomItemId;
};

/**
 * whether controllers target an item, and the options they target it with
 */
export const TargetOptionsMenuItems = ({
  controllers,
  jsonItemId,
}: TargetOptionsMenuItemsProps) => {
  const campaign = useEditorAppSelector(selectCurrentCampaignInProgress);

  const roomJson = campaign.rooms[controllers.roomId] as EditorRoomJson;
  const controllerJsonItems = controllers.controllerItemIds.map(
    (controllerId) => [controllerId, roomJson.items[controllerId]] as const,
  );
  // a controller is in one group, so its id is this group's items' value
  // scope, telling them from other groups':
  const [[firstControllerId, firstController]] = controllerJsonItems;
  // the controllers all target the same, so the first speaks for all:
  const isTargeted = getControlledItemIdsForControllerItem(
    // the controllers' items are controllers:
    firstController as ControllerJsonItem<EditorRoomId, EditorRoomItemId>,
    roomJson,
  ).some((controlledItemId) => controlledItemId === jsonItemId);
  const targetThis = (
    <SwitchMenuItem
      label={`Target by ${jsonItemsLabel(controllerJsonItems)}`}
      icon={
        <ItemTypeIcons
          jsonItems={controllerJsonItems.map(([, jsonItem]) => jsonItem)}
          scenery={roomJson.planet}
        />
      }
      // heads the options it is targeted with:
      isHeading={isTargeted}
      valueScope={firstControllerId}
      values={booleanValues}
      value={isTargeted}
      action={() =>
        toggleItemAsTargeted({ controllers, jsonItemId, timestamp: Date.now() })
      }
    />
  );

  const maybeTargetOptions = targetOptionsOfTarget(
    roomJson,
    controllers.controllerItemIds,
    jsonItemId,
  );
  if (maybeTargetOptions === undefined) {
    // untargeted, or targeted by joysticks, which have no options:
    return targetThis;
  }
  const { targetJsonItem, options } = maybeTargetOptions;
  const editOptions = (edit: (options: TargetOptions) => TargetOptions) =>
    editTargetOptionsThunk(controllers, jsonItemId, edit);
  const optionsRecord: UnknownRecord = options;
  const sideStates = sideStatesOf(options);

  const settingMenuItems = (
    field: string,
    /**
     * the values each setting's state can give the field
     */
    listedValues: readonly unknown[],
  ) =>
    field === "toRoom" ?
      sides.map(({ side, label: sideLabel }) => (
        <CommandContextMenuItem
          key={`${field} ${side}`}
          valueScope={firstControllerId}
          command={{
            type: "action",
            label: `Destination for ${sideLabel}…`,
            action: () => async (dispatch) => {
              dispatch(closeItemContextMenu());
              const destination = await chooseTeleporterDestination({
                campaign,
                fromRoomId: controllers.roomId,
                teleporterIds: [jsonItemId],
                initialDestination: teleporterDestinationOf(
                  campaign,
                  sideStates[side],
                ),
              });
              if (destination !== undefined) {
                dispatch(
                  editOptions((currentOptions) =>
                    targetOptionsWithSideState(
                      targetJsonItem,
                      currentOptions,
                      side,
                      teleporterDestinationSideState(
                        destination,
                        campaign,
                        controllers.roomId,
                        jsonItemId,
                      ),
                    ),
                  ),
                );
              }
            },
          }}
        />
      ))
    : listedValues.includes(numberPlaceholder) ?
      sides.map(({ side, label: sideLabel }) => {
        const itemLabel = configFieldLabel(field, `for ${sideLabel}`);
        return (
          <MenuItem
            key={itemLabel}
            label={itemLabel}
            valueScope={firstControllerId}
            keepsMenuOpen
            onSelect={noopFunction}
            control={
              <MenuNumberInput
                ariaLabel={itemLabel}
                // the field holds a number in this type's state:
                value={
                  targetOptionsSettingValue(
                    targetJsonItem,
                    options,
                    side,
                    field,
                  ) as null | number | undefined
                }
                allowsNone={listedValues.includes(null)}
                placeholder={leftOutValueLabel}
                onChange={(value) =>
                  editorStore.dispatch(
                    editOptions((currentOptions) =>
                      targetOptionsWithSideState(
                        targetJsonItem,
                        currentOptions,
                        side,
                        { [field]: value },
                      ),
                    ),
                  )
                }
              />
            }
          />
        );
      })
    : sides.map(({ side, label: sideLabel }) => (
        <ConfigFieldSwitchMenuItem
          key={`${field} ${side}`}
          field={field}
          qualifier={`for ${sideLabel}`}
          valueScope={firstControllerId}
          // left out, the target is left unchanged:
          listedValues={[undefined, ...listedValues]}
          // a shorthand giving the field shows what it gives:
          value={targetOptionsSettingValue(
            targetJsonItem,
            options,
            side,
            field,
          )}
          action={(value) =>
            editOptions((currentOptions) =>
              targetOptionsWithSideState(targetJsonItem, currentOptions, side, {
                [field]: value,
              }),
            )
          }
        />
      ));

  return (
    <>
      {targetThis}
      {targetsToolFields(targetJsonItem.type, campaign).map(
        ({ field, shorthands, settingValues }) => (
          <Fragment key={field}>
            {/* shorthands directly above the states giving the same field: */}
            {shorthands.map(([shorthandName, listedValues]) => (
              <ConfigFieldSwitchMenuItem
                key={shorthandName}
                field={shorthandName}
                valueScope={firstControllerId}
                // left out, the target is left unchanged:
                listedValues={[undefined, ...listedValues]}
                value={optionsRecord[shorthandName]}
                action={(value) =>
                  editOptions((currentOptions) =>
                    targetOptionsWithShorthand(
                      targetJsonItem.type,
                      currentOptions,
                      shorthandName,
                      value,
                    ),
                  )
                }
              />
            ))}
            {settingValues !== undefined &&
              settingMenuItems(field, settingValues)}
          </Fragment>
        ),
      )}
    </>
  );
};
