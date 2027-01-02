import { useEditorAppSelector } from "../../store/store";
import { NonIdealState } from "../../ui/NonIdealState";
import { SpinnerHead } from "../../ui/Spinner";
import type { EditorRoomId } from "../editorTypes";
import { selectRoomFromLevelEditorState } from "../slice/levelEditorSelectors";
import { previewHeightPx, previewWidthPx } from "./renderRoomPreviewImage";
import { useRoomPreviewsImageRequest } from "./roomPreviewsApiSlice";

export type RoomPreviewProps = {
  roomId: EditorRoomId;
};

const previewBoxStyle = {
  width: `${previewWidthPx}px`,
  height: `${previewHeightPx}px`,
};

export const RoomPreview = ({ roomId }: RoomPreviewProps) => {
  const maybeRoom = useEditorAppSelector((state) =>
    selectRoomFromLevelEditorState(state.levelEditor, roomId),
  );
  const { data: maybeImageUrl, error } = useRoomPreviewsImageRequest(
    maybeRoom === undefined ? undefined : { roomId, room: maybeRoom },
    {
      // the room could have just been removed from the campaign:
      skip: maybeRoom === undefined,
      // has its own spinner, so the borders needn't show loading too:
      background: true,
    },
  );

  if (error !== undefined) {
    return (
      <NonIdealState
        text="Preview failed to load"
        class="bg-midRed text-white"
        // grows if the reason needs more room than a preview has:
        style={{
          width: previewBoxStyle.width,
          minHeight: previewBoxStyle.height,
        }}
      >
        <span class="text-multi-line whitespace-pre-line text-center w-full px-1 [overflow-wrap:anywhere]">
          {error.map(({ message }) => message).join("\n")}
        </span>
      </NonIdealState>
    );
  }

  // while an edited room is drawn again, this is how it was before:
  if (maybeImageUrl !== undefined) {
    return (
      <img
        src={maybeImageUrl}
        alt={`preview of room ${roomId}`}
        width={previewWidthPx}
        height={previewHeightPx}
        class="[image-rendering:pixelated]"
        style={previewBoxStyle}
      />
    );
  }

  return (
    <div style={previewBoxStyle} class="bg-pureBlack">
      <SpinnerHead />
    </div>
  );
};
