import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { BooleanAction } from "../../../game/input/actions";
import type {
  ActionInputAssignment,
  InputAssignment,
  InputPress,
} from "../../../game/input/InputAssignment";
import {
  type KeyAssignmentPresetName,
  keyAssignmentPresets,
} from "../../../game/input/keyAssignmentPresets";
import type { ItemInPlayType } from "../../../model/itemInPlay/ItemInPlay";
import { type ResolutionName, resolutionNames } from "../../../originalGame";
import {
  type SpritesheetName,
  spritesheetNameValues,
  spritesheetNameValuesWithDebug,
} from "../../../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { getAtPath, setAtPath } from "../../../utils/getAtPath";
import { nextInCycle } from "../../../utils/nextInCycle";
import type { ToggleablePaths } from "../../../utils/Toggleable";
import { directionsXy4 } from "../../../utils/vectors/vectors";
import { clearAllData } from "../clearAllData";
import { defaultUserSettings } from "./defaultUserSettings";
import { emptyUserSettings } from "./emptyUserSettings";
import {
  type SelectableGameSpeeds,
  selectableGameSpeeds,
} from "./selectableGameSpeeds";

export type DisplaySettings = {
  emulatedResolution?: ResolutionName;
  crtFilter?: boolean;
  /**
   * upscale the spritesheet with the upscale algorithm, redrawing sprite
   * edges and slopes smoothly at the screen's resolution
   */
  upscaledSprites?: boolean;
  showBoundingBoxTypes?: ItemInPlayType[];
  showRoomScrollBounds?: boolean;
  showShadowMasks?: boolean;
  showSubrooms?: boolean;
  sprites?: SpritesheetName;
};

export const inputDirectionModes = ["4-way", "8-way", "analogue"] as const;
export type InputDirectionMode = (typeof inputDirectionModes)[number];

/**
 * "auto" picks a mode to suit whether on-screen controls are showing
 */
export const inputDirectionModeSettings = [
  "auto",
  ...inputDirectionModes,
] as const;
export type InputDirectionModeSetting =
  (typeof inputDirectionModeSettings)[number];

/**
 * "auto" shows on-screen controls on touch devices with no gamepad connected
 */
export const onScreenControlsSettings = ["auto", "on", "off"] as const;
export type OnScreenControlsSetting = (typeof onScreenControlsSettings)[number];

export const directionsRelativeToModes = ["mixed", "world", "screen"] as const;
export type DirectionsRelativeToMode =
  (typeof directionsRelativeToModes)[number];

export const roomEntryTunesSettings = ["always", "sparse", "never"] as const;
export type RoomEntryTunesSetting = (typeof roomEntryTunesSettings)[number];

export type SoundSettings = {
  mute?: boolean;
  roomEntryTunes?: RoomEntryTunesSetting;
  noFootsteps?: boolean;
};

export type PokesEnabled = {
  infiniteLives?: boolean;
  infiniteDoughnuts?: boolean;
};

export type UserSettings = {
  inputAssignment?: InputAssignment;
  displaySettings: DisplaySettings;
  showFps?: boolean;
  pokesEnabled: PokesEnabled;
  inputDirectionMode?: InputDirectionModeSetting;
  directionsRelativeTo?: DirectionsRelativeToMode;
  onScreenControls?: OnScreenControlsSetting;
  gameSpeed?: SelectableGameSpeeds;

  // sound options
  soundSettings: SoundSettings;
};

type AssigningInput =
  | {
      action: BooleanAction;
      presses: ActionInputAssignment;
      axes: number[];
    }
  | undefined;

export type UserSettingsState = {
  /*
   * All user settings are optional - if not stated in the store, the selector's
   * job is to use a default instead
   */
  userSettings: UserSettings;

  /**
   * For the key assignment menu, the key currently being assigned
   */
  assigningInput: AssigningInput;
};

export type UserSettingsBooleanPaths = ToggleablePaths<UserSettings>;

const initialUserSettingsSliceState: UserSettingsState = {
  userSettings: emptyUserSettings,
  assigningInput: undefined,
};

const readBooleanUserSetting = (
  userSettings: UserSettings,
  path: UserSettingsBooleanPaths,
): boolean =>
  !!(
    getAtPath(userSettings, path) ??
    getAtPath(defaultUserSettings, path) ??
    false
  );

export const userSettingsSlice = createSlice({
  name: "userSettings",
  initialState: initialUserSettingsSliceState,
  reducers: {
    setEmulatedResolution(
      state,
      { payload }: PayloadAction<null | ResolutionName | undefined>,
    ) {
      if (payload === null) {
        // explicit unset - falls back to default:
        delete state.userSettings.displaySettings.emulatedResolution;
        return;
      }
      const current =
        state.userSettings.displaySettings.emulatedResolution ??
        defaultUserSettings.displaySettings.emulatedResolution;
      state.userSettings.displaySettings.emulatedResolution =
        payload ?? nextInCycle(resolutionNames, current);
    },
    setGameSpeed(
      state,
      { payload }: PayloadAction<SelectableGameSpeeds | undefined>,
    ) {
      const current =
        state.userSettings.gameSpeed ?? defaultUserSettings.gameSpeed;
      state.userSettings.gameSpeed =
        payload ?? nextInCycle(selectableGameSpeeds, current);
    },
    nextInputDirectionMode(state) {
      const current =
        state.userSettings.inputDirectionMode ??
        defaultUserSettings.inputDirectionMode;
      state.userSettings.inputDirectionMode = nextInCycle(
        inputDirectionModeSettings,
        current,
      );
    },
    setOnScreenControls(
      state,
      { payload }: PayloadAction<OnScreenControlsSetting | undefined>,
    ) {
      const current =
        state.userSettings.onScreenControls ??
        defaultUserSettings.onScreenControls;
      state.userSettings.onScreenControls =
        payload ?? nextInCycle(onScreenControlsSettings, current);
    },
    nextRoomEntryTunes(state) {
      const current =
        state.userSettings.soundSettings.roomEntryTunes ??
        defaultUserSettings.soundSettings.roomEntryTunes;
      state.userSettings.soundSettings.roomEntryTunes = nextInCycle(
        roomEntryTunesSettings,
        current,
      );
    },
    nextDirectionRelativeTo(state) {
      const current =
        state.userSettings.directionsRelativeTo ??
        defaultUserSettings.directionsRelativeTo;
      state.userSettings.directionsRelativeTo = nextInCycle(
        directionsRelativeToModes,
        current,
      );
    },
    /**
     * show the bounding boxes of items of these types, and no others
     */
    setShowBoundingBoxTypes(
      state,
      { payload: itemTypes }: PayloadAction<ItemInPlayType[]>,
    ) {
      state.userSettings.displaySettings.showBoundingBoxTypes = itemTypes;
    },
    setShowBoundingBoxType(
      state,
      {
        payload: { itemType, value },
      }: PayloadAction<{ itemType: ItemInPlayType; value: boolean }>,
    ) {
      const current =
        state.userSettings.displaySettings.showBoundingBoxTypes ?? [];
      const index = current.indexOf(itemType);
      if (value && index === -1) {
        current.push(itemType);
      } else if (!value && index !== -1) {
        current.splice(index, 1);
      }
      state.userSettings.displaySettings.showBoundingBoxTypes = current;
    },
    setShowShadowMasks(state, { payload }: PayloadAction<boolean>) {
      state.userSettings.displaySettings.showShadowMasks = payload;
    },
    nextSpritesheetName(
      state,
      {
        payload,
      }: PayloadAction<
        | {
            /** should we include the debug spritesheet in the cycle? */
            includeDebug: boolean;
          }
        | undefined
      >,
    ) {
      state.userSettings.displaySettings.sprites = nextInCycle(
        payload?.includeDebug ?
          spritesheetNameValuesWithDebug
        : spritesheetNameValues,
        state.userSettings.displaySettings.sprites ??
          defaultUserSettings.displaySettings.sprites,
      );
    },
    setSpritesheetName(state, { payload }: PayloadAction<SpritesheetName>) {
      state.userSettings.displaySettings.sprites = payload;
    },
    toggleUserSetting(
      state,
      {
        payload: { path, value },
      }: PayloadAction<{
        path: UserSettingsBooleanPaths;
        value?: boolean;
      }>,
    ) {
      setAtPath(
        state.userSettings,
        path,
        value ?? !readBooleanUserSetting(state.userSettings, path),
      );
    },
    assignInputStart(state, { payload: action }: PayloadAction<BooleanAction>) {
      state.assigningInput = {
        action,
        presses: { gamepadButtons: [], keys: [] },
        axes: [],
      };
    },
    inputAddedDuringAssignment(state, { payload }: PayloadAction<InputPress>) {
      if (state.assigningInput === undefined) {
        throw new Error("reducer called while not assigning keys");
      }

      const addIfUnique = <E>(arr: E[], el: NoInfer<E>) => {
        if (!arr.includes(el)) {
          arr.push(el);
        }
      };

      const { presses: actionInput, axes, action } = state.assigningInput;
      switch (payload.type) {
        case "key":
          addIfUnique(actionInput.keys, payload.input);
          break;
        case "gamepadButtons":
          addIfUnique(actionInput.gamepadButtons, payload.input);
          break;
        case "gamepadAxes": {
          const actionCanHaveAxisAssigned = (
            directionsXy4 as Readonly<string[]>
          ).includes(action);

          if (actionCanHaveAxisAssigned) {
            addIfUnique(axes, payload.input);
          }
          break;
        }
        default:
          payload satisfies never;
      }
    },
    doneAssigningInput(state) {
      if (state.assigningInput === undefined) {
        throw new Error("illegal action for state");
      }
      const { action, presses: actionInput, axes } = state.assigningInput;

      const totalInputs =
        actionInput.keys.length +
        actionInput.gamepadButtons.length +
        axes.length;

      const inputAssignment: InputAssignment =
        state.userSettings.inputAssignment === undefined ?
          (state.userSettings.inputAssignment = structuredClone(
            keyAssignmentPresets.Default.inputAssignment,
          ))
        : state.userSettings.inputAssignment;

      if (totalInputs > 0) {
        inputAssignment.presses[action] = actionInput;
        if (action === "left" || action === "right") {
          inputAssignment.axes.x = axes;
        }
        if (action === "towards" || action === "away") {
          inputAssignment.axes.y = axes;
        }
      }
      state.assigningInput = undefined;
    },
    /**
     * Applies a named key-assignment preset to userSettings.inputAssignment.
     * The menu-pop dispatch is the responsibility of the caller (sibling
     * dispatch of `closeMenuThunk`) so this reducer stays intra-slice.
     */
    keyAssignmentPresetApplied(
      state,
      { payload: presetName }: PayloadAction<KeyAssignmentPresetName>,
    ) {
      state.userSettings.inputAssignment =
        keyAssignmentPresets[presetName].inputAssignment;
    },
  },
  extraReducers(builder) {
    builder.addCase(clearAllData, () => initialUserSettingsSliceState);
  },
});

export const {
  assignInputStart,
  doneAssigningInput,
  inputAddedDuringAssignment,
  keyAssignmentPresetApplied,
  nextDirectionRelativeTo,
  nextInputDirectionMode,
  nextRoomEntryTunes,
  nextSpritesheetName,
  setEmulatedResolution,
  setGameSpeed,
  setOnScreenControls,
  setShowBoundingBoxType,
  setShowBoundingBoxTypes,
  setShowShadowMasks,
  setSpritesheetName,
  toggleUserSetting,
} = userSettingsSlice.actions;
