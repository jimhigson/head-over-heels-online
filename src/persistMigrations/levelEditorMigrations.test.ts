import { expect, test } from "vitest";

import { levelEditorMigrations } from "./levelEditorMigrations";

/**
 * what v27 and earlier kept, whose persist version was 23
 */
const persistedByV27 = { _persist: { version: 23, rehydrated: false } };

test("v28 records both campaigns the editor kept as being from before formats were recorded, leaving their rooms as they were", async () => {
  // rooms held their own id until campaign format 2:
  const rooms = { room: { id: "room", items: {} } };
  const locator = { userId: "user", campaignName: "my campaign", version: 2 };

  const v28State = await levelEditorMigrations(
    {
      ...persistedByV27,
      campaignInProgress: { locator: { ...locator }, rooms },
      remoteCampaign: { locator: { ...locator }, rooms },
    } as Parameters<typeof levelEditorMigrations>[0],
    28,
  );

  const migratedCampaign = {
    formatVersion: null,
    locator: { type: "db", ...locator },
    rooms: { room: { id: "room", items: {} } },
  };
  expect(v28State).toMatchObject({
    campaignInProgress: migratedCampaign,
    remoteCampaign: migratedCampaign,
  });
});

test("v28 empties the undo history, which v27 kept as whole rooms", async () => {
  const v28State = await levelEditorMigrations(
    {
      ...persistedByV27,
      campaignInProgress: {
        locator: { userId: "user", campaignName: "my campaign", version: 2 },
        rooms: { room: { id: "room", items: {} } },
      },
      history: {
        room: {
          undo: [
            {
              room: { id: "room", items: {} },
              description: { kind: "clearRoom" },
              timestamp: 0,
            },
          ],
          redo: [],
        },
      },
    } as Parameters<typeof levelEditorMigrations>[0],
    28,
  );

  expect(v28State).toHaveProperty("history", {});
});

test("v28 goes back to the pointer from the item tool, which v27 kept with one item", async () => {
  const v28State = await levelEditorMigrations(
    {
      ...persistedByV27,
      campaignInProgress: {
        locator: { userId: "anon", version: 0 },
        rooms: {},
      },
      tool: { type: "item", item: { type: "block", config: {} } },
    } as Parameters<typeof levelEditorMigrations>[0],
    28,
  );

  expect(v28State).toHaveProperty("tool", { type: "pointer" });
});

test.for([
  {
    name: "the original campaign",
    locator: { userId: "@@original", campaignName: "original", version: -1 },
    // bundled campaigns have no versions:
    migratedLocator: {
      type: "bundled",
      userId: "@@original",
      campaignName: "original",
    },
  },
  {
    name: "a campaign in the db",
    locator: { userId: "user", campaignName: "my campaign", version: 1 },
    migratedLocator: {
      type: "db",
      userId: "user",
      campaignName: "my campaign",
      version: 1,
    },
  },
  {
    name: "a campaign that was never saved",
    locator: { userId: "anon", version: 0 },
    migratedLocator: { type: "unsaved" },
  },
])(
  "v28 gives a type to the locator of $name",
  async ({ locator, migratedLocator }) => {
    const v28State = await levelEditorMigrations(
      {
        ...persistedByV27,
        campaignInProgress: { locator, rooms: {} },
      } as Parameters<typeof levelEditorMigrations>[0],
      28,
    );

    expect(v28State).toHaveProperty(
      "campaignInProgress.locator",
      migratedLocator,
    );
  },
);
