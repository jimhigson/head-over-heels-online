import { TextureStyle } from "pixi.js";

import "./index.css";
import "./JsonRoomEditor/codiconFontOverrides.css";
import "./JsonRoomEditor/monacoTooltip.css";
// item behaviour cache must be registered before any in-play items are created:
import "../game/itemBehaviours/itemBehaviourCache";

import { render } from "preact";
import { Provider } from "react-redux";
import { SWRConfig } from "swr";

import { installAppTickerAsPixiShared } from "../game/mainLoop/installAppTickerAsPixiShared";
import { installE2eAdvanceTimeHandle } from "../game/mainLoop/installE2eAdvanceTimeHandle";
import { store } from "../store/store";
import { swrConfig } from "../swrConfig";
import { LevelEditorLoader } from "./LevelEditorLoader";
import { registerLoadedRoomCachesListener } from "./loadedRoomCache/loadedRoomCaches";
import { registerRoomPreviewSnapshotListeners } from "./roomPreview/roomPreviewListeners";
import { registerNudgeCommitListeners } from "./slice/registerNudgeCommitListeners";
import { registerOpenRoomFromUrlListener } from "./slice/registerOpenRoomFromUrlListener";
import { registerOpenRoomsRestoredListener } from "./slice/registerOpenRoomsRestoredListener";
import { registerPinEditedRoomsTabsListener } from "./slice/registerPinEditedRoomsTabsListener";
import { registerRoomHistoryListener } from "./slice/registerRoomHistoryListener";
import { keepSupabaseUserUpToDate } from "./toolbar/useSupabaseUser";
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

registerRoomPreviewSnapshotListeners();
registerNudgeCommitListeners();
registerOpenRoomsRestoredListener();
registerPinEditedRoomsTabsListener();
registerRoomHistoryListener();
registerLoadedRoomCachesListener();
// after the others, so it changes an editor that is restored and following
// changes:
registerOpenRoomFromUrlListener();
registerEditorWebMcpTools();
keepSupabaseUserUpToDate();

render(
  <Provider store={store}>
    <SWRConfig value={swrConfig}>
      <LevelEditorLoader />
    </SWRConfig>
  </Provider>,
  document.getElementById("root")!,
);
