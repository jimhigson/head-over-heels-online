import { expect, test } from "vitest";

import { createApiPersistConfig } from "./createApiPersistConfig";

test("only the data each endpoint's persist says to keep is stored", () => {
  const { whitelist, transforms } = createApiPersistConfig<{
    username: { args: { userId: string }; data: string; error: unknown };
    lastSeen: { args: { userId: string }; data: number; error: unknown };
    score: { args: { userId: string }; data: number; error: unknown };
  }>({
    username: { load: async () => "", persist: true },
    lastSeen: { load: async () => 0 },
    score: { load: async () => 0, persist: (score) => score > 5 },
  });
  const cache = {
    username: { '{"userId":"user1"}': "head" },
    lastSeen: { '{"userId":"user1"}': 3 },
    score: { '{"userId":"user1"}': 3, '{"userId":"user2"}': 8 },
  };

  const [cacheTransform] = transforms!;

  expect([
    whitelist,
    cacheTransform.in(cache, "cache", { cache, requests: {} }),
  ]).toEqual([
    ["cache"],
    {
      username: { '{"userId":"user1"}': "head" },
      score: { '{"userId":"user2"}': 8 },
    },
  ]);
});
