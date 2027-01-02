import { editorStore } from "../../store/store";
import { roomPreviewsApi } from "./roomPreviewsApiSlice";

export const { forgetRoomPreviewsImage } =
  roomPreviewsApi.bindToStore(editorStore);
