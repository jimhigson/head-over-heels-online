import { describe, expect, it } from "vitest";

import { wallTiles } from "../../../src/sprites/planets";
import { valuesIter } from "../../../src/utils/entries";
import { flattenFixture } from "./testHelper.js";
import { timeout } from "./timeout.js";

describe("roomJsonSpecialCase", () => {
  it(
    "should handle RoomJson items property special case",
    { timeout },
    async () => {
      const result = await flattenFixture(
        "roomJsonSpecialCase",
        "TestRoomJson",
      );

      // The result should contain the RoomJson structure
      expect(result).toContain("id: string");
      expect(result).toContain("size:");
      expect(result).toContain("color: string");

      // The items property should NOT be Record<string, any>
      expect(result).not.toContain("items: Record<string, any>");

      // Instead, it should have the expanded union of all item types
      // Note: The Record might be split across multiple lines
      expect(result).toMatch(/items:\s*Record\s*<\s*string,/s);
      expect(result).toContain('type: "door"');
      expect(result).toContain('type: "wall"');
      expect(result).toContain('type: "conveyor"');
      expect(result).toContain('type: "block"');
      expect(result).toContain("toRoom: string");
      // a wall's tiles are a non-empty tuple of any scenery's tile
      const wallTilesType =
        /type: "wall";(?:(?!type: ).)*?tiles: \[\s*\((?<firstTileUnion>[^)]*)\),\s*\.\.\.\((?<otherTilesUnion>[^)]*)\)\[\],?\s*\]/s;
      expect(result).toMatch(wallTilesType);
      const { firstTileUnion, otherTilesUnion } =
        wallTilesType.exec(result)!.groups!;
      expect(otherTilesUnion).toEqual(firstTileUnion);
      const flattenedTileNames = new Set(
        firstTileUnion.matchAll(/"([^"]+)"/g).map(([, tileName]) => tileName),
      );
      const allSceneriesTileNames = new Set(
        valuesIter(wallTiles).flatMap((tiles) => tiles),
      );
      expect(flattenedTileNames).toEqual(allSceneriesTileNames);
      // Remove speed check - it's not in the test fixture
      // expect(result).toContain("speed?: number");
      expect(result).toContain("style:");
    },
  );
});
