import { expect, test } from "vitest";

import type { EditorCampaign } from "../../editor/editorTypes";
import { levelEditorCampaignMigrationTransform } from "./levelEditorCampaignMigrationTransform";

test("a campaign restored from storage has its teleporters' store-path conditions migrated", () => {
  const stored = {
    locator: { campaignName: "test", userId: "test", version: 0 },
    rooms: {
      room: {
        id: "room",
        planet: "egyptus",
        color: { hue: "cyan", shade: "basic" },
        items: {
          t: {
            type: "teleporter",
            position: { x: 0, y: 0, z: 0 },
            config: {
              toRoom: "elsewhere",
              activatedOnStoreValue: "planetsLiberated.egyptus",
            },
          },
        },
      },
    },
  } as unknown as EditorCampaign;

  const restored = levelEditorCampaignMigrationTransform.out(
    stored,
    "campaignInProgress",
    {},
  );

  expect(Object.values(restored?.rooms ?? {})[0]?.items).toEqual({
    t: {
      type: "teleporter",
      position: { x: 0, y: 0, z: 0 },
      config: { toRoom: "elsewhere", activatedIfPlanetLiberated: "egyptus" },
    },
  });
});

test.for([
  { userId: "@@original", campaignName: "original", type: "bundled" },
  { userId: "user", campaignName: "my campaign", type: "db" },
])(
  "a campaign stored without a locator type, by $userId, is restored as $type",
  ({ userId, campaignName, type }) => {
    const restored = levelEditorCampaignMigrationTransform.out(
      {
        locator: { userId, campaignName, version: 1 },
        rooms: {},
      } as unknown as EditorCampaign,
      "campaignInProgress",
      {},
    );

    expect(restored?.locator).toEqual({
      type,
      userId,
      campaignName,
      version: 1,
    });
  },
);

test.for([
  { name: "without a name", locator: { userId: "anon", version: 0 } },
  { name: "as unsaved", locator: { type: "unsaved" } },
])("a campaign stored $name is restored as unsaved", ({ locator }) => {
  const restored = levelEditorCampaignMigrationTransform.out(
    { locator, rooms: {} } as unknown as EditorCampaign,
    "campaignInProgress",
    {},
  );

  expect(restored?.locator).toEqual({ type: "unsaved" });
});
