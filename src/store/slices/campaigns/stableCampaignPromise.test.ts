import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { expect, test } from "vitest";

import { columnarEncode } from "../../../columnar/encoder";
import { originalCampaignLocator } from "../../../gameInfo";
import type { Campaign } from "../../../model/modelTypes";
import { compressObject } from "../../../utils/compressObject";
import type { CampaignInStore } from "./CampaignInStore";
import { campaignsApi } from "./campaignsApiSlice";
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

test("a campaign from the db keeps the format it was saved in", async () => {
  const { formatVersion, rooms } = await stableCampaignPromise({
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "user",
      data: await compressObject(columnarEncode(oldFormatRooms)),
      format_version: 1,
      name: "name",
      published: true,
      version: 3,
    },
  });

  expect({ formatVersion, rooms }).toEqual({
    formatVersion: 1,
    rooms: oldFormatRooms,
  });
});

test("a campaign from its own locator is never migrated", async () => {
  const store = configureStore({ reducer: combineSlices(campaignsApi.slice) });
  const { loadCampaignsByLocator } = campaignsApi.bindToStore(store);

  const loadResult = await loadCampaignsByLocator({
    type: "data",
    ...locator,
    formatVersion: 1,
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
    campaign: {
      formatVersion: 1,
      rooms: oldFormatRooms,
      locator: originalCampaignLocator,
    },
  };

  expect(stableCampaignPromise(campaignInStore)).toBe(
    stableCampaignPromise(campaignInStore),
  );
});
