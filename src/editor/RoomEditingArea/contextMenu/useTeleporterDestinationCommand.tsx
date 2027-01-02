import { useEditorAppSelector } from "../../../store/store";
import type { ActionCommand } from "../../commands/EditorCommand";
import {
  chooseTeleporterDestination,
  type TeleporterDestination,
} from "../../editorDialogs/chooseTeleporterDestination";
import type { EditorRoomId, EditorRoomItemId } from "../../editorTypes";
import {
  closeItemContextMenu,
  selectCurrentCampaignInProgress,
  selectCurrentCommittedRoomJson,
  selectCursorRoomId,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedTeleportersDestination,
} from "../../slice/levelEditorSlice";

/**
 * the command to choose where the selected teleporters lead, or undefined unless
 * teleporters are all that is selected
 */
export const useTeleporterDestinationCommand = ():
  ActionCommand | undefined => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomId = useEditorAppSelector(selectCursorRoomId);
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);
  const campaign = useEditorAppSelector(selectCurrentCampaignInProgress);
  const isCampaignRoomId = (roomId: string): roomId is EditorRoomId =>
    roomId in campaign.rooms;
  const isItemIdInRoom = (
    roomId: EditorRoomId,
    itemId: string,
  ): itemId is EditorRoomItemId => itemId in campaign.rooms[roomId].items;

  const destinationKeys = new Set<string>();
  let sharedDestination: TeleporterDestination | undefined;
  for (const id of selectedJsonItemIds) {
    const item = roomJson.items[id];
    if (item?.type !== "teleporter") {
      return undefined;
    }
    const {
      config: { toRoom, toItemId },
    } = item;
    destinationKeys.add(`${toRoom}/${toItemId}`);
    // only preselect a destination that is a real room (and item):
    sharedDestination =
      toRoom !== undefined && isCampaignRoomId(toRoom) ?
        {
          toRoom,
          toItemId:
            toItemId !== undefined && isItemIdInRoom(toRoom, toItemId) ?
              toItemId
            : undefined,
        }
      : undefined;
  }
  if (destinationKeys.size === 0) {
    return undefined;
  }

  return {
    type: "action",
    label: "Destination…",
    icon: <span class="text-single-line">Destination…</span>,
    tooltipContent: "Choose where the teleporter leads",
    toolbarClass: "w-auto px-1",
    action: () => async (dispatch) => {
      dispatch(closeItemContextMenu());
      const destination = await chooseTeleporterDestination({
        campaign,
        fromRoomId: roomId,
        teleporterIds: selectedJsonItemIds,
        // only one they all share:
        initialDestination:
          destinationKeys.size === 1 ? sharedDestination : undefined,
      });
      if (destination !== undefined) {
        dispatch(
          setSelectedTeleportersDestination({
            ...destination,
            timestamp: Date.now(),
          }),
        );
      }
    },
  };
};
