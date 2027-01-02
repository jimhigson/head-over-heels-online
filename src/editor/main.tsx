import { TextureStyle } from "pixi.js";

import "./index.css";
import "./JsonRoomEditor/codiconFontOverrides.css";
import "./JsonRoomEditor/monacoTooltip.css";
// item behaviour cache must be registered before any in-play items are created:
import "../game/itemBehaviours/itemBehaviourCache";

import { render } from "preact";
import { Provider } from "react-redux";

import { installAppTickerAsPixiShared } from "../game/mainLoop/installAppTickerAsPixiShared";
import { installE2eAdvanceTimeHandle } from "../game/mainLoop/installE2eAdvanceTimeHandle";
import { store } from "../store/store";
import { syncSupabaseUserToStore } from "./auth/syncSupabaseUserToStore";
import { LevelEditorLoader } from "./LevelEditorLoader";
import { registerLoadedRoomCachesListener } from "./loadedRoomCache/loadedRoomCaches";
import { registerForgetRemovedRoomPreviewsListener } from "./roomPreview/registerForgetRemovedRoomPreviewsListener";
import { renderRoomPreviewImage } from "./roomPreview/renderRoomPreviewImage";
import { registerDrawRoomPreview } from "./roomPreview/roomPreviewsApiSlice";
import { registerNudgeCommitListeners } from "./slice/registerNudgeCommitListeners";
import { registerOpenRoomFromUrlListener } from "./slice/registerOpenRoomFromUrlListener";
import { registerOpenRoomsRestoredListener } from "./slice/registerOpenRoomsRestoredListener";
import { registerPinEditedRoomsTabsListener } from "./slice/registerPinEditedRoomsTabsListener";
import { registerRoomHistoryListener } from "./slice/registerRoomHistoryListener";
import { registerEditorWebMcpTools } from "./webMcp/registerEditorWebMcpTools";

if (import.meta.env.MODE === "visual-regression") {
  // during e2e tests, nothing ticks unles the test progresses time,
  // this needs to be done before anything renders:
  installE2eAdvanceTimeHandle();
}

// before any pixi renderer is created, since pixi reads Ticker.system on init:
installAppTickerAsPixiShared();
// before any pixi texture is created, including room previews' filter textures:
TextureStyle.defaultOptions.scaleMode = "nearest";

registerDrawRoomPreview(renderRoomPreviewImage);
registerForgetRemovedRoomPreviewsListener();
registerNudgeCommitListeners();
registerOpenRoomsRestoredListener();
registerPinEditedRoomsTabsListener();
registerRoomHistoryListener();
registerLoadedRoomCachesListener();
syncSupabaseUserToStore();
// after the others, so it changes an editor that is restored and following
// changes:
registerOpenRoomFromUrlListener();
registerEditorWebMcpTools();

render(
  <Provider store={store}>
    <LevelEditorLoader />
  </Provider>,
  document.getElementById("root")!,
);
