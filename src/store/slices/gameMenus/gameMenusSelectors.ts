import { createSelector } from "@reduxjs/toolkit";
import type { WritableDraft } from "immer";
import nanoEqual from "nano-equal";
import type { Get, Paths } from "type-fest";

import {
  type KeyAssignmentPresetName,
  keyAssignmentPresets,
} from "../../../game/input/keyAssignmentPresets";
import type { ItemInPlayType } from "../../../model/itemInPlay/ItemInPlay";
import type { Campaign } from "../../../model/modelTypes";
import type { AppSpritesheetData } from "../../../sprites/spritesheet/AppSpritesheet";
import { makeBaseSpritesheetData } from "../../../sprites/spritesheet/spritesheetData/makeBaseSpritesheetData";
import {
  spritesheetArtName,
  spritesheetMetas,
} from "../../../sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { isTouchDevice } from "../../../utils/detectEnv/detectDeviceType";
import { emptyObject } from "../../../utils/empty";
import { objectEntriesIter, valuesIter } from "../../../utils/entries";
import { getAtPath, getAtSegments } from "../../../utils/getAtPath";
import { size } from "../../../utils/iterators/size";
import { selectorHook } from "../../../utils/preact/selectorHook";
import { useSettledPromise } from "../../../utils/react/useSettledPromise";
import { useAppSelector } from "../../hooks";
import type { GameRootState } from "../../store";
import { selectMaybeCampaignPromise } from "../campaigns/selectMaybeCampaignPromise";
import type {
  PickupsCollected,
  RoomPickupsCollected,
} from "../gameInPlay/gameInPlaySlice";
import { selectIsGamepadConnected } from "../gamepads/gamepadsSlice";
import { selectIsSmoothingFailedMoreThanAllowed } from "../smoothing/smoothingSlice";
import { defaultUserSettings } from "../userSettings/defaultUserSettings";
import type {
  InputDirectionMode,
  InputDirectionModeSetting,
  OnScreenControlsSetting,
  UserSettings,
  UserSettingsBooleanPaths,
  UserSettingsState,
} from "../userSettings/userSettingsSlice";
import { selectMenuToDraw } from "./selectDrawnMenu";

const selectUserSetting = <Path extends Paths<UserSettings>>(path: Path) => {
  // split once, as the selector is made - it is read every frame:
  const segments = path.split(".");
  return (state: GameRootState): NonNullable<Get<UserSettings, Path>> => {
    try {
      return (getAtSegments(state.userSettings.userSettings, segments) ??
        // assumes every path read here is set in the defaults; tsc can't check that through a generic Get
        getAtSegments(defaultUserSettings, segments)) as NonNullable<
        Get<UserSettings, Path>
      >;
    } catch (e) {
      throw new Error(
        `error getting user setting ${path} while settings are ${JSON.stringify(state.userSettings)}`,
        { cause: e },
      );
    }
  };
};

export const selectInputAssignment = selectUserSetting("inputAssignment");

export const selectIsPaused = (state: GameRootState) => {
  const [topMenu] = state.gameMenus.openMenus;
  if (topMenu === undefined) {
    return false;
  }
  // the death dialog showing is a special case, it isn't considered paused since the game runs very slowly still
  // while this dialog is showing
  return topMenu.menuId !== "death";
};

/**
 * whether the game is drawn as paused: a menu other than death is drawn over
 * it. A menu still waiting out its delay leaves the game looking as it was,
 * even though {@link selectIsPaused} already has it frozen
 */
export const selectLooksPaused = (
  state: GameRootState,
  /**
   * the time now, by the app ticker's `time`
   */
  now: number,
): boolean => {
  const drawnMenu = selectMenuToDraw(state, now);
  return drawnMenu !== undefined && drawnMenu.menuId !== "death";
};

export const useCheatsOn = (): boolean =>
  useAppSelector((state) => state.debug.cheatsOn);

export const selectIsAssigningKeys = (state: GameRootState): boolean =>
  state.userSettings.assigningInput !== undefined;

export const useIsAssigningKeys = (): boolean =>
  useAppSelector(selectIsAssigningKeys);

/**
 * selects the name of the current key assignment preset (if any is being used)
 */
export const selectCurrentInputPreset = (
  state: GameRootState,
): KeyAssignmentPresetName | undefined => {
  if (state.userSettings.userSettings.inputAssignment === undefined) {
    // having no settings is the same as having the default preset:
    return "Default";
  }

  for (const [name, preset] of objectEntriesIter(keyAssignmentPresets)) {
    if (
      nanoEqual(
        preset.inputAssignment,
        state.userSettings.userSettings.inputAssignment,
      )
    ) {
      return name;
    }
  }

  // is set, but not to any of the presets:
  return undefined;
};

export const useIsGameRunning = () =>
  useAppSelector(
    (state: GameRootState): boolean => state.gameInPlay.gameRunning,
  );

export const selectShowFps = selectUserSetting("showFps");
export const selectEmulatedResolutionName = selectUserSetting(
  "displaySettings.emulatedResolution",
);
export const selectGameSpeed = selectUserSetting("gameSpeed");
export const useEmulatedResolutionName = () =>
  useAppSelector(selectEmulatedResolutionName);

const selectIsUncolourised = (state: GameRootState): boolean =>
  spritesheetMetas[selectSpritesheetName(state)].isUncolourisedOf !== undefined;

/**
 * the spritesheet whose image the selected sprites option draws
 */
export const selectSpritesheetArtName = (state: GameRootState) =>
  spritesheetArtName(spritesheetMetas[selectSpritesheetName(state)]);

export const useSpritesheetArtName = () =>
  useAppSelector(selectSpritesheetArtName);

export const useSpritesheetName = () => useAppSelector(selectSpritesheetName);

export const useIsUncolourised = () => useAppSelector(selectIsUncolourised);
export const selectIsCrtFilter = selectUserSetting("displaySettings.crtFilter");

/**
 * whether the mouse pointer is drawn on the television, inside the CRT effect,
 * rather than over the page - only while playing with the CRT filter on, and
 * with nothing to click over the top (the pause and smoothing dialogs have
 * nothing to click)
 */
export const selectIsPointerOnTube = (state: GameRootState): boolean =>
  state.gameInPlay.gameRunning &&
  selectIsCrtFilter(state) &&
  state.gameMenus.openMenus.every(
    ({ menuId }) => menuId === "hold" || menuId === "smoothing",
  );
const selectUpscaledSpritesSetting = selectUserSetting(
  "displaySettings.upscaledSprites",
);

/**
 * whether the sprites are smoothed - asked for, and possible on this device
 */
export const selectIsUpscaledSprites = (state: GameRootState): boolean =>
  !selectIsSmoothingFailedMoreThanAllowed(state) &&
  selectUpscaledSpritesSetting(state);
export const selectIsInfiniteLivesPoke = selectUserSetting(
  "pokesEnabled.infiniteLives",
);
export const selectIsInfiniteDoughnutsPoke = selectUserSetting(
  "pokesEnabled.infiniteDoughnuts",
);

export const selectHasAllPlanetCrowns = (state: GameRootState) => {
  return (
    state.gameInPlay.gameInPlay.planetsLiberated.egyptus &&
    state.gameInPlay.gameInPlay.planetsLiberated.bookworld &&
    state.gameInPlay.gameInPlay.planetsLiberated.penitentiary &&
    state.gameInPlay.gameInPlay.planetsLiberated.safari
  );
};

export const selectDirectionsRelativeTo = selectUserSetting(
  "directionsRelativeTo",
);

export const useDirectionsRelativeTo = () =>
  useAppSelector(selectDirectionsRelativeTo);

const selectInputDirectionModeSetting = selectUserSetting("inputDirectionMode");

/**
 * the setting as the user chose it, which may be "auto"
 */
export const useInputDirectionModeSetting = (): InputDirectionModeSetting =>
  useAppSelector(selectInputDirectionModeSetting);

/**
 * the mode in effect, with "auto" resolved
 */
export const selectInputDirectionMode = (
  state: GameRootState,
): InputDirectionMode => {
  const inputDirectionModeSetting = selectInputDirectionModeSetting(state);
  if (inputDirectionModeSetting !== "auto") {
    return inputDirectionModeSetting;
  }
  // a d-pad still gives diagonals in analogue, so analogue only differs for sticks
  return selectShouldRenderOnScreenControls(state) ? "8-way" : "analogue";
};

export const useInputDirectionMode = (): InputDirectionMode =>
  useAppSelector(selectInputDirectionMode);

export const selectPlanetsLiberatedCount = (state: GameRootState) =>
  size(
    valuesIter(state.gameInPlay.gameInPlay.planetsLiberated).filter(Boolean),
  );

export const selectSpritesheetName = selectUserSetting(
  "displaySettings.sprites",
);

const selectShowBoundingBoxTypes = selectUserSetting(
  "displaySettings.showBoundingBoxTypes",
);

export const selectShowBoundingBoxTypesSet = createSelector(
  [selectShowBoundingBoxTypes],
  (types): ReadonlySet<ItemInPlayType> => new Set(types),
);

export const useShowBoundingBoxTypes = (): ItemInPlayType[] => {
  return useAppSelector(selectShowBoundingBoxTypes);
};

const selectShowRoomScrollBounds = selectUserSetting(
  "displaySettings.showRoomScrollBounds",
);

export const useShowRoomScrollBounds = (): boolean => {
  return useAppSelector(selectShowRoomScrollBounds);
};

const selectShowShadowMasks = selectUserSetting(
  "displaySettings.showShadowMasks",
);
export const useShowShadowMasks = (): boolean => {
  return useAppSelector(selectShowShadowMasks);
};

export const selectShowSubrooms = selectUserSetting(
  "displaySettings.showSubrooms",
);
export const useShowSubrooms = (): boolean => {
  return useAppSelector(selectShowSubrooms);
};

const selectOnScreenControlsSetting = selectUserSetting("onScreenControls");

export const selectIsSoundMuted = selectUserSetting("soundSettings.mute");
export const selectIsNoFootstepSounds = selectUserSetting(
  "soundSettings.noFootsteps",
);
export const selectRoomEntryTunes = selectUserSetting(
  "soundSettings.roomEntryTunes",
);

export const selectShouldRenderOnScreenControls = (
  state: GameRootState,
): boolean => {
  const onScreenControlsSetting = selectOnScreenControlsSetting(state);
  switch (onScreenControlsSetting) {
    case "on":
      return true;
    case "off":
      return false;
    case "auto":
      return isTouchDevice() && !selectIsGamepadConnected(state);
    default:
      return onScreenControlsSetting satisfies never;
  }
};

export const useShouldRenderOnScreenControls = selectorHook(
  selectShouldRenderOnScreenControls,
);

/**
 * the setting as the user chose it, which may be "auto"
 */
export const useOnScreenControlsSetting = (): OnScreenControlsSetting =>
  useAppSelector(selectOnScreenControlsSetting);

export const selectBooleanUserSetting = (
  state: UserSettingsState | WritableDraft<UserSettingsState>,
  path: UserSettingsBooleanPaths,
): boolean => {
  return !!(
    getAtPath(state.userSettings, path) ??
    getAtPath(defaultUserSettings, path) ??
    false
  );
};

export const selectPickupsCollected = <RoomId extends string>(
  state: GameRootState,
) => state.gameInPlay.gameInPlay.pickupsCollected as PickupsCollected<RoomId>;

export const selectRoomPickupsCollected = (
  state: GameRootState,
  roomId: string,
): RoomPickupsCollected =>
  state.gameInPlay.gameInPlay.pickupsCollected[roomId] ?? emptyObject;

export const usePickupsCollected = <RoomId extends string>() =>
  useAppSelector(selectPickupsCollected<RoomId>);

export const useRoomsExplored = <RoomId extends string>() => {
  return useAppSelector(
    (state) =>
      state.gameInPlay.gameInPlay.roomsExplored as Record<RoomId, true>,
  );
};

/**
 * the campaign being played - a promise, since it is decoded asynchronously
 */
export const selectCurrentCampaignPromise = <RoomId extends string>(
  state: GameRootState,
): Promise<Campaign<RoomId>> => {
  const { campaignLocator } = state.gameInPlay.gameInPlay;
  const maybeCampaignPromise =
    campaignLocator === undefined ? undefined : (
      selectMaybeCampaignPromise<RoomId>(state, campaignLocator)
    );
  if (maybeCampaignPromise === undefined) {
    throw new Error(
      `No current campaign. Campaign locator is:\n${JSON.stringify(campaignLocator, null, 2)}`,
    );
  }
  return maybeCampaignPromise;
};

/**
 * the campaign being played - suspends until it is decoded
 */
export const useCurrentCampaign = <RoomId extends string>() =>
  useSettledPromise(useAppSelector(selectCurrentCampaignPromise<RoomId>));

/**
 * caching selector to get the spritesheet data for the currently
 * selected spritesheetName. Base texture ids only, not variants
 */
export const selectCurrentSpritesheetData = createSelector(
  [selectSpritesheetArtName],
  (selectedSpritesheetArtName): AppSpritesheetData =>
    makeBaseSpritesheetData(spritesheetMetas[selectedSpritesheetArtName]),
);

export const useCurrentSpritesheetData = () =>
  useAppSelector(selectCurrentSpritesheetData);
