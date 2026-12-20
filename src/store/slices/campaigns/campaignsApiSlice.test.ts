import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { expect, test } from "vitest";

import {
  campaignFormatVersion,
  latestCampaignVersion,
} from "../../../model/modelTypes";
import { createApiPersistConfig } from "../../../utils/redux/api/createApiPersistConfig";
import type { CampaignInStore } from "./CampaignInStore";
import { campaignsApi, selectCampaignsByLocator } from "./campaignsApiSlice";

test("a playtest without a version is not given the db campaign of the same name", () => {
  // as if loaded from the db, although this fake campaign is only local:
  const dbCampaign: CampaignInStore = {
    type: "campaignDbRowDao",
    campaignDbRowDao: {
      created_by: "user",
      name: "name",
      version: 3,
      published: true,
      format_version: campaignFormatVersion,
      data: "",
    },
  };
  const store = configureStore({
    reducer: combineSlices(campaignsApi.slice),
    preloadedState: {
      campaigns: {
        ...campaignsApi.slice.getInitialState(),
        cache: { byLocator: { dbCampaign } },
      },
    },
  });
  const userAndName = { userId: "user", campaignName: "name" };

  expect([
    selectCampaignsByLocator(store.getState(), {
      type: "db",
      ...userAndName,
      version: latestCampaignVersion,
    }),
    selectCampaignsByLocator(store.getState(), {
      type: "data",
      ...userAndName,
      formatVersion: campaignFormatVersion,
      roomsData: "H4sI",
    }),
  ]).toEqual([dbCampaign, undefined]);
});

const dbCampaign = (name: string, version: number): CampaignInStore => ({
  type: "campaignDbRowDao",
  campaignDbRowDao: {
    created_by: "user",
    data: `${name} v${version}`,
    format_version: campaignFormatVersion,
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

test.for([
  { stored: [], picked: undefined },
  { stored: [{ version: 11, format: campaignFormatVersion }], picked: 11 },
  {
    stored: [
      { version: 11, format: campaignFormatVersion },
      { version: 12, format: campaignFormatVersion - 1 },
      { version: 13, format: null },
    ],
    picked: 11,
  },
  {
    stored: [{ version: 12, format: campaignFormatVersion - 1 }],
    picked: undefined,
  },
])(
  "asked for the latest version of a campaign stored as $stored, the game gives $picked",
  ({ stored, picked }) => {
    const byLocator = Object.fromEntries(
      stored.map(({ version, format }): [string, CampaignInStore] => [
        `v${version}`,
        {
          type: "campaignDbRowDao",
          campaignDbRowDao: {
            created_by: "user",
            name: "name",
            version,
            published: true,
            format_version: format,
            data: "",
          },
        },
      ]),
    );
    const store = configureStore({
      reducer: combineSlices(campaignsApi.slice),
      preloadedState: {
        campaigns: {
          ...campaignsApi.slice.getInitialState(),
          cache: { byLocator },
        },
      },
    });

    expect(
      selectCampaignsByLocator(store.getState(), {
        type: "db",
        userId: "user",
        campaignName: "name",
        version: latestCampaignVersion,
      }),
    ).toBe(picked === undefined ? undefined : byLocator[`v${picked}`]);
  },
);
