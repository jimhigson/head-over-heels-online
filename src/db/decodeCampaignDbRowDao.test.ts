import { expect, test } from "vitest";

import type { Campaign } from "../model/modelTypes";
import { compressCampaignObject } from "./compressCampaignObject";
import { decodeCampaignDbRowDao } from "./decodeCampaignDbRowDao";

test("a db row decodes to a campaign with the row's locator and published flag, not those in an old blob", async () => {
  // decoding never inspects room contents, so an empty record is enough
  const rooms = {} as Campaign<string>["rooms"];
  const oldBlob = {
    rooms,
    locator: { userId: "STALE", campaignName: "STALE", version: 1 },
    meta: { published: false },
    name: "stale-top-level-name",
  };

  // toEqual is exact, so this also asserts no stale `name` leaks through
  expect<Campaign<string>>(
    await decodeCampaignDbRowDao({
      created_by: "real-user",
      data: await compressCampaignObject(oldBlob),
      name: "real name",
      version: 9,
      published: true,
    }),
  ).toEqual<Campaign<string>>({
    rooms,
    locator: { userId: "real-user", campaignName: "real name", version: 9 },
    meta: { published: true },
  });
});
