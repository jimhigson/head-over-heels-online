import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { campaignFormatVersion } from "../../model/modelTypes";
import { campaignVersionsSummary } from "./campaignVersionsSummary";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-07T12:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

const older = campaignFormatVersion - 1;
const newer = campaignFormatVersion + 1;

test.for<{
  name: string;
  /**
   * newest first
   */
  versions: Array<{ savedAt: string; format: null | number }>;
  expected: string;
}>([
  {
    name: "several versions, one in the current format",
    versions: [
      { savedAt: "2026-12-06T12:00:00Z", format: campaignFormatVersion },
      { savedAt: "2026-10-01T12:00:00Z", format: older },
      { savedAt: "2026-07-03T12:00:00Z", format: null },
    ],
    expected: "There have been **3** versions over the last **5** months.",
  },
  {
    name: "one version, a month old",
    versions: [
      { savedAt: "2026-11-05T12:00:00Z", format: campaignFormatVersion },
    ],
    expected: "There has been **1** version over the last month.",
  },
  {
    name: "a version just saved",
    versions: [
      { savedAt: "2026-12-07T12:00:00Z", format: campaignFormatVersion },
    ],
    expected: "There has been **1** version over the last second.",
  },
  {
    name: "only older formats",
    versions: [
      { savedAt: "2026-12-06T12:00:00Z", format: older },
      { savedAt: "2024-12-06T12:00:00Z", format: null },
    ],
    expected:
      "There have been **2** versions over the last **2** years. *None in the current format, needs migration*",
  },
  {
    name: "only a newer format, which can't be migrated to this one",
    versions: [{ savedAt: "2026-12-04T12:00:00Z", format: newer }],
    expected: "There has been **1** version over the last **3** days.",
  },
])("$name", ({ versions, expected }) => {
  expect(
    campaignVersionsSummary(
      versions.map(({ savedAt, format }, i) => ({
        version: versions.length - i,
        created_at: savedAt,
        format_version: format,
        published: false,
      })),
    ),
  ).toBe(expected);
});
