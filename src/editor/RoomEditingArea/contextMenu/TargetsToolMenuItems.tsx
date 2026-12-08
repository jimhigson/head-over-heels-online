import { editorStore, useEditorAppSelector } from "../../../store/store";
import { MenuHeader } from "../../../ui/menuBar/MenuHeader";
import { MenuItem } from "../../../ui/menuBar/MenuItem";
import { MenuNumberInput } from "../../../ui/menuBar/MenuNumberInput";
import { noopFunction } from "../../../utils/empty";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import {
  chooseTeleporterDestination,
  type TeleporterDestination,
} from "../../editorDialogs/chooseTeleporterDestination";
import type {
  EditorCampaign,
  EditorRoomId,
  EditorRoomItemId,
} from "../../editorTypes";
import { editTargetOptionsThunk } from "../../slice/editTargetOptionsThunk";
import {
  closeItemContextMenu,
  resetTool,
  selectCurrentCampaignInProgress,
  selectTargetsToolTargeting,
} from "../../slice/levelEditorSlice";
import {
  chosenTargetOptionChoice,
  targetOptionsWithChoice,
  targetOptionsWithSideState,
} from "../../targetsTool/targetOptionChoices";
import {
  type TargetOptionSetting,
  targetOptionSettings,
  targetSideNumberFields,
  type TargetsToolTargetType,
} from "../../targetsTool/targetOptionSettings";
import {
  sideStatesOf,
  type TargetOptions,
} from "../../targetsTool/targetOptionsInModifies";
import { targetOptionsOfTarget } from "../../targetsTool/TargetsToolTargeting";

/**
 * the settings of the targeters, with the label each is shown with
 */
const sides = [
  { side: "trueState", label: "on" },
  { side: "falseState", label: "off" },
] as const;

const choiceLabelled = (
  { choices }: TargetOptionSetting<TargetsToolTargetType>,
  label: string,
) => {
  const maybeChoice = choices.find((choice) => choice.label === label);
  if (import.meta.env.DEV && maybeChoice === undefined) {
    throw new Error(`no choice labelled ${label}`);
  }
  return maybeChoice!;
};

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

export type TargetsToolMenuItemsProps = {
  /**
   * the item right-clicked: one of the targets tool's targeters, or one of
   * their targets
   */
  jsonItemId: EditorRoomItemId;
};

/**
 * the targets tool's menu for an item: for a targeter, finishing; for a
 * target, the options it is targeted with
 */
export const TargetsToolMenuItems = ({
  jsonItemId,
}: TargetsToolMenuItemsProps) => {
  const targetsToolTargeting = useEditorAppSelector(selectTargetsToolTargeting);
  const campaign = useEditorAppSelector(selectCurrentCampaignInProgress);

  if (targetsToolTargeting === undefined) {
    return null;
  }

  if (targetsToolTargeting.targeterIds.has(jsonItemId)) {
    return (
      <>
        <MenuHeader
          label={`${targetsToolTargeting.roomJson.items[jsonItemId].type} ‘${jsonItemId}’`}
        />
        <CommandContextMenuItem
          command={{
            type: "action",
            label: "Finished editing targets",
            action: () => resetTool(),
          }}
        />
      </>
    );
  }

  const maybeTargetOptions = targetOptionsOfTarget(
    targetsToolTargeting,
    jsonItemId,
  );
  if (maybeTargetOptions === undefined) {
    return null;
  }
  const { targetJsonItem, options } = maybeTargetOptions;
  const editOptions = (edit: (options: TargetOptions) => TargetOptions) =>
    editTargetOptionsThunk(jsonItemId, edit);
  const sideStates = sideStatesOf(options);

  return (
    <>
      <MenuHeader label={`target ${targetJsonItem.type} ‘${jsonItemId}’`} />
      {targetOptionSettings[targetJsonItem.type].map(
        (setting: TargetOptionSetting<TargetsToolTargetType>) => (
          <CommandContextMenuItem
            key={setting.label}
            command={{
              type: "setting",
              label: setting.label,
              values: setting.choices.map(({ label }) => label),
              value: chosenTargetOptionChoice(options, setting)?.label,
              action: (choiceLabel) =>
                editOptions((currentOptions) =>
                  targetOptionsWithChoice(
                    currentOptions,
                    setting,
                    choiceLabelled(setting, choiceLabel),
                  ),
                ),
            }}
          />
        ),
      )}
      {targetSideNumberFields[targetJsonItem.type]?.flatMap(
        ({ field, label, allowsNone }) =>
          sides.map(({ side, label: sideLabel }) => {
            const itemLabel = `${label} for ${sideLabel}`;
            return (
              <MenuItem
                key={itemLabel}
                label={itemLabel}
                keepsMenuOpen
                onSelect={noopFunction}
                control={
                  <MenuNumberInput
                    ariaLabel={itemLabel}
                    // the field holds a number in this type's state:
                    value={
                      sideStates[side]?.[field] as null | number | undefined
                    }
                    allowsNone={allowsNone}
                    placeholder="unchanged"
                    onChange={(value) =>
                      editorStore.dispatch(
                        editOptions((currentOptions) =>
                          targetOptionsWithSideState(currentOptions, side, {
                            [field]: value,
                          }),
                        ),
                      )
                    }
                  />
                }
              />
            );
          }),
      )}
      {targetJsonItem.type === "teleporter" &&
        sides.map(({ side, label: sideLabel }) => (
          <CommandContextMenuItem
            key={side}
            command={{
              type: "action",
              label: `Destination for ${sideLabel}…`,
              action: () => async (dispatch) => {
                dispatch(closeItemContextMenu());
                const destination = await chooseTeleporterDestination({
                  campaign,
                  fromRoomId: targetsToolTargeting.roomId,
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
                        currentOptions,
                        side,
                        destination,
                      ),
                    ),
                  );
                }
              },
            }}
          />
        ))}
    </>
  );
};
