import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { expect, test } from "vitest";

import { columnarEncode } from "../../../columnar/encoder";
import { originalCampaignLocator } from "../../../gameInfo";
import type { Campaign } from "../../../model/modelTypes";
import { compressObject } from "../../../utils/compressObject";
import type { CampaignInStore } from "./CampaignInStore";
import { campaignsApi, loadCampaignsByLocator } from "./campaignsApiSlice";
import { stableCampaignPromise } from "./stableCampaignPromise";

const locator = { userId: "user", campaignName: "name", version: 3 };

/**
 * a wall sized by `times`, as walls were in an older format, without `tiles`
 */
const oldFormatRooms = {
  room: {
    planet: "blacktooth",
    color: { hue: "cyan", shade: "basic" },
    size: { x: 8, y: 8 },
    items: {
      wall: {
        type: "wall",
        position: { x: 0, y: 0, z: 0 },
        config: { direction: "towards", times: { x: 3 } },
      },
    },
  },
} as unknown as Campaign<string>["rooms"];

test("a campaign from the db is migrated to the current format", async () => {
  const { rooms } = await stableCampaignPromise({
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "user",
      data: await compressObject(columnarEncode(oldFormatRooms)),
      name: "name",
      published: true,
      version: 3,
    },
  });

  expect(rooms["room"].items["wall"].config).toHaveProperty("tiles");
});

test("a campaign from its own locator is never migrated", async () => {
  const store = configureStore({ reducer: combineSlices(campaignsApi.slice) });

  const loadResult = await loadCampaignsByLocator(store, {
    type: "data",
    ...locator,
    roomsData: await compressObject(columnarEncode(oldFormatRooms)),
  });
  if (loadResult.status === "rejected") {
    throw new Error("could not load the campaign", {
      cause: loadResult.reason,
    });
  }
  const { rooms } = await stableCampaignPromise(loadResult.value);

  expect(rooms).toEqual(oldFormatRooms);
});

test("the same campaign in the store always gives the same promise", () => {
  const campaignInStore: CampaignInStore = {
    type: "campaign",
    campaign: { rooms: oldFormatRooms, locator: originalCampaignLocator },
  };

  expect(stableCampaignPromise(campaignInStore)).toBe(
    stableCampaignPromise(campaignInStore),
  );
});
