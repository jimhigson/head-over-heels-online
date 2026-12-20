import { expect, test } from "vitest";

import { valuesIter } from "../../utils/entries";
import { campaignFormatVersion } from "../modelTypes";
import type { CampaignToMigrate } from "./CampaignToMigrate";
import { migrateCampaignInPlace } from "./migrateCampaignInPlace";
import type { RoomToMigrate } from "./RoomToMigrate";

/** a room with a single legacy wall: a near (towards) wall sized by `times`, no tiles */
const roomWithLegacyWall = (id: string): RoomToMigrate => ({
  id,
  planet: "blacktooth" as const,
  color: { hue: "cyan", shade: "basic" } as const,
  size: { x: 8, y: 8 },
  items: {
    wall_0: {
      type: "wall",
      position: { x: 0, y: 0, z: 0 },
      config: { direction: "towards", times: { x: 3 } },
    },
  },
});

const wallConfigOf = (room: RoomToMigrate) =>
  (
    room.items["wall_0"] as {
      config: { tiles?: unknown[]; times?: unknown };
    }
  ).config;

test("gives legacy walls tiles in every room of the campaign", () => {
  const campaign = {
    formatVersion: null,
    rooms: {
      room_0: roomWithLegacyWall("room_0"),
      room_1: roomWithLegacyWall("room_1"),
    },
  };

  migrateCampaignInPlace(campaign);

  for (const room of valuesIter(campaign.rooms)) {
    const config = wallConfigOf(room);
    expect(config.tiles).toHaveLength(3);
    expect(config.times).toBeUndefined();
  }
});

test("records the current format on the migrated campaign", () => {
  const campaign: CampaignToMigrate = {
    formatVersion: null,
    rooms: { room_0: roomWithLegacyWall("room_0") },
  };

  migrateCampaignInPlace(campaign);

  expect(campaign.formatVersion).toBe(campaignFormatVersion);
});

test("a campaign already in format 1 does not take the migration to format 1", () => {
  const campaign: CampaignToMigrate = {
    formatVersion: 1,
    rooms: { room_0: roomWithLegacyWall("room_0") },
  };

  migrateCampaignInPlace(campaign);

  expect(wallConfigOf(campaign.rooms["room_0"]!).times).toEqual({ x: 3 });
});
