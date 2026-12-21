import { exportedSfxUrls } from "../../../_generated/sfxdex/sfx";
import type { ExportedSoundId } from "../../../_generated/sfxdex/soundIds";
import { createApi } from "../../../utils/redux/api/createApi";
import type { ApiResult } from "../../../utils/redux/api/createRequestThunks";
import type { LoadOptions } from "../../../utils/redux/api/types";
import { loadAndDecode } from "./loadAndDecode";

const soundCategories = {
  requiredForGameplay: [
    "activate",
    "ballHit",
    "bubbleRobotLoop",
    "buttonOff",
    "buttonOn",
    "carry",
    "collectedItem",
    "collectedRabbit",
    "conveyorEnd",
    "conveyorLoop",
    "conveyorStart",
    "crownSparkle",
    "deactivate",
    "destroy",
    "detect",
    "door",
    "doughnutSplat",
    "drum",
    "elephantHoot",
    "emit",
    "fall",
    "glassClink",
    "glide",
    "glitchRobot",
    "headAccent",
    "headJumping",
    "headJumpStart",
    "headOverHeelsAccent",
    "headWalk",
    "heavyScrape",
    "heelsAccent",
    "heelsJumping",
    "heelsJumpStart",
    "heelsWalk",
    "helicopter",
    "hooter",
    "hushPuppyVanish",
    "iceSlide",
    "jetpackLoop",
    "jetpackTurnaround",
    "loop",
    "lowerSmallMotorLoop",
    "lowHum",
    "metalClang",
    "mojoLoop",
    "mojoTurn",
    "monkeyTurn",
    "moonbaseDoor",
    "robotWhirLoop",
    "rollingBallLoop",
    "scrape",
    "servoLoop",
    "servoStart",
    "servoStop",
    "softBump",
    "springBoing",
    "switchClick",
    "teleportIn",
    "teleportOut",
    "teleportWarningSiren",
    "toasterPopUp",
    "toasterPushDown",
    "uhOh",
    "useItemFail",
  ],
  loadForMenus: [
    "headWalk",
    "heelsWalk",
    "menuSofter",
    "scrollOpen",
    "setting0",
    "setting1",
    "setting2",
    "setting3",
  ],
  soundsLoadOnDemand: [
    "blacktooth",
    "bookworld",
    "egyptus",
    "fanfare",
    "market",
    "moonbase",
    "penitentiary",
    "safari",
    "intro",
  ],
} as const satisfies Record<string, readonly ExportedSoundId[]>;

type SoundCategory = keyof typeof soundCategories;
type CategorisedSoundId = (typeof soundCategories)[SoundCategory][number];

/**
 * a sound id missing from all three categories above is left in
 * {@link UncategorisedSoundId}, which then violates the `extends never`
 * constraint of {@link AssertNever} - a compile error naming the missing id(s)
 */
type UncategorisedSoundId = Exclude<ExportedSoundId, CategorisedSoundId>;
type AssertNever<T extends never> = T;
// oxlint-disable-next-line no-unused-vars
type _EverySoundIsCategorised = AssertNever<UncategorisedSoundId>;

/**
 * the categories loaded all together. On-demand sounds are each loaded only
 * when needed
 */
type LoadedTogetherSoundCategory = Exclude<SoundCategory, "soundsLoadOnDemand">;

/**
 * the sounds of the game and its menus. Clearing the user's data keeps them,
 * since a running game is using them
 */
export const soundsApi = createApi({
  name: "sounds",
  endpoints: {
    /**
     * a sound, decoded and ready to play
     */
    byId: {
      load: ({ soundId }: { soundId: ExportedSoundId }, options: LoadOptions) =>
        loadAndDecode(exportedSfxUrls[soundId], options),
      externalCache: true,
    },
  },
});

export const { loadSoundsById } = soundsApi;

const { selectSoundsById } = soundsApi;

export type StateWithSounds = Parameters<typeof soundsApi.selectApiData>[0];

/**
 * loads every sound in the category that isn't loaded yet. Fails if any of them
 * can't be loaded
 */
export const loadSoundCategory = async (
  store: Parameters<typeof loadSoundsById>[0],
  category: LoadedTogetherSoundCategory,
): Promise<ApiResult<AudioBuffer[]>> => {
  const soundResults = await Promise.all(
    soundCategories[category].map((soundId) =>
      loadSoundsById(store, { soundId }),
    ),
  );
  const buffers: AudioBuffer[] = [];
  for (const soundResult of soundResults) {
    if (soundResult.status === "rejected") {
      return soundResult;
    }
    buffers.push(soundResult.value);
  }
  return { status: "fulfilled", value: buffers };
};

/**
 * whether a sound is loaded and can be played right now
 */
export const selectIsSoundLoaded = (
  state: StateWithSounds,
  soundId: ExportedSoundId,
): boolean => selectSoundsById(state, { soundId }) !== undefined;

export const selectIsSoundCategoryLoaded = (
  state: StateWithSounds,
  category: LoadedTogetherSoundCategory,
): boolean => {
  const soundIds = soundCategories[category];
  for (let i = 0; i < soundIds.length; i++) {
    if (!selectIsSoundLoaded(state, soundIds[i])) {
      return false;
    }
  }
  return true;
};

/**
 * sync function to get a previously loaded sound, or throws an error if not yet loaded
 */
export const selectLoadedSound = (
  state: StateWithSounds,
  soundId: ExportedSoundId,
): AudioBuffer => {
  const buffer = selectSoundsById(state, { soundId });
  if (buffer === undefined) {
    throw new Error(`sound "${soundId}" is not loaded`);
  }
  return buffer;
};
