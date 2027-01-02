import { produce } from "immer";
import type { UnknownRecord } from "type-fest";
import { expect, test } from "vitest";

import {
  planets,
  type SceneryName,
  sceneryNames,
  type Wall,
  wallTiles,
} from "../../../../sprites/planets";
import type { RoomJson } from "../../../RoomJson";
import { roomJsonItemsIterable } from "../../../RoomJsonItemIterators";
import { itemConfigEnumerableValues } from "../../itemConfigEnumerableValues";
import type { JsonItemUnion } from "../../JsonItem";
import { addItem, campaignOf, newRoom, runCheck } from "../testUtils";
import { SchemaComplianceVerifier } from "./SchemaComplianceVerifier";

const schemaComplianceVerifier = new SchemaComplianceVerifier();

const campaignWithItem = (item: JsonItemUnion<string, string>) => {
  const roomA = newRoom();
  addItem(roomA, "m", item);
  return campaignOf({ roomA });
};

/** a config object with one key removed, for building one-property-missing items */
const without = (config: UnknownRecord, key: string): UnknownRecord => {
  const copy = { ...config };
  delete copy[key];
  return copy;
};

const computerBotConfig = {
  disabled: true,
  movement: "patrol-randomly-xy4-and-reverse",
  direction: "away",
};

const sceneryPlayerConfig = {
  which: "head",
  direction: "away",
};

test("flags a room that doesn't match the schema", () => {
  const roomA = newRoom();
  // a real room always has a planet; removing it breaks schema compliance
  delete (roomA as Partial<RoomJson<string, string>>).planet;

  const [issue] = runCheck(schemaComplianceVerifier, campaignOf({ roomA }));

  expect({ severity: issue.severity, roomId: issue.roomId }).toEqual({
    severity: "error",
    roomId: "roomA",
  });
});

test("accepts a well-formed room", () => {
  const roomA = newRoom();

  expect(runCheck(schemaComplianceVerifier, campaignOf({ roomA }))).toEqual([]);
});

test("marks an enum mismatch as fixable", () => {
  const roomA = newRoom();
  // planet is an enum, so an unknown value is recoverable to an allowed one
  (roomA as { planet: string }).planet = "notARealPlanet";

  const [issue] = runCheck(schemaComplianceVerifier, campaignOf({ roomA }));

  expect(issue.fixable).toBe(true);
});

test("the enum fix produces a schema-compliant room", () => {
  const roomA = newRoom();
  (roomA as { planet: string }).planet = "notARealPlanet";
  const campaign = campaignOf({ roomA });
  const [issue] = runCheck(schemaComplianceVerifier, campaign);

  const fixed = issue.verifier.fix(campaign, issue.issueData);

  expect(runCheck(schemaComplianceVerifier, fixed)).toEqual([]);
});

test("describes a root-level violation without a path", () => {
  const roomA = newRoom();
  // a missing top-level colour is a pure root `required` error - unlike planet,
  // it doesn't cascade into the value-constraint errors that would be reported
  // first
  delete (roomA as Partial<RoomJson<string, string>>).color;

  const issues = runCheck(schemaComplianceVerifier, campaignOf({ roomA }));

  expect(issues).toEqual([
    {
      severity: "error",
      roomId: "roomA",
      itemIds: [],
      msg: "JSON schema violated (*required*)",
      fixable: false,
      fixText: "Needs hand-editing",
      issueData: { roomId: "roomA", instancePath: "", enumValue: undefined },
      verifier: schemaComplianceVerifier,
    },
  ]);
});

test("describes a fixable enum mismatch with its path and replacement", () => {
  const roomA = newRoom();
  (roomA as { planet: string }).planet = "notARealPlanet";

  const issues = runCheck(schemaComplianceVerifier, campaignOf({ roomA }));

  expect(issues).toEqual([
    {
      severity: "error",
      roomId: "roomA",
      itemIds: [],
      msg: "Disallowed value: *planet* = ‘*notARealPlanet*’",
      fixable: true,
      fixText: expect.toBeOneOf(
        sceneryNames.map((sceneryName) => `Set to ‘${sceneryName}’`),
      ),
      issueData: {
        roomId: "roomA",
        instancePath: "/planet",
        enumValue: expect.toBeOneOf(sceneryNames),
      },
      verifier: schemaComplianceVerifier,
    },
  ]);
});

test("a computerBot missing its movement is fixable to an allowed movement", () => {
  const campaign = campaignWithItem({
    type: "computerBot",
    config: without(computerBotConfig, "movement"),
    position: { x: 6, y: 7, z: 2 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/movement",
      enumValue: expect.toBeOneOf([
        ...itemConfigEnumerableValues.computerBot.movement,
      ]),
    },
  ]);
});

test("a computerBot missing its direction is fixable to an allowed direction", () => {
  const campaign = campaignWithItem({
    type: "computerBot",
    config: without(computerBotConfig, "direction"),
    position: { x: 6, y: 7, z: 2 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/direction",
      enumValue: expect.toBeOneOf([
        ...itemConfigEnumerableValues.computerBot.direction,
      ]),
    },
  ]);
});

test("a sceneryPlayer missing its which is fixable to an allowed character", () => {
  const campaign = campaignWithItem({
    type: "sceneryPlayer",
    config: without(sceneryPlayerConfig, "which"),
    position: { x: 6, y: 7, z: 2 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/which",
      enumValue: expect.toBeOneOf([
        ...itemConfigEnumerableValues.sceneryPlayer.which,
      ]),
    },
  ]);
});

test("a sceneryPlayer missing its direction is fixable to an allowed direction", () => {
  const campaign = campaignWithItem({
    type: "sceneryPlayer",
    config: without(sceneryPlayerConfig, "direction"),
    position: { x: 6, y: 7, z: 2 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/direction",
      enumValue: expect.toBeOneOf([
        ...itemConfigEnumerableValues.sceneryPlayer.direction,
      ]),
    },
  ]);
});

// a crown pickup is selected by its `gives` const, then its planet enum filled
test("a crown pickup missing its planet is fixable to an allowed planet", () => {
  const campaign = campaignWithItem({
    type: "pickup",
    config: without({ gives: "crown", planet: "blacktooth" }, "planet"),
    position: { x: 1, y: 1, z: 0 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/planet",
      enumValue: expect.toBeOneOf([...planets]),
    },
  ]);
});

const campaignWithWalls = campaignOf({ roomA: newRoom() });

test.for<{
  scenery: SceneryName;
  tile: Wall<SceneryName>;
  expected: "fail" | "pass";
}>([
  { scenery: "blacktooth", tile: "plain", expected: "pass" },
  { scenery: "blacktooth", tile: "hieroglyphics", expected: "fail" },
  { scenery: "moonbase", tile: "window2", expected: "pass" },
  { scenery: "moonbase", tile: "plain", expected: "fail" },
  // shield is a blacktooth and a safari tile
  { scenery: "safari", tile: "shield", expected: "pass" },
  { scenery: "egyptus", tile: "shield", expected: "fail" },
  { scenery: "jail", tile: "bars", expected: "pass" },
  { scenery: "penitentiary", tile: "bars", expected: "fail" },
])(
  "a $scenery room with $tile walls: $expected, a failure suggesting a $scenery tile",
  ({ scenery, tile, expected }) => {
    const campaign = produce(campaignWithWalls, (draft) => {
      const { roomA } = draft.rooms;
      roomA.planet = scenery;
      for (const item of roomJsonItemsIterable(roomA)) {
        if (item.type === "wall") {
          item.config.tiles.fill(tile);
        }
      }
    });

    const issues = runCheck(schemaComplianceVerifier, campaign);

    if (expected === "pass") {
      expect(issues).toHaveLength(0);
    } else {
      const [suggestedTile] = issues
        .values()
        .map((issue) => issue.issueData.enumValue)
        .filter((enumValue) => enumValue !== undefined);
      expect(wallTiles[scenery]).toContain(suggestedTile);
    }
  },
);

// a numeric enum fills with an allowed number, not a string
test("a slidingDeadly missing its startingPhase is fixable to an allowed value", () => {
  const campaign = campaignWithItem({
    type: "slidingDeadly",
    config: without({ style: "spikyBall", startingPhase: 1 }, "startingPhase"),
    position: { x: 1, y: 1, z: 0 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/startingPhase",
      enumValue: expect.toBeOneOf([
        ...itemConfigEnumerableValues.slidingDeadly.startingPhase,
      ]),
    },
  ]);
});

// a missing required property that isn't an enum has no safe fill, so it isn't fixable
test("a missing non-enum required property can't be auto-fixed", () => {
  const campaign = campaignWithItem({
    type: "lift",
    config: without({ top: 5, bottom: 5, direction: "up" }, "top"),
    position: { x: 1, y: 1, z: 0 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues).toEqual([
    {
      severity: "error",
      roomId: "roomA",
      itemIds: ["m"],
      msg: "JSON schema violated at: *items\\.m\\.config* (*required*)",
      fixable: false,
      fixText: "Needs hand-editing",
      issueData: {
        roomId: "roomA",
        instancePath: "/items/m/config",
        enumValue: undefined,
      },
      verifier: schemaComplianceVerifier,
    },
  ]);
});

// a scroll pickup is narrowed by both its `gives` and `source` consts
test("a scroll pickup is narrowed by two discriminators and reports only the real failure", () => {
  const campaign = campaignWithItem({
    type: "pickup",
    config: without(
      { gives: "scroll", source: "inline", markdown: "hi" },
      "markdown",
    ),
    position: { x: 1, y: 1, z: 0 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues).toEqual([
    {
      severity: "error",
      roomId: "roomA",
      itemIds: ["m"],
      msg: "JSON schema violated at: *items\\.m\\.config* (*required*)",
      fixable: false,
      fixText: "Needs hand-editing",
      issueData: {
        roomId: "roomA",
        instancePath: "/items/m/config",
        enumValue: undefined,
      },
      verifier: schemaComplianceVerifier,
    },
  ]);
});
