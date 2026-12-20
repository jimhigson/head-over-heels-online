import { expect, test } from "vitest";

import type { EditorCampaign } from "../../editor/editorTypes";
import { levelEditorCampaignFormatTransform } from "./levelEditorCampaignFormatTransform";

test("a campaign kept without a format is restored as from before formats were recorded", () => {
  const stored = {
    locator: { campaignName: "test", userId: "test", version: 0 },
    rooms: {},
  } as unknown as EditorCampaign;

  const restored = levelEditorCampaignFormatTransform.out(
    stored,
    "campaignInProgress",
    {},
  );

  expect(restored?.formatVersion).toBe(null);
});

test("a campaign kept in an older format is restored unmigrated", () => {
  const stored = {
    formatVersion: 1,
    locator: { campaignName: "test", userId: "test", version: 0 },
    rooms: {
      room: {
        id: "room",
        planet: "egyptus",
        color: { hue: "cyan", shade: "basic" },
        items: {},
      },
    },
  } as unknown as EditorCampaign;

  const restored = levelEditorCampaignFormatTransform.out(
    structuredClone(stored),
    "campaignInProgress",
    {},
  );

  expect(restored).toEqual(stored);
});
