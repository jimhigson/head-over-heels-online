import { expect, test } from "vitest";

import {
  classifySaveError,
  saveCampaignToDb,
  type SaveFailure,
  saveFailureFromThrown,
} from "./campaign";
import type { CampaignDbClient } from "./CampaignDbClient";

test("classifySaveError maps a stale-base-version rejection to a conflict with the latest version", () => {
  expect<SaveFailure>(
    classifySaveError({
      code: "P0001",
      message: "stale_base_version: expected latest 6, found 7",
    }),
  ).toEqual<SaveFailure>({
    type: "conflict",
    latest: 7,
    message: "stale_base_version: expected latest 6, found 7",
  });
});

test("classifySaveError maps a unique-version race (23505) to a conflict", () => {
  expect(
    classifySaveError({ code: "23505", message: "duplicate key value" }).type,
  ).toBe("conflict");
});

test("classifySaveError maps a not-null created_by (23502) to auth", () => {
  expect(classifySaveError({ code: "23502", message: "null value" }).type).toBe(
    "auth",
  );
});

test("classifySaveError maps a missing error code to network", () => {
  expect(classifySaveError({ message: "Failed to fetch" }).type).toBe(
    "network",
  );
});

test("classifySaveError falls back to other for an unrecognised code", () => {
  expect(classifySaveError({ code: "42P01", message: "boom" }).type).toBe(
    "other",
  );
});

test("a save the db refuses throws, and the reason can be read from what was thrown", async () => {
  const refusingDb: CampaignDbClient = {
    rpc: async () => ({
      data: null,
      error: {
        code: "P0001",
        message: "stale_base_version: expected latest 6, found 7",
        details: null,
        hint: null,
      },
    }),
  };

  const thrown = await saveCampaignToDb(
    refusingDb,
    {
      created_by: "testUserId",
      name: "name",
      data: "compressed",
      published: false,
    },
    { baseVersion: 6 },
  ).catch((e: unknown) => e);

  expect(saveFailureFromThrown(thrown)).toEqual<SaveFailure>({
    type: "conflict",
    latest: 7,
    message: "stale_base_version: expected latest 6, found 7",
  });
});

test("a save that never reached the db failed because of the network", () => {
  expect(
    saveFailureFromThrown(new TypeError("Failed to fetch")),
  ).toEqual<SaveFailure>({ type: "network", message: "Failed to fetch" });
});
