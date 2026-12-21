import { expect, test } from "vitest";

import { createApiPersistConfig } from "./createApiPersistConfig";

test("only the cache of endpoints with persist is stored", () => {
  const { whitelist, transforms } = createApiPersistConfig<{
    username: { args: string; data: string };
    score: { args: string; data: number };
  }>({
    username: { load: async () => "", persist: true },
    score: { load: async () => 0 },
  });
  const cache = { username: { '"user1"': "head" }, score: { '"user1"': 3 } };

  const [cacheTransform] = transforms!;

  expect([
    whitelist,
    cacheTransform.in(cache, "cache", { cache, requests: {} }),
  ]).toEqual([["cache"], { username: { '"user1"': "head" } }]);
});
