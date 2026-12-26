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
import { itemConfigEnumerableValuesTable } from "../../itemConfigEnumerableValuesTable";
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
  locomotion: "patrol-randomly-xy4-and-reverse",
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
      msg: "Room missing ‘*color*’",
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
      msg: "Room *planet* expected ‘*blacktooth*’, ‘*bookworld*’, ‘*egyptus*’, ‘*jail*’, ‘*market*’, ‘*moonbase*’, ‘*penitentiary*’ or ‘*safari*’ but got ‘*notARealPlanet*’",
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

test("a computerBot missing its locomotion is fixable to an allowed locomotion", () => {
  const campaign = campaignWithItem({
    type: "computerBot",
    config: without(computerBotConfig, "locomotion"),
    position: { x: 6, y: 7, z: 2 },
  } as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map((issue) => issue.issueData)).toEqual([
    {
      roomId: "roomA",
      instancePath: "/items/m/config/locomotion",
      enumValue: expect.toBeOneOf([
        ...itemConfigEnumerableValuesTable.computerBot.locomotion,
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
        ...itemConfigEnumerableValuesTable.computerBot.direction,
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
        ...itemConfigEnumerableValuesTable.sceneryPlayer.which,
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
        ...itemConfigEnumerableValuesTable.sceneryPlayer.direction,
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
        ...itemConfigEnumerableValuesTable.slidingDeadly.startingPhase,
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
      msg: "Item ‘**m**’ *config* missing ‘*top*’",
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
      msg: "Item ‘**m**’ *config* missing ‘*markdown*’",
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

test("a switch's setting from before booleans says what was expected and what it got", () => {
  const campaign = campaignWithItem({
    type: "switch",
    config: { initialSetting: "left", controls: [] },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *config* missing ‘*initiallyOn*’",
    "Item ‘**m**’ *config* has unexpected ‘*initialSetting*’ - expected ‘*controls*’, ‘*disabled*’, ‘*initiallyOn*’ or ‘*type*’",
  ]);
});

// each `controls` entry is narrowed by its own `expectType`
test("an unexpected property of a controls entry lists the properties its target type allows", () => {
  const campaign = campaignWithItem({
    type: "switch",
    config: {
      initiallyOn: true,
      controls: [{ expectType: "lift", itemIds: ["l"], leftState: { top: 3 } }],
    },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *config\\.controls\\[0\\]* has unexpected ‘*leftState*’ - expected ‘*disabled*’, ‘*expectType*’, ‘*falseState*’, ‘*itemIds*’ or ‘*trueState*’",
  ]);
});

test("a controls entry of no known target type is described by its expectType alone", () => {
  const campaign = campaignWithItem({
    type: "switch",
    config: {
      initiallyOn: true,
      controls: [{ expectType: "lifft", itemIds: ["l"] }],
    },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *config\\.controls\\[0\\]\\.expectType* expected ‘*barrier*’, ‘*block*’, ‘*bubbleRobot*’, ‘*button*’, ‘*charles*’, ‘*computerBot*’, ‘*conveyor*’, ‘*cyberman*’ or 20 more but got ‘*lifft*’",
  ]);
});

test("an item of no known type is described by its type alone", () => {
  const campaign = campaignWithItem({
    type: "blok",
    config: {},
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *type* expected ‘*ball*’, ‘*barrier*’, ‘*block*’, ‘*bubbleRobot*’, ‘*bubbles*’, ‘*button*’, ‘*charles*’, ‘*computerBot*’ or 40 more but got ‘*blok*’",
  ]);
});

test("a value of the wrong type says which type it is", () => {
  const campaign = campaignWithItem({
    type: "lift",
    config: { top: "5", bottom: 5, direction: "up" },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *config\\.top* expected a *number* but got a *string* ‘*5*’",
  ]);
});

test("a property in a config that takes none is unexpected", () => {
  const campaign = campaignWithItem({
    type: "ball",
    config: { bounces: true },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaign);

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *config* has unexpected ‘*bounces*’",
  ]);
});

// sub-rooms' two forms carry no discriminator, so neither is assumed
test("a room's sub-rooms are not reported when only one of its items is wrong", () => {
  const roomA = newRoom();
  (roomA as UnknownRecord).meta = {
    subRooms: {
      "0": {
        gridPosition: { x: 0, y: 0 },
        physicalPosition: { from: { x: 0, y: 0 }, to: { x: 4, y: 8 } },
      },
      "1": {
        gridPosition: { x: 1, y: 0 },
        physicalPosition: { from: { x: 4, y: 0 }, to: { x: 8, y: 8 } },
      },
    },
  };
  addItem(roomA, "m", {
    type: "lift",
    config: { bottom: 5, direction: "up" },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  const issues = runCheck(schemaComplianceVerifier, campaignOf({ roomA }));

  expect(issues.map(({ msg }) => msg)).toEqual([
    "Item ‘**m**’ *config* missing ‘*top*’",
  ]);
});

test.for<{ about: string; control: UnknownRecord }>([
  {
    about: "a block made stable for on",
    control: { expectType: "block", disappearing: false },
  },
  {
    about: "a block made disappearing for on",
    control: { expectType: "block", disappearing: true },
  },
  {
    about: "a barrier made disappearing for on",
    control: { expectType: "barrier", disappearing: true },
  },
  {
    about: "a switch ganged and enabled at once",
    control: { expectType: "switch", gang: true, disabled: false },
  },
  {
    about: "a monster's states disabling and enabling it",
    control: {
      expectType: "dalek",
      trueState: { disabled: false },
      falseState: { disabled: true },
    },
  },
  {
    about: "an emitter's count reset",
    control: { expectType: "emitter", trueState: { quantityEmitted: 0 } },
  },
  {
    about: "a conveyor's states setting its direction",
    control: { expectType: "conveyor", trueState: { direction: "left" } },
  },
  {
    about: "a lift's states sending it up and down",
    control: {
      expectType: "lift",
      trueState: { direction: "down" },
      falseState: { direction: "up" },
    },
  },
  {
    about: "a monster's states turning it",
    control: { expectType: "computerBot", trueState: { direction: "left" } },
  },
])("a switch's controls entry for $about passes", ({ control }) => {
  const campaign = campaignWithItem({
    type: "switch",
    config: { initiallyOn: true, controls: [control] },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  expect(runCheck(schemaComplianceVerifier, campaign)).toEqual([]);
});

test.for<{ about: string; control: UnknownRecord }>([
  // v27 campaigns gave how an item disappears, or null for not disappearing:
  {
    about: "a block given how it disappears",
    control: { expectType: "block", disappearing: { on: "stand" } },
  },
  {
    about: "a block's states giving how it disappears",
    control: {
      expectType: "block",
      trueState: { disappearing: { on: "stand" } },
    },
  },
  // v27 campaigns stopped blocks disappearing with makesStable:
  {
    about: "a block's makesStable",
    control: { expectType: "block", makesStable: true },
  },
  // null is how v27 campaigns said not disappearing:
  {
    about: "a barrier made stable by null",
    control: { expectType: "barrier", disappearing: null },
  },
  {
    about: "a conveyor's states running it up",
    control: { expectType: "conveyor", trueState: { direction: "up" } },
  },
  {
    about: "a lift's states sending it left",
    control: { expectType: "lift", trueState: { direction: "left" } },
  },
  {
    about: "a monster's states turning it by vector",
    control: {
      expectType: "computerBot",
      trueState: { direction: { x: 1, y: 0, z: 0 } },
    },
  },
  {
    about: "a monster's states saying it was ever enabled",
    control: { expectType: "dalek", trueState: { everEnabled: true } },
  },
  {
    about: "a monster's states scheduling its removal",
    control: { expectType: "dalek", trueState: { expires: -1 } },
  },
  {
    about: "a mirror rotating a way mirrors can't",
    control: { expectType: "mirror", rotates: "left" },
  },
])("a switch's controls entry for $about fails", ({ control }) => {
  const campaign = campaignWithItem({
    type: "switch",
    config: { initiallyOn: true, controls: [control] },
    position: { x: 1, y: 1, z: 0 },
  } as unknown as JsonItemUnion<string, string>);

  expect(runCheck(schemaComplianceVerifier, campaign)).not.toEqual([]);
});
