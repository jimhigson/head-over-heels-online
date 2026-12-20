import { expect, test } from "vitest";

import {
  type Campaign,
  campaignFormatVersion,
  type CampaignRooms,
} from "../model/modelTypes";
import { decodeCampaignInLocator } from "./decodeCampaignInLocator";
import { makeDataCampaignLocator } from "./makeDataCampaignLocator";

const rooms: CampaignRooms<string> = {
  room: {
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      head: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "head" },
      },
    },
  },
};

test("a campaign's rooms are restored from its data locator", async () => {
  const locator = await makeDataCampaignLocator(rooms, {
    userId: "user",
    campaignName: "my campaign",
  });

  expect<Campaign<string>>(await decodeCampaignInLocator(locator)).toEqual<
    Campaign<string>
  >({ formatVersion: campaignFormatVersion, rooms, locator });
});
