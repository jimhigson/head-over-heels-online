import { canonicalize } from "json-canonicalize";
import { expect, test } from "vitest";

import { migrateCampaignInPlace } from "../model/migrations/migrateCampaignInPlace";
import type { Campaign, CampaignRooms } from "../model/modelTypes";
import { campaign as originalCampaign } from "../originalCampaign/campaign";
import generatedBlob from "../originalCampaign/campaign.columnar.json";
import { compressObject } from "../utils/compressObject";
import { entries } from "../utils/entries";
import adversarial from "./__fixtures__/adversarial.json";
import sequel25 from "./__fixtures__/sequel_25.json";
import {
  columnarDecode,
  type ColumnarEncoded,
  isColumnarEncoded,
} from "./decoder";
import { columnarEncode, referencedItemIds } from "./encoder";

const migratedRooms = (campaign: Campaign<string>): CampaignRooms<string> => {
  const migrated = structuredClone(campaign);
  migrateCampaignInPlace(migrated);
  return migrated.rooms;
};

// rooms of a real DB campaign (captured via `./scripts/fetchCampaign.ts sequel_25`),
// migrated to the current format as the editor migrates every campaign it loads from the db,
// and a hand-built campaign packing the codec's sharp edges into a few rooms:
// a null config value, an empty config, a fractional position, a value that
// equals the default absent-marker, and config keys present on some siblings
// but not others.
const fixtures: Record<string, CampaignRooms<string>> = {
  original: originalCampaign.rooms,
  // from before campaign formats were recorded:
  sequel_25: migratedRooms({
    ...sequel25,
    formatVersion: null,
    locator: { type: "db", ...sequel25.locator },
  } as Campaign<string>),
  adversarial: adversarial.rooms as CampaignRooms<string>,
};

/**
 * each room reduced to its room-level fields plus its items as a
 * content-sorted array - ie everything except the item-id keys, which dropping
 * unreferenced ids is allowed to change. Lets a test assert the same content
 * survived without pinning the (synthesised) keys.
 */
const itemContents = (rooms: CampaignRooms<string>) =>
  Object.fromEntries(
    entries(rooms).map(([roomId, { items, ...room }]) => [
      roomId,
      {
        ...room,
        items: Object.values(items)
          .map((item) => ({ item, key: canonicalize(item) }))
          .sort((a, b) =>
            a.key < b.key ? -1
            : a.key > b.key ? 1
            : 0,
          )
          .map(({ item }) => item),
      },
    ]),
  );

test.for(Object.entries(fixtures))("round-trips %s exactly", ([, rooms]) => {
  expect(columnarDecode(columnarEncode(rooms))).toEqual(rooms);
});

test("encoded rooms compress to quite small", async () => {
  const compressed = await compressObject(columnarEncode(fixtures.original));
  const roomsJson = JSON.stringify(fixtures.original);

  expect(compressed.length).toBeLessThan(55_000);
  // more than 85% compression, even after base64 encoding into a string
  expect(compressed.length / roomsJson.length).toBeLessThan(0.15);
});

test("the encoder is deterministic (identical bytes on re-encode)", () => {
  expect(JSON.stringify(columnarEncode(fixtures.sequel_25))).toEqual(
    JSON.stringify(columnarEncode(fixtures.sequel_25)),
  );
});

test("the adversarial rooms force an absent-marker other than the default", () => {
  // "c" has gives: "!@", so the encoder must pick a different marker
  expect(columnarEncode(fixtures.adversarial)._absent).not.toEqual("!@");
});

test("dropping unreferenced ids keeps the same item content", () => {
  const encoded = columnarEncode(originalCampaign.rooms, {
    dropUnreferencedIds: true,
  });
  expect(itemContents(columnarDecode(encoded))).toEqual(
    itemContents(originalCampaign.rooms),
  );
});

test("dropping unreferenced ids keeps every referenced id resolvable", () => {
  const decoded = columnarDecode(
    columnarEncode(originalCampaign.rooms, { dropUnreferencedIds: true }),
  );
  for (const [roomId, ids] of referencedItemIds(fixtures.original)) {
    for (const id of ids) {
      expect(decoded[roomId].items[id]).toEqual(
        fixtures.original[roomId].items[id],
      );
    }
  }
});

/**
 * cross-room links a door/teleporter makes by pairing `toRoom` with a target
 * id (`toItemId`) - collected here independently of the encoder's
 * own reference detection, so this is a real check that dropping ids never
 * breaks a link (the original campaign has several of these).
 */
const crossRoomTargets = (rooms: CampaignRooms<string>) =>
  entries(rooms).flatMap(([, room]) =>
    Object.values(room.items).flatMap((item) => {
      const config = item.config as {
        toRoom?: string;
        toItemId?: string;
      };
      const { toRoom, toItemId } = config;
      return toRoom === undefined || toItemId === undefined ?
          []
        : [{ toRoom, id: toItemId }];
    }),
  );

test("dropping unreferenced ids keeps cross-room targets resolvable", () => {
  const targets = crossRoomTargets(originalCampaign.rooms);
  // guard the guard: the original campaign really does have cross-room links
  expect(targets.length).toBeGreaterThan(0);
  const decoded = columnarDecode(
    columnarEncode(originalCampaign.rooms, { dropUnreferencedIds: true }),
  );
  for (const { toRoom, id } of targets) {
    expect(decoded[toRoom].items[id]).toBeDefined();
  }
});

test("the generated original-campaign blob decodes to the same item content", () => {
  expect(isColumnarEncoded(generatedBlob)).toBe(true);
  const decoded = columnarDecode(generatedBlob as ColumnarEncoded);
  expect(itemContents(decoded)).toEqual(itemContents(originalCampaign.rooms));
  // the shipped blob itself must keep every cross-room link intact
  for (const { toRoom, id } of crossRoomTargets(originalCampaign.rooms)) {
    expect(decoded[toRoom].items[id]).toBeDefined();
  }
});
