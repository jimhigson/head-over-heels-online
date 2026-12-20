import nanoEqual from "nano-equal";
import type { UnknownRecord } from "type-fest";

import type { CampaignDirectoryDao } from "../../db/getAllUsersLatestCampaigns";
import { sequelCampaignLocator } from "../../gameInfo";
import { allVerifiers } from "../../model/json/verification/allVerifiers";
import type { CampaignVerificationIssue } from "../../model/json/verification/CampaignVerification";
import { fixAllVerificationIssues } from "../../model/json/verification/fixAllVerificationIssues";
import { verificationGraph } from "../../model/json/verification/helpers/verificationGraph";
import type { VerificationCampaign } from "../../model/json/verification/verificationTypes";
import {
  type DbCampaignLocator,
  latestCampaignVersion,
} from "../../model/modelTypes";
import { loadCampaignsDirectory } from "../../store/slices/campaigns/campaignsApiSlice";
import { type EditorRootState, editorStore } from "../../store/store";
import { emptyObject } from "../../utils/empty";
import { objectEntriesIter, valuesIter } from "../../utils/entries";
import { queryJsonPattern } from "../../utils/jsonPattern/queryJsonPattern";
import { setJsonPattern } from "../../utils/jsonPattern/setJsonPattern";
import {
  directionsXyz4,
  type DirectionXyz4,
  type Xy,
} from "../../utils/vectors/vectors";
import { jsonResult } from "../../webMcp/jsonResult";
import { getModelContext } from "../../webMcp/modelContext";
import { reduxWebMcpTools } from "../../webMcp/reduxWebMcpTools";
import {
  campaignIsSaved,
  type EditorCampaign,
  type EditorRoomId,
  type EditorRoomItemId,
} from "../editorTypes";
import { openPlaytest, playtestUrl } from "../playtestUrl";
import { dropItemsOnRoomThunk } from "../slice/dropItemsOnRoomThunk";
import { insertRoomInDirectionThunk } from "../slice/insertRoomInDirectionThunk";
import {
  addRoom,
  campaignJsonAutoFixed,
  closeOtherRoomTabs,
  closeRoomTab,
  type LevelEditorSliceAction,
  pinRoomTab,
  roomJsonEdited,
  selectCurrentCampaignInProgress,
  selectCurrentCommittedRoomJson,
  selectCursorRoomId,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  selectCursorSubRoomId,
  selectFocusedTabGroupId,
  selectItem,
  selectPlaytestOptions,
  selectRoom,
  selectTabGroupRoomIds,
  selectTabGroups,
  selectTool,
} from "../slice/levelEditorSlice";
import {
  maybeLayoutNode,
  tabGroupTabs,
  type TabInGroup,
  tabOpenRoom,
} from "../slice/PaneLayout";
import {
  loadCampaignIntoEditor,
  revertPressed,
  saveCampaign,
  saveCampaignAs,
  saveOutcomeShown,
  type SaveResult,
} from "../slice/saveAndLoadCampaignThunks";
import { validateRoomJson } from "../validateRoomJson";
import { selectVerification } from "../verify/useVerifyCampaign";

const isXy = (value: unknown): value is Xy =>
  typeof value === "object" &&
  value !== null &&
  "x" in value &&
  typeof value.x === "number" &&
  "y" in value &&
  typeof value.y === "number";

const isDirectionXyz4 = (value: unknown): value is DirectionXyz4 =>
  directionsXyz4.some((direction) => direction === value);

const currentIssues = () => selectVerification(editorStore.getState());

/** the open campaign, as the verifiers see it (plain-string ids) */
const openCampaign = (): VerificationCampaign =>
  selectCurrentCampaignInProgress(
    editorStore.getState(),
  ) as VerificationCampaign;

/** apply a verifier's fixed campaign, as the verify dialog's Fix buttons do */
const loadFixedCampaign = (campaign: VerificationCampaign) =>
  editorStore.dispatch(
    campaignJsonAutoFixed({ campaign: campaign as EditorCampaign }),
  );

/** issueData as it reads after a trip through json (eg, no undefined fields) */
const asJsonData = (issueData: unknown): unknown =>
  issueData === undefined ? undefined : JSON.parse(JSON.stringify(issueData));

const verificationIssueAsJson = ({
  severity,
  verifier,
  msg,
  roomId,
  itemIds,
  fixable,
  fixText,
  issueData,
}: CampaignVerificationIssue<unknown>) => ({
  severity,
  verifier: verifier.name,
  msg,
  roomId,
  itemIds,
  fixable,
  fixText,
  // passed back unchanged to fixVerificationIssue to identify the issue:
  issueData: asJsonData(issueData),
});

const saveResultAsJson = (saveResult: SaveResult) =>
  saveResult.status === "fulfilled" ?
    jsonResult({
      saved: selectCurrentCampaignInProgress(editorStore.getState()).locator,
    })
  : jsonResult({ saveFailed: saveResult.reason });

const playtestInputSchema = {
  type: "object",
  properties: {
    fromStart: {
      type: "boolean",
      description:
        "start at the campaign's start; default the editor's playtest option",
    },
    playAsHeels: {
      type: "boolean",
      description: "play as heels; default the editor's playtest option",
    },
  },
};

/** the playtest url, with the editor's playtest options unless overridden */
const playtestUrlForInput = async ({
  fromStart,
  playAsHeels,
}: UnknownRecord): Promise<string> => {
  const state = editorStore.getState();
  const playtestOptions = selectPlaytestOptions(state);
  return playtestUrl(state, {
    ...playtestOptions,
    fromStart:
      typeof fromStart === "boolean" ? fromStart : playtestOptions.fromStart,
    playAsHeels:
      typeof playAsHeels === "boolean" ? playAsHeels : (
        playtestOptions.playAsHeels
      ),
  });
};

/**
 * the user ids going by a username, from the same directory the Open dialog
 * lists; users without a username all show as `anon`
 */
const userIdsForUsername = async (username: string): Promise<string[]> => {
  const campaignDirectoryResult = await loadCampaignsDirectory(
    editorStore,
    { publishedOnly: false },
    { forceNewRequest: true },
  );
  const campaignDirectoryDao: CampaignDirectoryDao =
    campaignDirectoryResult.status === "fulfilled" ?
      campaignDirectoryResult.value
    : emptyObject;
  return valuesIter(campaignDirectoryDao)
    .filter(({ user }) => user.username === username)
    .map(({ user }) => user.id)
    .toArray();
};

/**
 * the latest version of the campaign a `loadCampaign` call asks for - or why it
 * can't be found
 */
const requestedCampaignLocator = async (
  username: unknown,
  campaignName: unknown,
): Promise<DbCampaignLocator | string> => {
  if (username === undefined && campaignName === undefined) {
    return sequelCampaignLocator;
  }
  if (typeof username !== "string" || typeof campaignName !== "string") {
    return "give both username and campaignName, or neither for the sequel";
  }
  const [userId, ...otherUserIds] = await userIdsForUsername(username);
  if (userId === undefined) {
    return `no user named ${username}`;
  }
  if (otherUserIds.length > 0) {
    return `several users are named ${username}`;
  }
  return { type: "db", userId, campaignName, version: latestCampaignVersion };
};

/**
 * the panes in layout order, each with its tabs in order, as the tools report
 * them
 */
const panesForTools = (editorState: EditorRootState) => {
  const focusedTabGroupId = selectFocusedTabGroupId(editorState);
  const {
    levelEditor: { layout },
  } = editorState;
  return selectTabGroups(editorState).map((tabGroup) => ({
    isFocused: tabGroup.id === focusedTabGroupId,
    tabs: tabGroupTabs(layout, tabGroup).map((tab) => {
      const { roomId, cameraAngle } = tabOpenRoom(layout, tab);
      return {
        roomId,
        isPreview: tab.isPreview,
        isFront: tab.id === tabGroup.frontTabId,
        cameraAngle,
      };
    }),
  }));
};

/**
 * a tool that dispatches one room-tab action on a room's tab in the focused
 * pane, returning the panes after
 */
const roomTabTool = (
  name: string,
  description: string,
  roomTabAction: (tabInGroup: TabInGroup) => LevelEditorSliceAction,
): WebMCP.ModelContextTool => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties: { roomId: { type: "string" } },
    required: ["roomId"],
  },
  async execute({ roomId }) {
    if (typeof roomId !== "string") {
      return jsonResult("roomId must be a string");
    }
    const editorState = editorStore.getState();
    const tabGroupId = selectFocusedTabGroupId(editorState);
    const tabIndex = selectTabGroupRoomIds(editorState, tabGroupId).indexOf(
      roomId as EditorRoomId,
    );
    const tabId = maybeLayoutNode(editorState.levelEditor.layout, tabGroupId)
      ?.children[tabIndex];
    if (tabId === undefined) {
      return jsonResult(`room ${roomId} has no tab in the focused pane`);
    }
    editorStore.dispatch(roomTabAction({ tabGroupId, tabId }));
    return jsonResult({ panes: panesForTools(editorStore.getState()) });
  },
});

const editorWebMcpTools: WebMCP.ModelContextTool[] = [
  {
    name: "getUsageSkill",
    description:
      "read this first: a guide (markdown) to using these editor tools well - what each does, recipes for common edits, and keeping the campaign free of verification issues",
    inputSchema: { type: "object", properties: {} },
    async execute() {
      // loaded only when asked for, so the guide isn't in the editor's bundle:
      const { default: usageSkill } =
        await import("../../../.claude/skills/editor-webmcp/SKILL.md?raw");
      return { content: [{ type: "text", text: usageSkill }] };
    },
  },
  ...reduxWebMcpTools,
  {
    name: "getCurrentRoomId",
    description: "the id of the room the editor is currently showing",
    inputSchema: { type: "object", properties: {} },
    execute: async () => jsonResult(selectCursorRoomId(editorStore.getState())),
  },
  {
    name: "getCurrentRoomJson",
    description: "the json of the room the editor is currently showing",
    inputSchema: { type: "object", properties: {} },
    execute: async () =>
      jsonResult(selectCurrentCommittedRoomJson(editorStore.getState())),
  },
  {
    name: "getRoomItems",
    description:
      'a room\'s items, or just the parts of them a pattern picks out - the current room unless roomId is given. Without a pattern, returns `{ itemId: item }`. A pattern is dot-separated parts, the first matching item ids; each part is a key (`door1`), `*` (any key), a prefix (`door*`) or an attribute selector (`[type=door]`, `[config.which=skiHead]`) matching keys whose value has that property. Returns `{ path: value }` for each match, eg `[type=door].config.toRoom` → `{ "door1.config.toRoom": "room_2" }`. Prefer this to getCurrentRoomJson, to fetch only what is needed',
    inputSchema: {
      type: "object",
      properties: {
        pattern: {
          type: "string",
          description:
            "eg `door1`, `[type=door]`, `[config.which=skiHead].position`, `*.position.z`",
        },
        roomId: { type: "string", description: "default the current room" },
      },
    },
    async execute({ pattern, roomId }) {
      const editorState = editorStore.getState();
      const room = selectRoom(
        editorState,
        typeof roomId === "string" ?
          (roomId as EditorRoomId)
        : selectCursorRoomId(editorState),
      );
      if (room === undefined) {
        return jsonResult(`no room ${String(roomId)}`);
      }
      return jsonResult(
        typeof pattern === "string" ?
          queryJsonPattern(room.items, pattern)
        : room.items,
      );
    },
  },
  {
    name: "getSelectedItems",
    description:
      "the items selected in the current room, as item id -> item json",
    inputSchema: { type: "object", properties: {} },
    async execute() {
      const editorState = editorStore.getState();
      return jsonResult(
        Object.fromEntries(
          selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections(
            editorState,
          ).map((itemId) => [itemId, selectItem(editorState, itemId)]),
        ),
      );
    },
  },
  {
    name: "listRooms",
    description: "every room in the open campaign, as {id, planet}",
    inputSchema: { type: "object", properties: {} },
    execute: async () =>
      jsonResult(
        objectEntriesIter(
          selectCurrentCampaignInProgress(editorStore.getState()).rooms,
        )
          .map(([id, { planet }]) => ({ id, planet }))
          .toArray(),
      ),
  },
  {
    name: "getOpenCampaign",
    description: "the open campaign's locator (user, name, version) and meta",
    inputSchema: { type: "object", properties: {} },
    async execute() {
      const { locator, meta } = selectCurrentCampaignInProgress(
        editorStore.getState(),
      );
      return jsonResult({ locator, meta });
    },
  },
  {
    name: "getEditorView",
    description:
      "the editor's ui state: current tool, current sub-room, grid resolution and its panes (in layout order, each with its tabs in order; each tab's room is viewed from its own camera angle; isPreview tabs are replaced by the next room browsed to; the focused pane's front tab is the current room)",
    inputSchema: { type: "object", properties: {} },
    async execute() {
      const editorState = editorStore.getState();
      return jsonResult({
        tool: selectTool(editorState),
        subRoomId: selectCursorSubRoomId(editorState),
        gridResolution: editorState.levelEditor.gridResolution,
        panes: panesForTools(editorState),
      });
    },
  },
  {
    name: "loadCampaign",
    description:
      "load a campaign from the db into the editor, as the Open dialog does; discards unsaved changes. Omit username and campaignName for the sequel",
    inputSchema: {
      type: "object",
      properties: {
        username: { type: "string", description: "the campaign's author" },
        campaignName: { type: "string" },
        version: {
          type: "number",
          description: "the version to load; default latest",
        },
      },
    },
    async execute({ username, campaignName, version }) {
      const locatorOrProblem = await requestedCampaignLocator(
        username,
        campaignName,
      );
      if (typeof locatorOrProblem === "string") {
        return jsonResult(locatorOrProblem);
      }
      const campaignLocator = {
        ...locatorOrProblem,
        version: typeof version === "number" ? version : latestCampaignVersion,
      };
      const campaignBefore = selectCurrentCampaignInProgress(
        editorStore.getState(),
      );
      await editorStore.dispatch(loadCampaignIntoEditor(campaignLocator));
      const campaignAfter = selectCurrentCampaignInProgress(
        editorStore.getState(),
      );
      // a failed load leaves the open campaign untouched
      return campaignAfter !== campaignBefore ?
          jsonResult({ loaded: campaignAfter.locator })
        : jsonResult({ couldNotLoad: campaignLocator });
    },
  },
  roomTabTool(
    "closeRoomTab",
    "close a room's tab in the focused pane, as its x does; the last tab can't be closed. Closing the current room's tab moves to the next tab, or another pane if it was its pane's only tab",
    closeRoomTab,
  ),
  roomTabTool(
    "closeOtherRoomTabs",
    "close every tab in the focused pane but the room's own, as its tab's context menu does; the room becomes current",
    closeOtherRoomTabs,
  ),
  roomTabTool(
    "pinRoomTab",
    "keep a room's preview tab in the focused pane open when other rooms are browsed to, as double-clicking it does",
    pinRoomTab,
  ),
  {
    name: "revertCampaign",
    description:
      "reload the open campaign as last saved, as the toolbar's revert button does; discards unsaved changes",
    inputSchema: { type: "object", properties: {} },
    async execute() {
      const campaign = selectCurrentCampaignInProgress(editorStore.getState());
      if (!campaignIsSaved(campaign)) {
        return jsonResult(
          "the campaign has never been saved: nothing to revert to",
        );
      }
      await editorStore.dispatch(revertPressed());
      return jsonResult({
        reverted: selectCurrentCampaignInProgress(editorStore.getState())
          .locator,
      });
    },
  },
  {
    name: "addRoom",
    description:
      "add a new, unconnected room with the current room's scenery, as the toolbar's add room button does; it becomes the current room",
    inputSchema: {
      type: "object",
      properties: {
        roomSize: {
          type: "object",
          description: "size in blocks; default 8×8",
          properties: { x: { type: "number" }, y: { type: "number" } },
          required: ["x", "y"],
        },
      },
    },
    async execute({ roomSize }) {
      editorStore.dispatch(
        addRoom({ roomSize: isXy(roomSize) ? roomSize : undefined }),
      );
      return jsonResult({
        addedRoomId: selectCursorRoomId(editorStore.getState()),
      });
    },
  },
  {
    name: "moveItemsToRoom",
    description:
      "move items from the current room to another, as dropping them on its map tile does: they keep their offset from the room's corner, nudged to the nearest whole-block spot free of collisions (sideways preferred to stacking up). Walls, floors and doors stay behind. The other room becomes the current room, with the items selected. Returns their new ids, or why they couldn't move",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "the room to move them to" },
        subRoomId: {
          type: "string",
          description: "the sub-room to move them into; default the whole room",
        },
        itemIds: {
          type: "array",
          items: { type: "string" },
          description: "default the selected items",
        },
      },
      required: ["roomId"],
    },
    async execute({ roomId, subRoomId, itemIds }) {
      if (typeof roomId !== "string") {
        return jsonResult("roomId must be a string");
      }
      const editorState = editorStore.getState();
      const placement = editorStore.dispatch(
        dropItemsOnRoomThunk({
          fromRoomId: selectCursorRoomId(editorState),
          fromSubRoomId: selectCursorSubRoomId(editorState),
          itemIds:
            Array.isArray(itemIds) ?
              (itemIds as EditorRoomItemId[])
            : selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections(
                editorState,
              ),
          toRoomId: roomId as EditorRoomId,
          toSubRoomId: typeof subRoomId === "string" ? subRoomId : "*",
        }),
      );
      return placement === undefined ?
          jsonResult(
            "not moved: same room, unknown room, nothing movable, or nowhere free for them",
          )
        : jsonResult({
            currentRoomId: selectCursorRoomId(editorStore.getState()),
            movedItemIds:
              selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections(
                editorStore.getState(),
              ),
          });
    },
  },
  {
    name: "insertRoom",
    description:
      "add a new room next to the current one, as the map's insert buttons do: left/right/away/towards insert beside it, up/down create a room above/below. It becomes the current room",
    inputSchema: {
      type: "object",
      properties: {
        direction: {
          type: "string",
          enum: [...directionsXyz4],
        },
      },
      required: ["direction"],
    },
    async execute({ direction }) {
      if (!isDirectionXyz4(direction)) {
        return jsonResult(
          `direction must be one of ${directionsXyz4.join(", ")}`,
        );
      }
      editorStore.dispatch(insertRoomInDirectionThunk(direction));
      return jsonResult({
        currentRoomId: selectCursorRoomId(editorStore.getState()),
      });
    },
  },
  {
    name: "saveCampaign",
    description:
      "save the open campaign to the db as a new version, as the toolbar's save button does; give campaignName to save under that name, as the Save As dialog does. Needs the user signed in. Saving onto another existing campaign of the user's returns needsConfirmation - ask the user, then call again with overwriteConfirmed",
    inputSchema: {
      type: "object",
      properties: {
        campaignName: {
          type: "string",
          description:
            "save as this name; default the campaign's current name. Required for a never-saved campaign",
        },
        publish: {
          type: "boolean",
          description:
            "with campaignName: whether to publish; default the campaign's current setting",
        },
        overwriteConfirmed: {
          type: "boolean",
          description:
            "the user agreed to stack a new version onto the existing campaign with this name",
        },
      },
    },
    async execute({ campaignName, publish, overwriteConfirmed }) {
      const campaign = selectCurrentCampaignInProgress(editorStore.getState());
      if (typeof campaignName !== "string") {
        if (!campaignIsSaved(campaign)) {
          return jsonResult(
            "the campaign has never been saved: give a campaignName",
          );
        }
        const saveResult = await editorStore.dispatch(saveCampaign());
        editorStore.dispatch(saveOutcomeShown(saveResult));
        return saveResultAsJson(saveResult);
      }
      const saveAsResult = await editorStore.dispatch(
        saveCampaignAs({
          campaignName,
          publish:
            typeof publish === "boolean" ? publish : (
              (campaign.meta?.published ?? false)
            ),
          overwriteConfirmed: overwriteConfirmed === true,
        }),
      );
      if (saveAsResult.needsConfirmation) {
        return jsonResult({
          needsConfirmation: `${campaignName} already exists (latest version ${saveAsResult.latest}) - confirm with the user before overwriting`,
        });
      }
      editorStore.dispatch(saveOutcomeShown(saveAsResult.saveResult));
      return saveResultAsJson(saveAsResult.saveResult);
    },
  },
  {
    name: "setRoomItems",
    description:
      "add, replace or remove items in the current room, by id, as one undoable edit: each value is a whole item ({type, config, position} - see the room json) or null to remove it. Returns the room's item count. Check getVerificationIssues afterwards",
    inputSchema: {
      type: "object",
      properties: {
        items: {
          type: "object",
          description: "item id -> item json, or null to remove",
          additionalProperties: { type: ["object", "null"] },
        },
      },
      required: ["items"],
    },
    async execute({ items }) {
      if (typeof items !== "object" || items === null) {
        return jsonResult("items must be an object of id -> item or null");
      }
      const roomJson = selectCurrentCommittedRoomJson(editorStore.getState());
      const newItems: UnknownRecord = { ...roomJson.items };
      for (const [id, item] of Object.entries(items)) {
        if (item === null) {
          delete newItems[id];
        } else {
          newItems[id] = item;
        }
      }
      const newRoomJson: unknown = { ...roomJson, items: newItems };
      if (!validateRoomJson(newRoomJson)) {
        return jsonResult({ notApplied: validateRoomJson.errors });
      }
      editorStore.dispatch(
        roomJsonEdited({ roomJson: newRoomJson, timestamp: Date.now() }),
      );
      return jsonResult({
        roomId: selectCursorRoomId(editorStore.getState()),
        itemCount: Object.keys(newItems).length,
      });
    },
  },
  {
    name: "setRoomItemValues",
    description:
      'set one value everywhere a pattern picks out in the current room\'s items, as one undoable edit - the same patterns as getRoomItems. A last part naming one key (eg `config.toRoom`) inserts it if absent; any other last part replaces only existing values. Eg pattern `[config.toRoom=nowhere].config.toRoom`, value `"$$nowhere"`. Returns the paths set. Check getVerificationIssues afterwards',
    inputSchema: {
      type: "object",
      properties: {
        pattern: {
          type: "string",
          description:
            "eg `door1.config.toRoom`, `[type=door].config.toDoor`, `*.position.z`",
        },
        value: { description: "the json value to put at every match" },
      },
      required: ["pattern", "value"],
    },
    async execute({ pattern, value }) {
      if (typeof pattern !== "string") {
        return jsonResult("pattern must be a string");
      }
      const roomJson = selectCurrentCommittedRoomJson(editorStore.getState());
      const { root: newItems, paths } = setJsonPattern(
        roomJson.items,
        pattern,
        value,
      );
      if (paths.length === 0) {
        return jsonResult({ notApplied: `nothing matches ${pattern}` });
      }
      const newRoomJson: unknown = { ...roomJson, items: newItems };
      if (!validateRoomJson(newRoomJson)) {
        return jsonResult({ notApplied: validateRoomJson.errors });
      }
      editorStore.dispatch(
        roomJsonEdited({ roomJson: newRoomJson, timestamp: Date.now() }),
      );
      return jsonResult({
        roomId: selectCursorRoomId(editorStore.getState()),
        paths,
      });
    },
  },
  {
    name: "playtest",
    description:
      "play the open campaign, unsaved, as the toolbar's play button does: opens the game in a new tab, with the editor's playtest options (game, start point, character) unless overridden here. Returns the game's url, for opening it yourself if the browser blocks the tab. Opens a tab on every call - use getPlaytestUrl for only the url",
    inputSchema: playtestInputSchema,
    async execute(playtestInput) {
      const url = await playtestUrlForInput(playtestInput);
      openPlaytest(url);
      return jsonResult({ url });
    },
  },
  {
    name: "getPlaytestUrl",
    description:
      "the game url that playtest would open, without opening anything - for opening the game yourself, eg in a tab you control",
    inputSchema: playtestInputSchema,
    execute: async (playtestInput) =>
      jsonResult({ url: await playtestUrlForInput(playtestInput) }),
  },
  {
    name: "getVerificationIssues",
    description:
      "the errors and warnings found in the open campaign, as listed by the toolbar's verify button; empty when clean. `fixable` says whether `fixVerificationIssue` can auto-fix one; `fixText` describes the fix, or why there isn't one",
    inputSchema: { type: "object", properties: {} },
    execute: async () =>
      jsonResult(currentIssues().map(verificationIssueAsJson)),
  },
  {
    name: "fixVerificationIssue",
    description:
      "auto-fix one fixable issue from getVerificationIssues, as its Fix button in the verify dialog does - pass that issue's `verifier` and `issueData` unchanged. Returns the issues remaining",
    inputSchema: {
      type: "object",
      properties: {
        verifier: { type: "string", description: "the issue's `verifier`" },
        issueData: { description: "the issue's `issueData`, unchanged" },
      },
      required: ["verifier", "issueData"],
    },
    async execute({ verifier: verifierName, issueData }) {
      const verifier = allVerifiers.find(({ name }) => name === verifierName);
      if (verifier === undefined) {
        return jsonResult(`no verifier named ${String(verifierName)}`);
      }
      const campaign = openCampaign();
      // re-checked now, so a stale or already-fixed issue isn't fixed blindly:
      const issue = verifier
        .check(campaign, verificationGraph(campaign))
        .find((candidate) =>
          nanoEqual(asJsonData(candidate.issueData), issueData),
        );
      if (issue === undefined) {
        return jsonResult("that issue is no longer in the campaign");
      }
      if (!issue.fixable) {
        return jsonResult(`not auto-fixable: ${issue.fixText}`);
      }
      loadFixedCampaign(verifier.fix(campaign, issue.issueData));
      return jsonResult({
        fixed: issue.fixText,
        remainingIssues: currentIssues().map(verificationIssueAsJson),
      });
    },
  },
  {
    name: "fixAllVerificationIssues",
    description:
      "auto-fix every fixable issue, as the verify dialog's 'Fix all' button does. Returns the issues remaining",
    inputSchema: { type: "object", properties: {} },
    async execute() {
      const { campaign, fixed } = fixAllVerificationIssues(openCampaign());
      loadFixedCampaign(campaign);
      return jsonResult({
        fixed,
        remainingIssues: currentIssues().map(verificationIssueAsJson),
      });
    },
  },
];

/**
 * registers the editor's tools with the browser's webmcp api, for the editor's
 * whole lifetime. Unconditional, but does nothing in a browser without webmcp
 */
export const registerEditorWebMcpTools = () => {
  const modelContext = getModelContext();
  if (modelContext === undefined) {
    return;
  }
  for (const tool of editorWebMcpTools) {
    modelContext.registerTool(tool);
  }
};
