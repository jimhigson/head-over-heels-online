import type { PersistedState } from "redux-persist/es/types";
import { describe, expect, test } from "vitest";

import type { ItemTypeUnion } from "../../_generated/types/ItemInPlayUnion";
import blacktooth33v25 from "../../../e2e/fixtures/saves/v25/blacktooth33.json";
import blacktooth63v25 from "../../../e2e/fixtures/saves/v25/blacktooth63.json";
import bookworld21v25 from "../../../e2e/fixtures/saves/v25/bookworld21.json";
import finalroomV25 from "../../../e2e/fixtures/saves/v25/finalroom.json";
import blacktooth33v27 from "../../../e2e/fixtures/saves/v27/blacktooth33.json";
import blacktooth63v27 from "../../../e2e/fixtures/saves/v27/blacktooth63.json";
import bookworld21v27 from "../../../e2e/fixtures/saves/v27/bookworld21.json";
import finalroomV27 from "../../../e2e/fixtures/saves/v27/finalroom.json";
import moonbase13v27 from "../../../e2e/fixtures/saves/v27/moonbase13.json";
import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import type { FreeItem } from "../../model/itemInPlay/ItemInPlayNarrowedUnions";
import { roomVerticalLink } from "../../model/RoomJson";
import { type Progression, roomSpatialIndexKey } from "../../model/RoomState";
import { campaign } from "../../originalCampaign/campaign";
import type { OriginalCampaignRoomId } from "../../originalCampaign/OriginalCampaignRoomId";
import { savedGamesMigrations } from "../../persistMigrations/savedGamesMigrations";
import { persistVersion } from "../../store/persist/persist";
import { noPlanetsLiberated } from "../../store/slices/gameInPlay/gameInPlaySlice";
import type { SavedGamesSliceState } from "../../store/slices/savedGames/savedGamesSlice";
import { badJsonClone } from "../../utils/badJsonClone";
import { valuesIter } from "../../utils/entries";
import { unitVectors } from "../../utils/vectors/unitVectors";
import type { DirectionZ, Xyz } from "../../utils/vectors/vectors";
import type { HudInputState } from "../input/hudInputState";
import { InputStateTracker } from "../input/InputStateTracker";
import { loadGameState } from "./loadGameState";
import { loadPlayer } from "./loadRoom/loadPlayer";
import type { SavedGame, UnindexedRoomState } from "./saving/SavedGameState";

test("if there is a saved game with both characters in the same room, only load one copy of that room", () => {
  const savedRoom: UnindexedRoomState<OriginalCampaignRoomId, string> = {
    id: "blacktooth1head",
    roomTime: 0,
    roomFrameStartTime: 0,
    progression: 0 as Progression,
    items: {
      head: loadPlayer(
        {
          type: "player",
          position: { x: 0, y: 0, z: 0 },
          config: {
            which: "head",
          },
        },
        "head",
      ),
      heels: loadPlayer(
        {
          type: "player",
          position: { x: 1, y: 0, z: 0 },
          config: {
            which: "heels",
          },
        },
        "heels",
      ),
    },
    planet: "blacktooth",
    color: {
      hue: "yellow",
      shade: "basic",
    },
    roomJson: {
      planet: "blacktooth",
      color: {
        hue: "yellow",
        shade: "basic",
      },
      items: {},
    },
  };

  const loadedGameState = loadGameState({
    campaign,
    inputStateTracker: new InputStateTracker(new Map(), {} as HudInputState),
    savedGame: {
      gameInPlay: {
        planetsLiberated: noPlanetsLiberated,
        scrollsRead: {},
        roomsExplored: {},
        pickupsCollected: {},
        campaignLocator: {
          type: "bundled",
          campaignName: "original",
          userId: "@@original",
        },
        freeCharacters: {},
      },
      saveTime: 0,
      gameState: {
        gameTime: 0,
        currentCharacterName: "heels",
        entryState: {},
        characterRooms: {
          // both characters in the same room:
          head: badJsonClone(savedRoom),
          heels: badJsonClone(savedRoom),
        },
      },
    },
  });

  // only one copy of the rooms should have been loaded:
  expect
    .soft(loadedGameState.characterRooms.head)
    .toBe(loadedGameState.characterRooms.heels);

  // the single loaded room should have an index added (this wasn't in the save, it needs to be
  // generated on load):
  expect
    .soft(loadedGameState.characterRooms.head![roomSpatialIndexKey])
    .toBeDefined();
});

/** the shape of a committed e2e save fixture, as far as these tests read it */
type SaveFixture = {
  localStorage: {
    "persist:hohol/savedGames": SavedGamesSliceState & PersistedState;
  };
};

/**
 * Head's and Heels' rooms from a fixture's save once loaded - first migrated
 * as the store migrates saves when it rehydrates
 */
const loadedCharacterRoomsFromFixture = async (
  /** a save the game wrote at an older version */
  fixture: SaveFixture,
) => {
  const migratedSavedGames = (await savedGamesMigrations(
    badJsonClone(fixture.localStorage["persist:hohol/savedGames"]),
    persistVersion,
  )) as unknown as SavedGamesSliceState;
  const [savedGame] = Object.values(migratedSavedGames.saves) as Array<
    SavedGame<OriginalCampaignRoomId>
  >;
  const { head, heels } = loadGameState({
    campaign,
    inputStateTracker: new InputStateTracker(new Map(), {} as HudInputState),
    savedGame,
  }).characterRooms;
  // every fixture saves Head and Heels apart, each in their own room:
  return { head: head!, heels: heels! };
};

describe.for([
  {
    writtenBy: "v25",
    blacktooth33: blacktooth33v25 as unknown as SaveFixture,
    blacktooth63: blacktooth63v25 as unknown as SaveFixture,
    bookworld21: bookworld21v25 as unknown as SaveFixture,
    finalroom: finalroomV25 as unknown as SaveFixture,
  },
  {
    writtenBy: "v27",
    blacktooth33: blacktooth33v27 as unknown as SaveFixture,
    blacktooth63: blacktooth63v27 as unknown as SaveFixture,
    bookworld21: bookworld21v27 as unknown as SaveFixture,
    finalroom: finalroomV27 as unknown as SaveFixture,
  },
])(
  "saves written by $writtenBy",
  ({ blacktooth33, blacktooth63, bookworld21, finalroom }) => {
    // these saves mark the item Heels would pick up next on the item itself:
    test("an old save (blacktooth33) loads with no item marking itself as next to pick up", async () => {
      const { head: headRoom, heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);

      expect
        .soft(headRoom.items["monster@112v59t"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(headRoom.items["monster@cxanqv"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(headRoom.items["pickup@1ix8fg2"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(heelsRoom.items["pickup@1ppdvu1"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(heelsRoom.items["pickup@piew9s"].state)
        .not.toHaveProperty("wouldPickUpNext");
    });

    test("an old save (bookworld21) loads with no item marking itself as next to pick up", async () => {
      const { head: headRoom, heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(bookworld21);

      expect
        .soft(headRoom.items["monster@1itrue5"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(headRoom.items["monster@9zg1mi"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(headRoom.items["monster@arkogn"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(headRoom.items["slidingBlock@w0y9c2"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(heelsRoom.items["pickup@1ppdvu1"].state)
        .not.toHaveProperty("wouldPickUpNext");
      expect
        .soft(heelsRoom.items["pickup@piew9s"].state)
        .not.toHaveProperty("wouldPickUpNext");
    });

    // these saves give every item a disappearing state:
    test("an old save (blacktooth33) loads its monsters with no disappearing state", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);

      expect(headRoom.items["monster@112v59t"].state).not.toHaveProperty(
        "disappearing",
      );
    });

    // these saves give how an item disappears, or null for not:
    test("an old save (blacktooth63) loads whether its blocks are disappearing, and its pickups with no disappearing state", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth63);

      expect({
        disappearingBlock: (
          headRoom.items["block@15nub15_0_0_0"] as ItemTypeUnion<"block">
        ).state.disappearing,
        stableBlock: (headRoom.items["block@w5vlg5"] as ItemTypeUnion<"block">)
          .state.disappearing,
        pickupHasDisappearing:
          "disappearing" in headRoom.items["pickup@1ss6v82"].state,
      }).toEqual({
        disappearingBlock: true,
        stableBlock: false,
        pickupHasDisappearing: false,
      });
    });

    test("an old save loads Heels with nothing to pick up next", async () => {
      const { heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);
      const heels = heelsRoom.items.heels as ItemTypeUnion<"heels">;

      expect(heels.state.wouldPickUpNextItemId).toBe(null);
    });

    test("old saves migrate monster .config.which to .type", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);

      expect<ItemInPlayType[]>([
        headRoom.items["monster@112v59t"].type,
        headRoom.items["monster@cxanqv"].type,
      ]).toEqual<ItemInPlayType[]>(["cyberman", "dalek"]);
    });

    test("old saves of monsters load with their touch timing initialised", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);
      const cyberman = headRoom.items[
        "monster@112v59t"
      ] as ItemTypeUnion<"cyberman">;
      const dalek = headRoom.items["monster@cxanqv"] as ItemTypeUnion<"dalek">;

      expect.soft(cyberman.state.durationOfTouch).toBe(0);
      expect.soft(dalek.state.durationOfTouch).toBe(0);
    });

    test("old saves of monsters load with disabled in place of activated", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);
      // both saved enabled:
      const cyberman = headRoom.items[
        "monster@112v59t"
      ] as ItemTypeUnion<"cyberman">;
      const dalek = headRoom.items["monster@cxanqv"] as ItemTypeUnion<"dalek">;

      // enabled is the default, so the configs leave it out:
      expect.soft(cyberman.config).not.toHaveProperty("disabled");
      expect.soft(dalek.config).not.toHaveProperty("disabled");
      expect.soft(cyberman.state.disabled).toBe(false);
      expect.soft(dalek.state.disabled).toBe(false);
      expect.soft(cyberman.state.everEnabled).toBe(true);
      expect.soft(dalek.state.everEnabled).toBe(true);
    });

    test("old saves of monsters load moving by their configs' locomotion", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);
      const dalek = headRoom.items["monster@cxanqv"] as ItemTypeUnion<"dalek">;

      expect(dalek.state.locomotion).toBe("patrol-randomly-diagonal");
    });

    test("old saves load rooms with their frame starting at their room time", async () => {
      const { head: headRoom, heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);

      expect.soft(headRoom.roomFrameStartTime).toBe(headRoom.roomTime);
      expect.soft(heelsRoom.roomFrameStartTime).toBe(heelsRoom.roomTime);
    });

    test("old saves load free items with no carried speed", async () => {
      const { head: headRoom, heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);
      const head = headRoom.items.head as FreeItem;
      const cyberman = headRoom.items["monster@112v59t"] as FreeItem;
      const dalek = headRoom.items["monster@cxanqv"] as FreeItem;
      const headRoomPickup = headRoom.items["pickup@1ix8fg2"] as FreeItem;
      const heels = heelsRoom.items.heels as FreeItem;
      const heelsRoomPickup1 = heelsRoom.items["pickup@1ppdvu1"] as FreeItem;
      const heelsRoomPickup2 = heelsRoom.items["pickup@piew9s"] as FreeItem;

      expect.soft(head.state.liftVel.z).toBe(0);
      expect.soft(cyberman.state.liftVel.z).toBe(0);
      expect.soft(dalek.state.liftVel.z).toBe(0);
      expect.soft(headRoomPickup.state.liftVel.z).toBe(0);
      expect.soft(heels.state.liftVel.z).toBe(0);
      expect.soft(heelsRoomPickup1.state.liftVel.z).toBe(0);
      expect.soft(heelsRoomPickup2.state.liftVel.z).toBe(0);
    });

    test("old saves of scenery players load facing their start direction", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(finalroom);
      // one of each start direction in the room:
      const facingTowards = headRoom.items[
        "sceneryPlayer@112v59t"
      ] as ItemTypeUnion<"sceneryPlayer">;
      const facingTowardsLeft = headRoom.items[
        "sceneryPlayer@113zhuo"
      ] as ItemTypeUnion<"sceneryPlayer">;
      const facingTowardsRight = headRoom.items[
        "sceneryPlayer@1qd5anz"
      ] as ItemTypeUnion<"sceneryPlayer">;
      const facingRight = headRoom.items[
        "sceneryPlayer@uqgcvy"
      ] as ItemTypeUnion<"sceneryPlayer">;
      const facingAwayRight = headRoom.items[
        "sceneryPlayer@z8qyr6"
      ] as ItemTypeUnion<"sceneryPlayer">;

      expect
        .soft(facingTowards.state.visualFacingVector)
        .toEqual<Xyz>(unitVectors.towards);
      expect
        .soft(facingTowardsLeft.state.visualFacingVector)
        .toEqual<Xyz>(unitVectors.towardsLeft);
      expect
        .soft(facingTowardsRight.state.visualFacingVector)
        .toEqual<Xyz>(unitVectors.towardsRight);
      expect
        .soft(facingRight.state.visualFacingVector)
        .toEqual<Xyz>(unitVectors.right);
      expect
        .soft(facingAwayRight.state.visualFacingVector)
        .toEqual<Xyz>(unitVectors.awayRight);
    });

    test("old saves of lifts with no direction load going up, which leaving it out meant", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);

      expect(
        (headRoom.items["lift@86frd2"] as ItemTypeUnion<"lift">).config
          .direction,
      ).toEqual<Xyz>(unitVectors.up);
    });

    test('old saves of a lift going "down" load it as a downwards vector', async () => {
      const savedGoingDown = badJsonClone(blacktooth33);
      const [savedGame] = valuesIter(
        savedGoingDown.localStorage["persist:hohol/savedGames"].saves,
      );
      // old saves name the way a lift is going:
      (
        savedGame.gameState.characterRooms.head!.items[
          "lift@86frd2"
        ] as unknown as { state: { direction: DirectionZ } }
      ).state.direction = "down";

      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(savedGoingDown);

      expect(
        (headRoom.items["lift@86frd2"] as ItemTypeUnion<"lift">).state
          .direction,
      ).toEqual<Xyz>(unitVectors.down);
    });

    test("old saves' links to the room above load keyed up", async () => {
      const { head: headRoom } =
        await loadedCharacterRoomsFromFixture(blacktooth33);

      expect(roomVerticalLink(headRoom.roomJson, "up")).toEqual({
        room: "blacktooth34",
      });
    });

    test("saves without a playable's visual facing load it from its facing", async () => {
      const savedWithoutVisualFacing = badJsonClone(blacktooth33);
      const [savedGame] = valuesIter(
        savedWithoutVisualFacing.localStorage["persist:hohol/savedGames"].saves,
      );
      const { head: savedHeadRoom, heels: savedHeelsRoom } =
        savedGame.gameState.characterRooms;
      delete (
        savedHeadRoom!.items.head.state as { visualFacingVector?: unknown }
      ).visualFacingVector;
      delete (
        savedHeelsRoom!.items.heels.state as { visualFacingVector?: unknown }
      ).visualFacingVector;

      const { head: headRoom, heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(savedWithoutVisualFacing);
      const head = headRoom.items.head as ItemTypeUnion<"head">;
      const heels = heelsRoom.items.heels as ItemTypeUnion<"heels">;

      // saved facing away and towards:
      expect
        .soft(head.state.visualFacingVector)
        .toEqual<Xyz>({ x: 0, y: 1, z: 0 });
      expect
        .soft(heels.state.visualFacingVector)
        .toEqual<Xyz>({ x: 0, y: -1, z: 0 });
    });

    test.for([
      // types that have no times in json, saved without them:
      ["head", "monster@112v59t", { x: 1, y: 1, z: 1 }],
      ["head", "monster@cxanqv", { x: 1, y: 1, z: 1 }],
      ["head", "head", { x: 1, y: 1, z: 1 }],
      // saved without times:
      ["heels", "deadlyBlock@1ix8fg2", { x: 1, y: 1, z: 1 }],
      // saved without times:
      ["heels", "teleporter@111mivd", { x: 1, y: 1, z: 1 }],
      // saved as `{ y: 8, z: 3 }`:
      ["heels", "barrier@3tiy5o", { x: 1, y: 8, z: 3 }],
      // saved as `{ y: 6 }`:
      ["heels", "conveyor@113887z", { x: 1, y: 6, z: 1 }],
      // saved as `{ x: 8, y: 8 }`:
      ["head", "floor@111mivd", { x: 8, y: 8, z: 1 }],
      ["heels", "floor@111mivd", { x: 8, y: 8, z: 1 }],
      // saved with only their tiles - right, towards, away, left, towards:
      ["head", "wall@111mivd", { x: 1, y: 8, z: 1 }],
      ["head", "wall@111mivd~1", { x: 3, y: 1, z: 1 }],
      ["head", "wall@113pnem", { x: 8, y: 1, z: 1 }],
      ["head", "wall@1htc4g5", { x: 1, y: 8, z: 1 }],
      ["head", "wall@qzrr10", { x: 3, y: 1, z: 1 }],
      // saved with only their tiles - right, towards, away, left, left:
      ["heels", "wall@111mivd", { x: 1, y: 8, z: 1 }],
      ["heels", "wall@111mivd~1", { x: 8, y: 1, z: 1 }],
      ["heels", "wall@113pnem", { x: 8, y: 1, z: 1 }],
      ["heels", "wall@15nwyjg", { x: 1, y: 3, z: 1 }],
      ["heels", "wall@1htc4g5", { x: 1, y: 3, z: 1 }],
    ] as const)(
      "an old save loads %s's room's %s with its times complete",
      async ([characterName, itemId, expectedTimes]) => {
        const characterRooms =
          await loadedCharacterRoomsFromFixture(blacktooth33);
        const item = characterRooms[characterName].items[
          itemId
        ] as ItemTypeUnion<
          | "barrier"
          | "conveyor"
          | "cyberman"
          | "dalek"
          | "deadlyBlock"
          | "floor"
          | "head"
          | "teleporter"
          | "wall"
        >;

        expect(item.config.times).toEqual<Xyz>(expectedTimes);
      },
    );

    test("old saves load emitters with their times complete", async () => {
      const { head: headRoom, heels: heelsRoom } =
        await loadedCharacterRoomsFromFixture(finalroom);
      const headRoomEmitter = headRoom.items[
        "emitter@aub51b"
      ] as ItemTypeUnion<"emitter">;
      const teleporterHelpEmitter = heelsRoom.items[
        "teleporter@111mivd-help"
      ] as ItemTypeUnion<"emitter">;

      // saved without times:
      expect
        .soft(headRoomEmitter.config.times)
        .toEqual<Xyz>({ x: 1, y: 1, z: 1 });
      // saved as `{ x: 1, y: 1, z: 0.1 }`:
      expect
        .soft(teleporterHelpEmitter.config.times)
        .toEqual<Xyz>({ x: 1, y: 1, z: 0.1 });
    });
  },
);

test("old saves of monsters switched off load disabled, never enabled", async () => {
  const { head: headRoom } = await loadedCharacterRoomsFromFixture(
    moonbase13v27 as unknown as SaveFixture,
  );
  // one of the four cybermen, all saved off and never activated:
  const cyberman = headRoom.items[
    "monster@13aryq1"
  ] as ItemTypeUnion<"cyberman">;

  expect({
    configDisabled: cyberman.config.disabled,
    disabled: cyberman.state.disabled,
    everEnabled: cyberman.state.everEnabled,
  }).toEqual({ configDisabled: true, disabled: true, everEnabled: false });
});

// moonbase13's two switches each flip the other, and are saved both at "right" (off):
test.for([
  { otherSwitchSetting: "right", gang: true },
  { otherSwitchSetting: "left", gang: false },
] as const)(
  "old saves' switches flipping switches gang them, from the settings they are at (other switch at $otherSwitchSetting)",
  async ({ otherSwitchSetting, gang }) => {
    const savedWithFlip = badJsonClone(moonbase13v27) as unknown as SaveFixture;
    const [savedGame] = valuesIter(
      savedWithFlip.localStorage["persist:hohol/savedGames"].saves,
    );
    (
      savedGame.gameState.characterRooms.head!.items[
        "switch@113887z"
      ] as unknown as { state: { setting: "left" | "right" } }
    ).state.setting = otherSwitchSetting;

    const { head: headRoom } =
      await loadedCharacterRoomsFromFixture(savedWithFlip);

    expect(
      (headRoom.items["switch@113zhuo"] as ItemTypeUnion<"switch">).config,
    ).toHaveProperty("controls", [{ expectType: "switch", gang }]);
  },
);
