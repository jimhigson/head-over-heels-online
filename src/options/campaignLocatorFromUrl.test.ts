import { afterEach, expect, test, vi } from "vitest";

import { originalCampaignLocator, sequelCampaignLocator } from "../gameInfo";
import type { CampaignLocator } from "../model/modelTypes";
import { campaignLocatorFromUrl } from "./campaignLocatorFromUrl";
import { typedURLSearchParams } from "./queryParams";
import { setCampaignSearchParams } from "./setCampaignSearchParams";

afterEach(() => {
  vi.unstubAllGlobals();
});

test.for<CampaignLocator>([
  originalCampaignLocator,
  sequelCampaignLocator,
  {
    type: "data",
    userId: "user",
    campaignName: "my campaign",
    formatVersion: 2,
    roomsData: "H4sI_-==",
  },
])("a $type campaign put in a url is read back from it", (campaignLocator) => {
  const searchParams = typedURLSearchParams("");
  setCampaignSearchParams(searchParams, campaignLocator);
  vi.stubGlobal("window", { location: { search: `?${searchParams}` } });

  expect(campaignLocatorFromUrl()).toEqual(campaignLocator);
});

test("a url without a campaign type names no campaign", () => {
  vi.stubGlobal("window", {
    location: { search: "?campaignName=my+campaign&campaignAuthorUserId=user" },
  });

  expect(campaignLocatorFromUrl()).toBeUndefined();
});
