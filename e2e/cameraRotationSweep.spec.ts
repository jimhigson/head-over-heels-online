import {
  expect,
  type Page,
  type PageAssertionsToHaveScreenshotOptions,
} from "@playwright/test";

import { quarterMaskFaultRoom } from "../src/game/render/sortZ/__test__/quarterMaskFaultRoom";
import { wallFloorSeamRoom } from "../src/game/render/sortZ/__test__/wallFloorSeamRoom";
import type { OriginalCampaignRoomId } from "../src/originalCampaign/OriginalCampaignRoomId";
import type { ResolutionName } from "../src/originalGame";
import type { SpritesheetName } from "../src/sprites/spritesheet/spritesheetData/spritesheetMetaData";
import { defaultEmulatedResolution } from "../src/store/slices/userSettings/defaultUserSettings";
import { allItemsTestRoom } from "./fixtures/allItemsTestRoom";
import { skiHeadsMeetingRoom } from "./fixtures/skiHeadsMeetingRoom";
import { stackedDoorsRoom } from "./fixtures/stackedDoorsRoom";
import { bootPlaytestCampaign } from "./testUtils/bootPlaytestCampaign";
import { enableSmoothUpscaledSprites } from "./testUtils/enableSmoothUpscaledSprites";
import {
  changeRoomViaApi,
  dispatchToStore,
  setZeroGameSpeed,
  snapshotE2eCursor,
  waitForCameraAngleRendered,
  waitForGameReady,
  waitForRoomToRender,
} from "./testUtils/gameStateQueries";
import {
  clickOriginalCampaign,
  clickPlayTheGame,
  exitCrownsDialog,
} from "./testUtils/menuNavigation";
import { setupE2ePage } from "./testUtils/pageSetup";
import { projectDeviceType } from "./testUtils/projectDeviceType";
import {
  roomScreenshotOptions,
  spritesheetSuffix,
  upscaledSpritesHudTextMaxDiffPixelRatio,
} from "./testUtils/screenshots";
import { setSpritesheet } from "./testUtils/setSpritesheet";
import { test } from "./testUtils/test";
import { waitForGpuToFinish } from "./testUtils/waitForGpuToFinish";

/**
 * rendered in just the 2 most important browsers so we don't have too many
 * screenshots
 */
const restrictToCameraRotationProjects = (): void => {
  const projectNames = ["chromium-desktop", "mobile-safari"];
  test.beforeEach(() => {
    const { name } = test.info().project;
    test.skip(
      !projectNames.includes(name),
      `camera-rotation snapshots are not browser-specific; run only on ${projectNames.join(", ")}`,
    );
  });
};

restrictToCameraRotationProjects();

/**
 * the visual regression of the camera angle: the camera is frozen and
 * screenshotted at many angles - the settled quarters a player turns between,
 * and part-way angles held mid-turn. This pins the exact rendering of the warp
 * at many intermediate angles, as a dense regression guard for refactors of
 * the transition/angle model.
 *
 * every captured frame is identified by the angle it is captured at (see
 * {@link SweepAngles}), optionally at several simulated times and in several
 * spritesheets.
 *
 * the whole test runs at zero game speed (transitions advance and hold on
 * the real frame clock), so every frame is deterministic.
 */

// the angles (degrees) swept from `startAngle` to `endAngle` every
// `intervalDegrees`; the end angle is included unless the arc is a whole turn
// back to the start (360° == 0°), which would repeat the first screenshot
function* angleRange(
  startAngle: number,
  endAngle: number,
  intervalDegrees: number,
): Generator<number> {
  const steps = Math.round((endAngle - startAngle) / intervalDegrees);
  const isWholeTurn = (endAngle - startAngle) % 360 === 0;
  const count = isWholeTurn ? steps : steps + 1;
  for (let step = 0; step < count; step++) {
    yield startAngle + step * intervalDegrees;
  }
}

type SweepCampaign =
  | "allItemsTestRoom"
  | "original"
  | "quarterMaskFaultRoom"
  | "rotate-camera-test"
  | "sequel"
  | "skiHeadsMeetingRoom"
  | "stackedDoorsRoom"
  | "wallFloorSeamRoom";

/**
 * an infinitesimal step into a turn: far too small to move anything by a whole
 * pixel, so a frame held here must render as the settled angle it left
 */
const epsilonDegrees = 0.000_000_1;

/**
 * which angles a scenario captures - everything is expressed as an angle in
 * degrees anticlockwise from the base view, since all this suite cares about is
 * what the room renders as at a given angle:
 * - a `number[]`: those angles, each held directly - an exact quarter settles,
 *   anything else holds a part-way transition. {@link angleRange} generates an
 *   evenly-spaced arc, either as the whole list (`.toArray()`) or spread in
 *   among individually chosen angles
 * - `"identicallyRenderingAngles"`: groups of angles asserted to render the
 *   same as each other. Rendering is a function of angle, and it must be
 *   continuous at a turn's start: a settled quarter and an infinitesimal step
 *   into the turn away from it differ by no visible pixels. Every angle in a
 *   group shares ONE baseline - the one named for the group's first angle - so
 *   the second frame is measured against the first, which is what makes the
 *   invariant impossible to regenerate away. A baseline per angle would be a
 *   strictly weaker test that looked identical
 */
type SweepAngles =
  { type: "identicallyRenderingAngles"; groups: number[][] } | number[];

/** one screenshotted frame of a scenario */
type SweepCapture = {
  /** the angle (degrees anticlockwise) the camera is held at */
  degrees: number;
  /**
   * the angle the baseline is named for - the held angle itself, except within
   * an identically-rendering group, where every angle is compared against the
   * baseline of the group's first (settled) angle
   */
  baselineDegrees: number;
};

/**
 * the valid room ids for a campaign - lets each scenario's roomId/enterFrom be
 * typo-checked against the campaign it belongs to (the db-loaded
 * rotate-camera-test and sequel have no generated id union, so stay `string`)
 */
type RoomsForCampaign<C extends SweepCampaign> =
  C extends "allItemsTestRoom" ? "allItemsTestRoom"
  : C extends "wallFloorSeamRoom" ? "wallFloorSeamRoom"
  : C extends "quarterMaskFaultRoom" ? "quarterMaskFaultRoom"
  : C extends "skiHeadsMeetingRoom" ? "skiHeadsMeetingRoom"
  : C extends "stackedDoorsRoom" ? "stackedDoorsRoom"
  : C extends "original" ? OriginalCampaignRoomId
  : string;

type SweepScenario<C extends SweepCampaign = SweepCampaign> = {
  roomId: RoomsForCampaign<C>;
  /**
   * original: boot the burnt-in campaign through the menus and navigate by
   * hash. allItemsTestRoom: boot the inline test campaign via a playtest-style
   * url. rotate-camera-test, sequel: db campaigns loaded by url,
   * entered by hash like the original
   */
  campaign: C;
  /**
   * where the character stands when the swept room is captured, made explicit
   * so the screenshot is deterministic rather than an artifact of navigation
   * history:
   * - "$$startingRoom": roomId IS this character's starting room, so they are
   *   shown at their spawn (throws if roomId is not their start room)
   * - a room id: level-select into that room first, so roomId is entered with
   *   it as the previous room. For an adjacent room the character stands at
   *   the door back to it; for a non-adjacent one the level-select falls
   *   through to roomId's own first door - either way deterministic
   * - "$$final": roomId's only door is the game-finishing (usually exit-only)
   *   door; enter through it - for the final room, which has no neighbour to
   *   name
   */
  enterFrom: "$$final" | "$$startingRoom" | RoomsForCampaign<C>;
  /** which character to view the room as (eg heels, so head doesn't clear the hush puppies) */
  character: "head" | "heels";
  /**
   * set before sweeping, so the whole room fits on screen. "$$default" instead
   * leaves the setting unset, so each platform sweeps at its own default
   * (handheld on mobile, zxSpectrum on desktop) - which is what a real player
   * on that platform sees
   */
  emulatedResolution: "$$default" | ResolutionName;
  /**
   * cumulative simulated times (ms) to capture at: the game is fast-forwarded
   * (via window.__e2e_advanceTime, while the game speed stays zero) to each
   * time in turn, capturing every angle at each - so a scenario's setup plays
   * out deterministically (items falling, pickups collected, floating text
   * expiring) across the captures. Omitted, the room is captured as entered
   */
  captureTimesMs?: number[];
  /**
   * capture in each of these sprite options in turn, instead of just the
   * platform default (BlockStack colourised) - guards the palette-swapped
   * rendering of the alternate sheets/modes
   */
  spritesheetNames?: SpritesheetName[];

  /**
   * turns on upscaled smooth sprites
   */
  smoothUpscaledSprites?: boolean;

  /** playwright snapshot settings */
  screenshotOptions?: Partial<PageAssertionsToHaveScreenshotOptions>;

  /** run in only these projects, rather than every camera-rotation project */
  onlyInProjects?: string[];

  /** which frames to screenshot, and how the camera reaches them */
  angles: SweepAngles;
};

/**
 * identity builder that infers the campaign generic per scenario, so each
 * scenario's roomId and enterFrom are typo-checked against its own campaign
 * while the array stays heterogeneous
 */
const sweepScenario = <C extends SweepCampaign>(
  scenario: SweepScenario<C>,
): SweepScenario<C> => scenario;

const scenarios: readonly SweepScenario[] = [
  sweepScenario({
    // wall/floor seam detects regressions in z-order of adjacent items
    roomId: "wallFloorSeamRoom",
    campaign: "wallFloorSeamRoom",
    enterFrom: "$$startingRoom",
    angles: [0, -20],
    emulatedResolution: "zxSpectrum",
    character: "head",
  }),
  sweepScenario({
    // test case with masking that previously failed- regression protection
    roomId: "quarterMaskFaultRoom",
    campaign: "quarterMaskFaultRoom",
    enterFrom: "$$startingRoom",
    angles: [0, 20, 30, 35, 40, 44.999, 45.001, 50, 90],
    emulatedResolution: "zxSpectrum",
    character: "head",
    // also debug ss - easier to grok errors
    spritesheetNames: ["blockstack", "debug"],
  }),
  sweepScenario({
    roomId: "blacktooth13",
    campaign: "original",
    enterFrom: "blacktooth12",
    angles: [0, 20, 44.999, 45.001, 70, 90],
    emulatedResolution: "$$default",
    character: "head",
  }),
  sweepScenario({
    roomId: "blacktooth56",
    campaign: "original",
    enterFrom: "blacktooth55",
    angles: [180, 226],
    emulatedResolution: "$$default",
    character: "head",
  }),
  sweepScenario({
    roomId: "finalroom",
    campaign: "original",
    // the final room's only door is the game-finishing exit door:
    enterFrom: "$$final",
    angles: angleRange(0, 90, 10).toArray(),
    emulatedResolution: "$$default",
    character: "head",
  }),
  sweepScenario({
    roomId: "allItemsTestRoom",
    campaign: "allItemsTestRoom",
    // the inline campaign's single room - the character spawns here:
    enterFrom: "$$startingRoom",
    // quarter angles plus a whisker before/after each eighth
    angles: [
      0, 44.999, 45.001, 90, 134.999, 135.001, 180, 224.999, 225.001, 270,
      314.999, 315.001,
    ],
    // the largest resolution: a 16×16 room fits on screen whole
    emulatedResolution: "amigaHiResPal",
    character: "head",
  }),
  // the all-items room progressing through time in every sprite option:
  // captures just past 1/12-second boundaries (rounded up to 2dp of a
  // second) so successive shots show the simulation advanced - items
  // falling, animations progressing - guarding time-progression rendering
  // and the palette-swapped rendering of every item type in each sheet/mode
  sweepScenario({
    roomId: "allItemsTestRoom",
    campaign: "allItemsTestRoom",
    enterFrom: "$$startingRoom",
    angles: [0],
    emulatedResolution: "amigaHiResPal",
    character: "head",
    spritesheetNames: ["blockstack", "toppy", "speccy"],
    captureTimesMs: [90, 170, 260],
  }),
  sweepScenario({
    // two monsters that meet and turn away from each other: guards that what
    // is drawn follows game time only, however many frames are painted
    roomId: "skiHeadsMeetingRoom",
    campaign: "skiHeadsMeetingRoom",
    enterFrom: "$$startingRoom",
    angles: [0],
    emulatedResolution: "zxSpectrum",
    character: "head",
    captureTimesMs: [0, 210, 214, 220],
    onlyInProjects: ["chromium-desktop"],
  }),
  sweepScenario({
    // stacked hush-puppy stairs (cyclic masked pair) that are tricky to stay
    // mask-carved at all angles
    roomId: "hushpuppies",
    campaign: "rotate-camera-test",
    character: "heels",
    enterFrom: "mirrors",
    angles: angleRange(0, 360, 18).toArray(),
    emulatedResolution: "$$default",
  }),
  sweepScenario({
    // cycles room - painter's algo's nightmare of multiple cyclic dependencies
    // all over the place
    roomId: "cycles",
    campaign: "rotate-camera-test",
    // head's starting room, shown at spawn:
    enterFrom: "$$startingRoom",
    angles: [
      0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90,
      95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160, 165,
      170, 175, 180, 180.11, 180.12, 181,
      // sometimes rendering breaks in this 1/100the of an angle:
      182.84, 182.841,
      // back to regular 5º:
      185, 190, 195, 200, 205, 210, 215, 220, 225, 230, 235, 240, 245, 250, 255,
      260, 265, 270, 275, 280, 285, 290, 295, 300, 305, 310, 315, 320, 325, 330,
      335, 340, 345, 350, 355,
    ],
    emulatedResolution: "$$default",
    character: "head",
  }),
  sweepScenario({
    // some highlighted angles with debug sprites
    roomId: "cycles",
    campaign: "rotate-camera-test",
    // head's starting room, shown at spawn:
    enterFrom: "$$startingRoom",
    angles: [
      150, 155,
      // currently shows a slight error (floor showing through mask between items)
      180,
    ],
    emulatedResolution: "$$default",
    character: "head",
    spritesheetNames: ["debug"],
  }),
  sweepScenario({
    // cycles again, but uncolourised; detects regression for fixed bug: loss of
    // tint of some sprites
    roomId: "cycles",
    campaign: "rotate-camera-test",
    enterFrom: "$$startingRoom",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["speccy"],
  }),
  sweepScenario({
    // heels boots here with the bag pickup right above, collects right away
    // shows floating text
    roomId: "start",
    campaign: "rotate-camera-test",
    // heels' starting room, shown at spawn:
    enterFrom: "$$startingRoom",
    character: "heels",
    captureTimesMs: [5_000],
    angles: [0, 0.000_1],
    emulatedResolution: "$$default",
  }),
  sweepScenario({
    // a tower room - towers are cylindrical and deliberately NOT mesh-warped,
    // so its part-way angles confirm the towers slide as whole pillars rather
    // than warping:
    roomId: "egyptus7",
    campaign: "original",
    enterFrom: "finalroom",
    character: "head",
    // 44.999/45.001 sit a hair either side of the renderer hand-over, which
    // falls at exactly 45°: below it the old-angle renderer still owns the
    // scene, above it the new-angle one does, and their scroll is
    // all-but-identical there - so a well-behaved hand-over differs only by the
    // art/angle flip:
    angles: [0, 20, 44.999, 45.001, 70, 90],
    emulatedResolution: "$$default",
    // part-way frames wobble by a pixel or two (blended scroll settling to
    // within the scroll-ease dead-zone, pixelate-filter texture rounding).
    // Allow that small jitter while still catching real regressions - a
    // misaligned item or an un-warped floor differs by thousands of pixels:
    screenshotOptions: { maxDiffPixels: 600 },
  }),
  sweepScenario({
    // lamps and their light beams (tile layout, terminus, mirrors' beam
    // reflection physics):
    roomId: "lamp",
    campaign: "rotate-camera-test",
    // the room the campaign boots head into, which no scenario captures:
    enterFrom: "cycles",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["blockstack"],
    // the playable can drift a few pixels from its spawn before the game speed
    // is zeroed (eg when it spawns on a conveyor), which reads as a
    // sprite-sized diff. Real regressions in what these rooms guard (item
    // placement, door/mirror structure) are thousands of pixels:
    screenshotOptions: { maxDiffPixels: 1_000 },
  }),
  sweepScenario({
    // doors on all four sides at z=0 (post widths, top frame placement,
    // thresholds):
    roomId: "4doors",
    campaign: "rotate-camera-test",
    enterFrom: "cycles",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["blockstack"],
    screenshotOptions: { maxDiffPixels: 1_000 },
  }),
  sweepScenario({
    // doors on all four sides raised up high (legs, floating thresholds and
    // their hint shadows):
    roomId: "4doorhi",
    campaign: "rotate-camera-test",
    enterFrom: "cycles",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["blockstack"],
    screenshotOptions: { maxDiffPixels: 1_000 },
  }),
  sweepScenario({
    // doors above other doors, in line and overlapping by half (legs standing
    // on lower doors, one-wide legs, thresholds and their shadows):
    roomId: "stackedDoorsRoom",
    campaign: "stackedDoorsRoom",
    enterFrom: "$$startingRoom",
    character: "head",
    angles: angleRange(0, 360, 10).toArray(),
    // the largest resolution: the highest doors fit on screen whole
    emulatedResolution: "amigaHiResPal",
  }),
  sweepScenario({
    // both mirror orientations with adjacent items (face-on pane flipping with
    // the camera, reflection placement):
    roomId: "mirrors",
    campaign: "rotate-camera-test",
    enterFrom: "cycles",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["blockstack"],
    screenshotOptions: { maxDiffPixels: 1_000 },
  }),
  sweepScenario({
    // the start room at its four settled angles, entered via lamp so it is
    // captured as a room entered with physics already frozen, rather than as
    // the boot room the character was placed in while physics could still
    // tick. Also captured uncolourised: the raised doors' legs and floating
    // thresholds must render only legal zx-palette colours at every settled
    // angle (an illegal shade means two tints multiplied together, eg a door
    // leg tinted by the room colour twice):
    roomId: "start",
    campaign: "rotate-camera-test",
    enterFrom: "lamp",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["blockstack", "speccy"],
    screenshotOptions: { maxDiffPixels: 1_000 },
  }),
  sweepScenario({
    // moonbase walls with floor beyond them must show see-through windows at
    // every settled angle reached by turning, not just the angle entered at:
    roomId: "moonbase_home_central",
    campaign: "sequel",
    enterFrom: "moonbase_home_head",
    character: "head",
    // turning through a whisker either side of each 45° hand-over, then
    // settling - each settled angle must match its baseline as if entered
    // there:
    angles: [
      0, 44, 46, 90, 134, 136, 180, 224, 226, 270, 314, 316,
      // back round to the start:
      0,
    ],
    emulatedResolution: "$$default",
  }),
  sweepScenario({
    roomId: "blacktooth5",
    campaign: "original",
    enterFrom: "blacktooth4",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    character: "head",
  }),
  sweepScenario({
    // the floor's colour-clash rendering must survive to every rotated angle,
    // which the colourised rotate-camera-test rooms cannot show:
    roomId: "safari6triple",
    campaign: "original",
    enterFrom: "finalroom",
    character: "head",
    angles: [0, 90, 180, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["speccy"],
    screenshotOptions: { maxDiffPixels: 1_000 },
  }),
  sweepScenario({
    // test for colour clash floor edge regression
    roomId: "blacktooth39",
    campaign: "original",
    enterFrom: "finalroom",
    character: "head",
    angles: [0, 90, 270],
    emulatedResolution: "$$default",
    spritesheetNames: ["speccy"],
  }),
  sweepScenario({
    // settled angles
    roomId: "blacktooth11",
    campaign: "original",
    enterFrom: "finalroom",
    character: "head",
    angles: [0, 90, 180, 270, 0],
    emulatedResolution: "$$default",
  }),
  sweepScenario({
    // hush puppy steps in cyclic draw orders
    roomId: "blacktooth61",
    campaign: "original",
    enterFrom: "finalroom",
    character: "heels",
    angles: [
      0, 90,
      // previously failing angle:
      19.44, 0,
    ],
    emulatedResolution: "$$default",
  }),
  // the smooth-sprites (upscaled) rendering across three sceneries
  // the suite does not otherwise sweep, each at the base and one rotated
  // settled angle:
  sweepScenario({
    roomId: "bookworld28",
    campaign: "original",
    // entered through the door from adjacent bookworld27:
    enterFrom: "bookworld27",
    character: "head",
    angles: [0, 90],
    emulatedResolution: "$$default",
    smoothUpscaledSprites: true,
    screenshotOptions: {
      maxDiffPixels: undefined,
      maxDiffPixelRatio: upscaledSpritesHudTextMaxDiffPixelRatio,
    },
  }),
  sweepScenario({
    roomId: "moonbase1",
    campaign: "original",
    // entered through the door from adjacent moonbase2:
    enterFrom: "moonbase2",
    character: "head",
    angles: [0, 90],
    emulatedResolution: "$$default",
    smoothUpscaledSprites: true,
    screenshotOptions: {
      maxDiffPixels: undefined,
      maxDiffPixelRatio: upscaledSpritesHudTextMaxDiffPixelRatio,
    },
  }),
  sweepScenario({
    roomId: "penitentiary18fish",
    campaign: "original",
    // entered through the door from adjacent penitentiary17:
    enterFrom: "penitentiary17",
    character: "head",
    angles: [0, 90],
    emulatedResolution: "$$default",
    smoothUpscaledSprites: true,
    screenshotOptions: {
      maxDiffPixels: undefined,
      maxDiffPixelRatio: upscaledSpritesHudTextMaxDiffPixelRatio,
    },
  }),
  ...(["blacktooth15", "blacktooth1head", "blacktooth13"] as const).map(
    (roomId) =>
      // checks for very small angles from a settled angle - must be almost identical
      // to the settled:
      sweepScenario({
        roomId,
        campaign: "original",
        enterFrom: "finalroom",
        character: "head",
        angles: {
          type: "identicallyRenderingAngles",
          groups: [
            [0, epsilonDegrees],
            [90, 90 + epsilonDegrees],
          ],
        },
        emulatedResolution: "$$default",
        // expect a very small diff from the epsilon
        screenshotOptions: {
          maxDiffPixels: undefined,
          maxDiffPixelRatio: 0.02,
        },
      }),
  ),
];

const heldAt = (degrees: number): SweepCapture => ({
  degrees,
  baselineDegrees: degrees,
});

const capturesForScenario = ({
  angles,
}: SweepScenario): readonly SweepCapture[] => {
  if (Array.isArray(angles)) {
    return angles.map(heldAt);
  }
  // every angle in a group is compared against the baseline named for the
  // group's first angle:
  return angles.groups.flatMap((group) => {
    const [baselineDegrees] = group;
    return group.map((degrees): SweepCapture => ({
      degrees,
      baselineDegrees,
    }));
  });
};

/**
 * the url that boots a db-hosted campaign of jimAtBlockstackingUserId's
 */
const dbCampaignUrl = (campaignName: "rotate-camera-test" | "sequel") =>
  `/?${new URLSearchParams({ cheats: "1", track: "0", campaignType: "db", campaignName, campaignAuthorUserId: "2924c962-99f1-4dd2-9b9c-fef832dc991b" })}`;

/**
 * put the camera at an arbitrary angle (degrees anticlockwise from the base
 * view). The game speed is zero throughout these specs, so the transition the
 * handle sets up never advances and the angle stays put for the screenshot
 */
const holdCameraAtDegrees = async (page: Page, degrees: number) => {
  await page.evaluate((degrees) => {
    window.__e2e_holdCameraAtDegrees!(degrees);
  }, degrees);
};

/**
 * swop to the wanted character via the e2e handle
 */
const switchToCharacter = async (page: Page, character: "head" | "heels") => {
  await page.evaluate((c) => {
    if (window._e2e_gamePageGameAi?.gameState.currentCharacterName !== c) {
      window.__e2e_swopCharacter!(c);
    }
  }, character);
  await page.waitForFunction(
    (c) => window._e2e_gamePageGameAi?.gameState.currentCharacterName === c,
    character,
    { timeout: 2_000 },
  );
};

/**
 * put the current character into the a room, optionally specifying a room
 * to enter from
 */
const enterRoom = async (page: Page, scenario: SweepScenario) => {
  const { roomId, enterFrom } = scenario;

  const currentRoom = () =>
    page.evaluate(() => {
      const { gameState } = window._e2e_gamePageGameAi!;
      return gameState.characterRooms[gameState.currentCharacterName]?.id;
    });

  const levelSelectTo = async (room: string) => {
    await changeRoomViaApi(page, room);
    await waitForRoomToRender(page, room, "cameraRotationSweep");
  };

  if (enterFrom === "$$startingRoom") {
    // roomId is this character's starting room, so they are already stood at
    // their spawn - just confirm the boot landed them there:
    const currentRoomId = await currentRoom();
    if (currentRoomId !== roomId) {
      throw new Error(
        `scenario ${roomId} declares enterFrom "$$startingRoom" but the character is in ${currentRoomId} - roomId is not this character's starting room`,
      );
    }
    return;
  }

  // enter through a door: for a named adjacent room, first route the character
  // into it so the level-select into roomId picks the door back to it - unless
  // the boot already left them there, since re-entering it would re-render a
  // room we only pass through (the campaign's boot room can be a heavy one). A
  // "$$final" room has only its finishing door, so a direct level-select falls
  // through to it:
  if (enterFrom !== "$$final" && (await currentRoom()) !== enterFrom) {
    await levelSelectTo(enterFrom);
  }
  await levelSelectTo(roomId);
};

const originalCampaignUrl = "/?cheats=1&track=0";

/**
 * the store payload for a scenario's emulated resolution: an explicit
 * ResolutionName, or null to unset it - leaving the platform's own default in
 * place (see {@link SweepScenario.emulatedResolution})
 */
const emulatedResolutionPayload = ({
  emulatedResolution,
}: SweepScenario): null | ResolutionName =>
  emulatedResolution === "$$default" ? null : emulatedResolution;

const bootScenario = async (page: Page, scenario: SweepScenario) => {
  await setupE2ePage(page);
  // boot the campaign into its own start room (not swept), then zero the game
  // speed before the game is allowed to play on - so every sprite is created
  // frozen at its deterministic start frame rather than caught mid-animation
  // (matching roomSnapshots.spec). Character selection and navigation then
  // happen at zero speed, and enterRoom does the deterministic per-scenario
  // entry (level-selecting via the game api, not the url):
  if (scenario.campaign === "allItemsTestRoom") {
    await bootPlaytestCampaign(
      page,
      { allItemsTestRoom },
      emulatedResolutionPayload(scenario),
    );
  } else if (scenario.campaign === "wallFloorSeamRoom") {
    await bootPlaytestCampaign(
      page,
      { wallFloorSeamRoom },
      emulatedResolutionPayload(scenario),
    );
  } else if (scenario.campaign === "skiHeadsMeetingRoom") {
    await bootPlaytestCampaign(
      page,
      { skiHeadsMeetingRoom },
      emulatedResolutionPayload(scenario),
    );
  } else if (scenario.campaign === "stackedDoorsRoom") {
    await bootPlaytestCampaign(
      page,
      { stackedDoorsRoom },
      emulatedResolutionPayload(scenario),
    );
  } else if (scenario.campaign === "quarterMaskFaultRoom") {
    await bootPlaytestCampaign(
      page,
      { quarterMaskFaultRoom },
      emulatedResolutionPayload(scenario),
    );
  } else if (
    scenario.campaign === "rotate-camera-test" ||
    scenario.campaign === "sequel"
  ) {
    await page.goto(dbCampaignUrl(scenario.campaign));
    await waitForGameReady(page);
    // zero the speed before playing on, so sprites are born frozen:
    await setZeroGameSpeed(page);
    await page.waitForSelector("[data-dialog-id=crowns]", { timeout: 15_000 });
    await exitCrownsDialog(page, "cameraRotationSweep");
    await switchToCharacter(page, scenario.character);
    await dispatchToStore(page, {
      type: "userSettings/setEmulatedResolution",
      payload: emulatedResolutionPayload(scenario),
    });
  } else {
    await page.goto(originalCampaignUrl);
    await clickPlayTheGame(page, "cameraRotationSweep");
    await clickOriginalCampaign(page, "cameraRotationSweep");
    await waitForGameReady(page);
    // zero the speed before playing on, so sprites are born frozen:
    await setZeroGameSpeed(page);
    await switchToCharacter(page, scenario.character);
    await dispatchToStore(page, {
      type: "userSettings/setEmulatedResolution",
      payload: emulatedResolutionPayload(scenario),
    });
    await exitCrownsDialog(page, "cameraRotationSweep");
  }

  await enterRoom(page, scenario);

  if (scenario.smoothUpscaledSprites) {
    // set after entering so the upscaled-sheet wait inside is satisfied by the
    // swept room's own stage, not a boot room passed through:
    await enableSmoothUpscaledSprites(page);
  }
};

/**
 * the part of a capture's file name that identifies the room and the state it
 * is entered in - everything that does not vary within a scenario (see
 * {@link captureFileName})
 */
const scenarioBaseName = (
  {
    roomId,
    character,
    enterFrom,
    emulatedResolution,
    smoothUpscaledSprites: upscaledSprites,
  }: SweepScenario,
  projectName?: string,
): string =>
  [
    roomId,
    character === "head" ? "" : `-${character}`,
    enterFrom === "$$startingRoom" ? ""
    : enterFrom === "$$final" ? "-from-final"
    : `-from-${enterFrom}`,
    (
      emulatedResolution === "$$default" ||
      (projectName !== undefined &&
        emulatedResolution ===
          defaultEmulatedResolution(projectDeviceType(projectName)))
    ) ?
      ""
    : `-${emulatedResolution}`,
    upscaledSprites ? "-upscaled" : "",
  ].join("");

/**
 * screenshot name maker, omits the segment for default values
 *
 * | parameter          | default (no suffix)   | suffix when set                |
 * | ------------------ | --------------------- | ------------------------------ |
 * | roomId             | -                     | the base name                  |
 * | character          | head                  | `-heels`                       |
 * | enterFrom          | "$$startingRoom"      | `-from-<room>` / `-from-final` |
 * | emulatedResolution | "$$default"           | `-<resolutionName>`            |
 * | upscaledSprites      | false                 | `-upscaled`                      |
 * | spritesheetName       | BlockStack colourised | `-speccy` / `-toppy`     |
 * | angle              | 0°                    | `-<degrees>deg`                |
 * | capture time       | 0ms                   | `-<milliseconds>ms`            |
 *
 * so two frames drawn from identical parameters name one file, and are
 * asserted against one baseline - which is the point: identical parameters
 * must produce an identical image. Playwright sanitises the `.` of a
 * fractional angle to a `-`, so 44.999° lands in `...-44-999deg.png`
 */
const captureFileName = (
  scenario: SweepScenario,
  projectName: string,
  spritesheetName: SpritesheetName | undefined,
  captureTimeMs: number,
  { baselineDegrees }: SweepCapture,
): string =>
  [
    scenarioBaseName(scenario, projectName),
    spritesheetName === undefined ? "" : spritesheetSuffix(spritesheetName),
    baselineDegrees === 0 ? "" : `-${baselineDegrees}deg`,
    captureTimeMs === 0 ? "" : `-${captureTimeMs}ms`,
    ".png",
  ].join("");

const count = (n: number, noun: string): string =>
  `${n} ${noun}${n === 1 ? "" : "s"}`;

/**
 * the axes a scenario captures over, so two scenarios of the same room in the
 * same state - differing only in which angles/sheets/times they capture - are
 * still told apart by their test titles
 */
const scenarioAxes = (scenario: SweepScenario): string => {
  const { angles, spritesheetNames, captureTimesMs } = scenario;
  const anglesPart =
    !Array.isArray(angles) && angles.type === "identicallyRenderingAngles" ?
      count(angles.groups.length, "identically rendering angle group")
    : count(capturesForScenario(scenario).length, "angle");

  return [
    anglesPart,
    spritesheetNames === undefined ? "" : (
      `, ${count(spritesheetNames.length, "sprite option")}`
    ),
    captureTimesMs === undefined ? "" : (
      `, ${count(captureTimesMs.length, "capture time")}`
    ),
  ].join("");
};

const screenshotOptionsForScenario = (
  scenario: SweepScenario,
  projectName: string,
) => ({
  ...roomScreenshotOptions(projectName),
  ...scenario.screenshotOptions,
});

for (const scenario of scenarios) {
  test(`camera angles render deterministically: ${scenarioBaseName(scenario)} (${scenarioAxes(scenario)})`, async ({
    page,
  }, testInfo) => {
    test.skip(
      scenario.onlyInProjects !== undefined &&
        !scenario.onlyInProjects.includes(testInfo.project.name),
      `only run in ${scenario.onlyInProjects?.join(", ")}`,
    );
    // smooth-sprites scenarios need longer: software-rendered environments
    // (SwiftShader in CI or a sandbox) are very slow to compile the upscale
    // shader on first bake:
    test.setTimeout(scenario.smoothUpscaledSprites ? 600_000 : 360_000);
    await bootScenario(page, scenario);

    const spritesheetNames: ReadonlyArray<SpritesheetName | undefined> =
      scenario.spritesheetNames ?? [undefined];

    for (const spritesheetName of spritesheetNames) {
      if (spritesheetName !== undefined) {
        await setSpritesheet(page, "cameraRotationSweep", spritesheetName);
      }
      // fast-forward to each capture time in turn (or a single un-forwarded
      // pass when the scenario names no times), capturing every angle at
      // each - so all of a time's angles show the same simulated moment:
      let advancedMs = 0;
      for (const captureTimeMs of scenario.captureTimesMs ?? [0]) {
        if (captureTimeMs > 0) {
          await page.evaluate(
            (ms) => window.__e2e_advanceTime!(ms),
            captureTimeMs - advancedMs,
          );
          advancedMs = captureTimeMs;
        }

        for (const capture of capturesForScenario(scenario)) {
          // capture the cursor before holding, so the frame that first renders
          // at this angle is matched even if it lands before the wait is set up:
          const heldAfterId = await snapshotE2eCursor(page);
          await holdCameraAtDegrees(page, capture.degrees);
          await waitForCameraAngleRendered(page, capture.degrees, heldAfterId);
          // a rebuilt room can leave seconds of GPU work behind on a software
          // rasteriser, which would otherwise be spent against the screenshot's
          // own timeout:
          await waitForGpuToFinish(page);

          // soft, so a scenario reports every capture that differs rather than
          // stopping at the first: the captures run in ascending simulated
          // time, so knowing whether the ones after a mismatch also differ is
          // what separates a diverged simulation from a single bad frame
          await expect
            .soft(page)
            .toHaveScreenshot(
              captureFileName(
                scenario,
                testInfo.project.name,
                spritesheetName,
                captureTimeMs,
                capture,
              ),
              screenshotOptionsForScenario(scenario, testInfo.project.name),
            );
        }
      }
    }
  });
}
