import { expect } from "@playwright/test";

import {
  jimAtBlockstackingUserId,
  sequelCampaignLocator,
} from "../src/gameInfo";
import { advanceUntilInPage } from "./testUtils/advanceGameTime";
import {
  changeToAnotherRoom,
  clickCheat,
  dismissHoldAfterReload,
  dispatchKeyPress,
  switchCharacter,
} from "./testUtils/gameInteractions";
import {
  getCurrentCharacter,
  getCurrentRoomId,
  snapshotE2eCursor,
  waitForCharacterToBecome,
  waitForCharacterToChangeFrom,
  waitForCurrentPlayable,
  waitForGameState,
  waitForPlayableGrounded,
} from "./testUtils/gameStateQueries";
import { formatProjectName } from "./testUtils/logging";
import {
  advanceUntilDialog,
  backToMainMenu,
  clickOriginalCampaign,
  clickPlayTheGame,
  exitCrownsDialog,
  navigateToSubmenu,
  openInGameMainMenu,
  setSkinViaMenus,
  startCampaignViaMenu,
  waitForDialog,
} from "./testUtils/menuNavigation";
import { osSlowness } from "./testUtils/osSlowness";
import { setupE2ePage } from "./testUtils/pageSetup";
import { test } from "./testUtils/test";

test.describe("persistence across reload", () => {
  test.setTimeout(60_000 * osSlowness);

  test.beforeEach(async ({ page }) => {
    await setupE2ePage(page);
  });

  test("original - switch to heels, change room, reload -> same room, paused", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");

    await waitForCurrentPlayable(page);
    const afterId = await snapshotE2eCursor(page);
    await dispatchKeyPress(page, "Enter", "Enter");
    await waitForCharacterToBecome(page, "heels", afterId);
    expect(await getCurrentCharacter(page)).toBe("heels");

    await clickCheat(page, "cheats-goto-room-egyptus1");
    await page.waitForFunction((roomId) => {
      const state = window._e2e_gamePageGameAi?.gameState;
      return state?.characterRooms[state.currentCharacterName]?.id === roomId;
    }, "egyptus1");
    expect(await getCurrentRoomId(page)).toBe("egyptus1");

    await page.reload();
    await waitForGameState(page);
    expect(await getCurrentCharacter(page)).toBe("heels");
    expect(await getCurrentRoomId(page)).toBe("egyptus1");
  });

  test("sequel - switch character, change room, reload -> same room, paused", async ({
    page,
  }, testInfo) => {
    await startCampaignViaMenu(page, testInfo.project.name, "remake");

    await waitForCurrentPlayable(page);
    const startCharacter = await getCurrentCharacter(page);
    const afterId = await snapshotE2eCursor(page);
    await dispatchKeyPress(page, "Enter", "Enter");
    await waitForCharacterToChangeFrom(page, startCharacter, afterId);
    const otherCharacter = await getCurrentCharacter(page);
    expect(otherCharacter).not.toBe(startCharacter);

    // the cheats' room shortcuts name original-campaign rooms, which the sequel
    // does not have - change to a room this campaign really contains:
    const otherRoomId = await changeToAnotherRoom(page);
    await page.waitForFunction((id) => {
      const state = window._e2e_gamePageGameAi?.gameState;
      return state?.characterRooms[state.currentCharacterName]?.id === id;
    }, otherRoomId);
    const roomBeforeReload = await getCurrentRoomId(page);

    await page.reload();
    await waitForGameState(page);

    expect(await getCurrentCharacter(page)).toBe(otherCharacter);
    expect(await getCurrentRoomId(page)).toBe(roomBeforeReload);
  });

  test("toppy spritesheet survives reload mid-game", async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);

    await page.goto("/?cheats=1&track=0");
    await page.locator('[data-dialog-id="mainMenu"]').waitFor();
    await setSkinViaMenus(page, testInfo.project.name, "toppy");

    await backToMainMenu(page, testInfo.project.name);

    await clickPlayTheGame(page, formattedName);
    await clickOriginalCampaign(page, formattedName);
    await exitCrownsDialog(page, formattedName);
    await page
      .locator('[data-dialog-id="crowns"]')
      .waitFor({ state: "detached" });

    await waitForCurrentPlayable(page);
    await page.reload();
    await waitForGameState(page);

    const skinName = await page.evaluate(() => {
      const store = window._e2e_store;
      if (!store) {
        return undefined;
      }
      return store.getState().userSettings.userSettings.displaySettings.sprites;
    });
    expect(skinName).toBe("toppy");
  });

  test("original - get egyptus crown, reload, view progress -> highlighted", async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);

    await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    await waitForCurrentPlayable(page);
    await clickCheat(page, "cheats-summon-crown-egyptus");
    await advanceUntilDialog(page, "crowns");
    await expect(
      page.locator('[data-test-id="crown-egyptus"]'),
    ).toHaveAttribute("data-collected", "true");
    await expect(
      page.locator('[data-test-id="crown-blacktooth"]'),
    ).toHaveAttribute("data-collected", "false");
    await exitCrownsDialog(page, formattedName);
    await page
      .locator('[data-dialog-id="crowns"]')
      .waitFor({ state: "detached" });

    await page.reload();
    await waitForGameState(page);
    await dismissHoldAfterReload(page);

    await openInGameMainMenu(page, formattedName);
    await navigateToSubmenu(page, "viewCrowns", formattedName);
    await waitForDialog(page, "score");
    await page.click('[data-dialog-id="score"]');
    await page
      .locator('[data-dialog-id="score"]')
      .waitFor({ state: "detached" });
    await waitForDialog(page, "crowns");

    await expect(
      page.locator('[data-test-id="crown-egyptus"]'),
    ).toHaveAttribute("data-collected", "true");
    await expect(
      page.locator('[data-test-id="crown-blacktooth"]'),
    ).toHaveAttribute("data-collected", "false");
  });

  test("campaign in URL - switch character, reload -> same campaign+character", async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);
    const url = `/?${new URLSearchParams({ cheats: "1", track: "0", campaignType: "db", campaignName: sequelCampaignLocator.campaignName, campaignAuthorUserId: jimAtBlockstackingUserId })}`;
    await page.goto(url);
    await waitForGameState(page);
    // first visit to a named URL with no save shows the crowns intro
    await waitForDialog(page, "crowns");
    await exitCrownsDialog(page, formattedName);
    await page
      .locator('[data-dialog-id="crowns"]')
      .waitFor({ state: "detached" });

    await switchCharacter(page, testInfo.project.name);
    const expectedCharacter = await getCurrentCharacter(page);

    await page.reload();
    await waitForGameState(page);
    await dismissHoldAfterReload(page);

    expect(await getCurrentCharacter(page)).toBe(expectedCharacter);
    const campaignName = await page.evaluate(
      () =>
        window._e2e_store?.getState().gameInPlay.gameInPlay.campaignLocator
          ?.campaignName,
    );
    expect(campaignName).toBe(sequelCampaignLocator.campaignName);
  });

  test("campaign URL dropped on reload - state still restored", async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);
    const url = `/?${new URLSearchParams({ cheats: "1", track: "0", campaignType: "db", campaignName: sequelCampaignLocator.campaignName, campaignAuthorUserId: jimAtBlockstackingUserId })}`;
    await page.goto(url);
    await waitForGameState(page);
    // first visit to a named URL with no save shows the crowns intro
    await waitForDialog(page, "crowns");
    await exitCrownsDialog(page, formattedName);
    await page
      .locator('[data-dialog-id="crowns"]')
      .waitFor({ state: "detached" });

    await switchCharacter(page, testInfo.project.name);
    const expectedCharacter = await getCurrentCharacter(page);

    // strip the campaign params - persisted state should still restore
    await page.goto("/?cheats=1&track=0");
    await waitForGameState(page);
    await dismissHoldAfterReload(page);

    expect(await getCurrentCharacter(page)).toBe(expectedCharacter);
    const campaignName = await page.evaluate(
      () =>
        window._e2e_store?.getState().gameInPlay.gameInPlay.campaignLocator
          ?.campaignName,
    );
    expect(campaignName).toBe(sequelCampaignLocator.campaignName);
  });

  test("community URL - first visit shows crowns; save survives reload at same URL and at /", async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);
    const url = `/?${new URLSearchParams({ cheats: "1", track: "0", campaignType: "db", campaignName: "swops_test", campaignAuthorUserId: jimAtBlockstackingUserId })}`;

    await test.step("Visit named URL with no save → crowns intro shown (case 3)", async () => {
      await page.goto(url);
      await waitForGameState(page);
      await waitForDialog(page, "crowns");
      await exitCrownsDialog(page, formattedName);
      await page
        .locator('[data-dialog-id="crowns"]')
        .waitFor({ state: "detached" });
    });

    let expectedCharacter: string | undefined;
    await test.step("Switch character → triggers save", async () => {
      await switchCharacter(page, testInfo.project.name);
      expectedCharacter = await getCurrentCharacter(page);
    });

    await test.step("Reload at same URL → save restored, paused (case 2)", async () => {
      await page.reload();
      await waitForGameState(page);
      await dismissHoldAfterReload(page);
      expect(await getCurrentCharacter(page)).toBe(expectedCharacter);
    });

    await test.step("Reload at / (no params) → last-saved restored, still on swopped character (case 4)", async () => {
      await page.goto("/?cheats=1&track=0");
      await waitForGameState(page);
      await dismissHoldAfterReload(page);
      expect(await getCurrentCharacter(page)).toBe(expectedCharacter);
      const campaignName = await page.evaluate(
        () =>
          window._e2e_store?.getState().gameInPlay.gameInPlay.campaignLocator
            ?.campaignName,
      );
      expect(campaignName).toBe("swops_test");
    });
  });

  test("reincarnation point set in one room survives reload from another, then takes player back", async ({
    page,
  }, testInfo) => {
    const formattedName = formatProjectName(testInfo.project.name);

    await test.step("Start original campaign", async () => {
      await startCampaignViaMenu(page, testInfo.project.name, "originalGame");
    });

    await test.step("Move to a second room before eating the fish", async () => {
      await clickCheat(page, "cheats-goto-room-egyptus1");
      await page.waitForFunction((roomId) => {
        const state = window._e2e_gamePageGameAi?.gameState;
        return state?.characterRooms[state.currentCharacterName]?.id === roomId;
      }, "egyptus1");
      expect(await getCurrentRoomId(page)).toBe("egyptus1");
    });

    let fishRoom: string | undefined;
    await test.step("Eat a reincarnation fish; saveGameThunk fires on pickup", async () => {
      // let the entry into the room finish first: the fish is summoned where
      // the character is, so summoning mid-walk leaves it behind them
      await waitForPlayableGrounded(page);
      await clickCheat(page, "cheats-summon-reincarnation");
      await advanceUntilInPage(
        page,
        () =>
          window._e2e_store?.getState().gameInPlay.gameInPlay
            .reincarnationPoint !== undefined,
        "the fish to be eaten",
      );
      fishRoom = await getCurrentRoomId(page);
      expect(fishRoom).toBe("egyptus1");
    });

    await test.step("Jump to a different planet (Penitentiary)", async () => {
      await clickCheat(page, "cheats-goto-room-penitentiary1");
      await page.waitForFunction((roomId) => {
        const state = window._e2e_gamePageGameAi?.gameState;
        return state?.characterRooms[state.currentCharacterName]?.id === roomId;
      }, "penitentiary1");
      expect(await getCurrentRoomId(page)).toBe("penitentiary1");
    });

    await test.step("Reload and dismiss the hold dialog", async () => {
      await page.reload();
      await waitForGameState(page);
      await dismissHoldAfterReload(page);
    });

    // The reincarnationPoint surviving rehydrate is verified end-to-end by
    // the next step finding the Reincarnate menu item (only rendered when
    // hasReincarnationPoint is true), and the step after that landing in
    // the right room.
    await test.step("Open in-game main menu → quitGameConfirm → Reincarnate", async () => {
      await openInGameMainMenu(page, formattedName);
      await navigateToSubmenu(page, "quitGame", formattedName);
      await waitForDialog(page, "quitGameConfirm");
      await navigateToSubmenu(page, "reincarnate", formattedName);
      await waitForDialog(page, "reincarnatedRestart");
      await page.click('[data-dialog-id="reincarnatedRestart"]');
      await waitForDialog(page, "reincarnatedRestart", { state: "detached" });
    });

    await test.step("Player is back at the fish room, not the room before reload", async () => {
      expect(await getCurrentRoomId(page)).toBe(fishRoom);
    });
  });
});
