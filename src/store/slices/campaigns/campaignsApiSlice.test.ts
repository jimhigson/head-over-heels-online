import { expect, test } from "vitest";

import { createApiPersistConfig } from "../../../utils/redux/api/createApiPersistConfig";
import type { CampaignInStore } from "./CampaignInStore";
import { campaignsApi } from "./campaignsApiSlice";

const dbCampaign = (name: string, version: number): CampaignInStore => ({
  type: "campaignDbRowDao",
  campaignDbRowDao: {
    created_by: "user",
    data: `${name} v${version}`,
    name,
    published: false,
    version,
  },
});

test("only the newest version of each db campaign is kept between sessions", () => {
  const { transforms } = createApiPersistConfig(campaignsApi.endpoints);
  const [cacheTransform] = transforms!;
  const cache = {
    byLocator: {
      foo9: dbCampaign("foo", 9),
      foo11: dbCampaign("foo", 11),
      foo10: dbCampaign("foo", 10),
      bar2: dbCampaign("bar", 2),
    },
  };

  expect(cacheTransform.in(cache, "cache", { cache, requests: {} })).toEqual({
    byLocator: { foo11: cache.byLocator.foo11, bar2: cache.byLocator.bar2 },
  });
});
