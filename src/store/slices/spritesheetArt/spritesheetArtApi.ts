import { store } from "../../store";
import { spritesheetArtApi } from "./spritesheetArtApiSlice";

export const { forgetSpritesheetArtOriginal, loadSpritesheetArtOriginal } =
  spritesheetArtApi.bindToStore(store);
