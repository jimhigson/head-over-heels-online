import { useAppDispatch } from "../../../store/hooks";
import { useEditorAppSelector } from "../../../store/store";
import { RoomSelect } from "../../../ui/RoomSelect";
import type { DirectionZ } from "../../../utils/vectors/vectors";
import type { EditorRoomId } from "../../editorTypes";
import {
  selectCursorRoomIdFromLevelEditorState,
  selectCursorSubRoomVerticalLink,
} from "../../slice/levelEditorSelectors";
import {
  changeToRoom,
  setRoomAboveOrBelow,
} from "../../slice/levelEditorSlice";
import { selectRoomHues } from "../../slice/selectRoomHues";
import { ToolbarButton } from "./ToolbarButton";

const RoomsAboveOrBelowSelectOrCreate = ({
  currentRoomId,
  direction,
}: {
  currentRoomId: EditorRoomId | undefined;
  direction: DirectionZ;
}) => {
  const campaignRoomHues = useEditorAppSelector(selectRoomHues);
  const currentlyEditingRoomId = useEditorAppSelector(({ levelEditor }) =>
    selectCursorRoomIdFromLevelEditorState(levelEditor),
  );
  const dispatch = useAppDispatch();

  const directionArrow = direction === "up" ? "⬆" : "⬇";
  return (
    <>
      <div class="flex flex-row gap-oneScaledPix w-full flex-wrap pt-1 items-center">
        <span class="text-lightGrey h-1 text-single-line">
          Room {directionArrow}
        </span>
        <div class="flex-grow" />
        <div class="flex flex-row gap-oneScaledPix">
          <ToolbarButton
            small
            ariaLabel={`Switch to room ${directionArrow}`}
            class="bg-highlightBeige w-max px-half"
            tooltipContent={`Switch to the room *${directionArrow}*`}
            disabled={!currentRoomId}
          >
            <span
              class="text-single-line"
              onClick={() =>
                currentRoomId && dispatch(changeToRoom(currentRoomId))
              }
            >
              {`Go ${directionArrow}`}
            </span>
          </ToolbarButton>
          <ToolbarButton
            small
            ariaLabel={`Add new room ${directionArrow}`}
            class=" bg-moss"
            tooltipContent={`Add a new room *${directionArrow}*`}
          >
            <span
              class="text-single-line"
              onClick={() =>
                dispatch(
                  setRoomAboveOrBelow({
                    direction,
                    createNew: true,
                  }),
                )
              }
            >
              +
            </span>
          </ToolbarButton>
          <ToolbarButton
            small
            ariaLabel={`Break link with room ${directionArrow}`}
            class="bg-midRed"
            tooltipContent={`Break the link with the room *${directionArrow}*`}
          >
            <span
              class="text-single-line"
              onClick={() =>
                dispatch(
                  setRoomAboveOrBelow({
                    direction,
                    createNew: false,
                    roomId: undefined,
                  }),
                )
              }
            >
              x
            </span>
          </ToolbarButton>
        </div>
      </div>
      <div class="flex flex-row gap-oneScaledPix w-full flex-wrap">
        <RoomSelect
          value={currentRoomId}
          roomHues={campaignRoomHues}
          excludeRoomIds={[currentlyEditingRoomId]}
          triggerButtonClassName="w-full"
          onSelect={(roomId) => {
            dispatch(
              setRoomAboveOrBelow({
                direction,
                createNew: false,
                roomId,
              }),
            );
          }}
          tooltipContent={`Select a room to place *${directionArrow}*`}
        />
      </div>
    </>
  );
};

export const RoomAboveSelectOrCreate = () => {
  const roomAboveId = useEditorAppSelector(({ levelEditor }) => {
    return selectCursorSubRoomVerticalLink(levelEditor, "up")?.room;
  });

  return (
    <>
      <RoomsAboveOrBelowSelectOrCreate
        currentRoomId={roomAboveId}
        direction="up"
      />
    </>
  );
};

export const RoomBelowSelectOrCreate = () => {
  const roomBelowId = useEditorAppSelector(({ levelEditor }) => {
    return selectCursorSubRoomVerticalLink(levelEditor, "down")?.room;
  });

  return (
    <>
      <RoomsAboveOrBelowSelectOrCreate
        currentRoomId={roomBelowId}
        direction="down"
      />
    </>
  );
};
