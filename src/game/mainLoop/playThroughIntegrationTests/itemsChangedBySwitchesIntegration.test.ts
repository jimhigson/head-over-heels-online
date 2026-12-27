import type { AllUnionFields } from "type-fest";
import { beforeEach, expect, test } from "vitest";

import { setUpBasicGame, type TestRoomId } from "../../../_testUtils/basicRoom";
import { resetStore } from "../../../_testUtils/initStoreForTests";
import type { GameStateWithMockInput } from "../../../_testUtils/MockInputStateTracker";
import { playGameThrough } from "../../../_testUtils/playGameThrough";
import { isSwitchedOn, not } from "../../../_testUtils/playThroughUntilHelpers";
import {
  itemBehaviourKey,
  type ItemInPlayConfig,
} from "../../../model/itemInPlay/ItemInPlay";
import type { UnionOfAllItemInPlayTypes } from "../../../model/itemInPlay/ItemInPlayNarrowedUnions";
import type { ItemState } from "../../../model/itemInPlay/ItemState";
import {
  itemConfigEnumerableValuesTable,
  type LocomotiveItemType,
} from "../../../model/json/itemConfigEnumerableValuesTable";
import type {
  JsonItemConfig,
  JsonItemUnion,
} from "../../../model/json/JsonItem";
import type {
  SwitchChangeableItemType,
  SwitchItemModificationUnion,
} from "../../../model/json/SwitchItemModificationUnion";
import {
  switchModifiesTable,
  type UnknownShorthands,
} from "../../../model/json/switchModifiesTable";
import type { JsonLocomotion } from "../../../model/json/utilityJsonConfigTypes";
import { roomItemsIterable } from "../../../model/roomItemsInPlayIterators";
import { badJsonClone } from "../../../utils/badJsonClone";
import { entries, keys } from "../../../utils/entries";
import { unitVectors } from "../../../utils/vectors/unitVectors";
import { directionsXy4 } from "../../../utils/vectors/vectors";
import { selectCurrentRoomState } from "../../gameState/gameStateSelectors/selectCurrentRoomState";
import { getBehaviourForItemTypeAndConfig } from "../../itemBehaviours/attachBehaviourToItem";

beforeEach(() => {
  resetStore();
});

type TargetConfig = JsonItemConfig<
  SwitchChangeableItemType,
  TestRoomId,
  string
>;

type TargetState = Partial<
  AllUnionFields<ItemState<SwitchChangeableItemType, TestRoomId, string>>
>;

/**
 * one change a switch can make to one type of item
 */
type SwitchedItemCase = {
  type: SwitchChangeableItemType;
  /**
   * what the switch's `controls` entry gives for its target
   */
  gives: Partial<
    Omit<
      AllUnionFields<SwitchItemModificationUnion<TestRoomId, string>>,
      "expectType" | "itemIds"
    >
  >;
  switchTurns: "off" | "on";
  /**
   * the target's state before it is switched, where not as its config gives
   */
  before: TargetState;
  after: TargetState;
  /**
   * the target's config, where not the one for its type in `targetConfigs`
   */
  config?: TargetConfig;
};

const targetConfigs: {
  [T in SwitchChangeableItemType]: JsonItemConfig<T, TestRoomId, string>;
} = {
  barrier: { axis: "x" },
  block: { style: "organic" },
  bubbleRobot: { locomotion: "patrol-randomly-xy8" },
  button: { type: "in-room", controls: [] },
  charles: {},
  computerBot: {
    direction: "left",
    locomotion: "patrol-randomly-xy4-and-reverse",
  },
  conveyor: { direction: "left" },
  cyberman: { direction: "left", locomotion: "towards-on-shortest-axis-xy4" },
  dalek: { locomotion: "patrol-randomly-diagonal" },
  deadlyBlock: { style: "volcano" },
  elephant: { locomotion: "patrol-randomly-xy4" },
  elephantHead: { direction: "left", locomotion: "turn-to-player" },
  emitter: {
    emits: { type: "ball", config: {} },
    period: 1_000,
    maximum: 1,
  },
  emperor: { locomotion: "towards-analogue" },
  emperorsGuardian: { locomotion: "towards-analogue-unless-planet-crowns" },
  helicopterBug: { locomotion: "patrol-randomly-xy8" },
  homingBot: { locomotion: "towards-tripped-on-axis-xy4" },
  joystick: {},
  lamp: { direction: "left" },
  lift: { direction: "up", bottom: 0, top: 3 },
  mirror: { orientation: "awayLeft" },
  monkey: { direction: "left", locomotion: "patrol-randomly-xy4" },
  movingPlatform: { direction: "left", locomotion: "back-forth" },
  skiHead: {
    direction: "left",
    locomotion: "back-forth",
    style: "greenAndPink",
  },
  switch: { type: "in-room", initiallyOn: false, controls: [] },
  teleporter: {},
  timer: { initiallyOn: false, period: 1_000, controls: [] },
  turtle: { direction: "left", locomotion: "back-forth" },
};

const itemTypesWithDisabled = [
  "bubbleRobot",
  "button",
  "charles",
  "computerBot",
  "conveyor",
  "cyberman",
  "dalek",
  "deadlyBlock",
  "elephant",
  "elephantHead",
  "emitter",
  "emperor",
  "emperorsGuardian",
  "helicopterBug",
  "homingBot",
  "joystick",
  "lamp",
  "lift",
  "monkey",
  "movingPlatform",
  "skiHead",
  "switch",
  "teleporter",
  "timer",
  "turtle",
] as const;

const disabledCases = itemTypesWithDisabled.flatMap(
  (type): SwitchedItemCase[] => [
    {
      type,
      gives: { disabled: true },
      switchTurns: "on",
      before: { disabled: false },
      after: { disabled: true },
    },
    {
      type,
      gives: { disabled: true },
      switchTurns: "off",
      before: { disabled: true },
      after: { disabled: false },
    },
    {
      type,
      gives: { disabled: false },
      switchTurns: "on",
      before: { disabled: true },
      after: { disabled: false },
    },
    {
      type,
      gives: { disabled: false },
      switchTurns: "off",
      before: { disabled: false },
      after: { disabled: true },
    },
    {
      type,
      gives: { trueState: { disabled: true }, falseState: { disabled: false } },
      switchTurns: "on",
      before: { disabled: false },
      after: { disabled: true },
    },
    {
      type,
      gives: { trueState: { disabled: true }, falseState: { disabled: false } },
      switchTurns: "off",
      before: { disabled: true },
      after: { disabled: false },
    },
  ],
);

const locomotiveItemTypes = keys(targetConfigs).filter(
  (type): type is LocomotiveItemType =>
    "locomotion" in itemConfigEnumerableValuesTable[type],
);

const everEnabledCases = locomotiveItemTypes.map((type): SwitchedItemCase => ({
  type,
  gives: { disabled: false },
  switchTurns: "on",
  before: { disabled: true, everEnabled: false },
  after: { disabled: false, everEnabled: true },
}));

const oppositeDirections = {
  away: "towards",
  towards: "away",
  left: "right",
  right: "left",
} as const;

// all are disabled, so that they don't turn by themselves:
const directionCases = (
  [
    "computerBot",
    "cyberman",
    "elephantHead",
    "monkey",
    "movingPlatform",
    "skiHead",
    "turtle",
  ] as const
).flatMap((type): SwitchedItemCase[] => [
  ...directionsXy4.flatMap((direction): SwitchedItemCase[] => {
    const oppositeDirection = oppositeDirections[direction];
    return [
      {
        type,
        gives: { direction },
        switchTurns: "on",
        before: { disabled: true, direction: unitVectors[oppositeDirection] },
        after: { direction: unitVectors[direction] },
      },
      {
        type,
        gives: { direction },
        switchTurns: "off",
        before: { disabled: true, direction: unitVectors[direction] },
        after: { direction: unitVectors[oppositeDirection] },
      },
      {
        type,
        gives: { opposite: true },
        switchTurns: "on",
        before: { disabled: true, direction: unitVectors[direction] },
        after: { direction: unitVectors[oppositeDirection] },
      },
      {
        type,
        gives: { opposite: true },
        switchTurns: "off",
        before: { disabled: true, direction: unitVectors[direction] },
        after: { direction: unitVectors[oppositeDirection] },
      },
      {
        type,
        gives: { trueState: { direction } },
        switchTurns: "on",
        before: { disabled: true, direction: unitVectors[oppositeDirection] },
        after: { direction: unitVectors[direction] },
      },
      {
        type,
        gives: { falseState: { direction } },
        switchTurns: "off",
        before: { disabled: true, direction: unitVectors[oppositeDirection] },
        after: { direction: unitVectors[direction] },
      },
    ];
  }),
]);

const locomotionCases = locomotiveItemTypes.flatMap((type) => {
  // json gives a number where the table has a placeholder for one:
  const locomotions = itemConfigEnumerableValuesTable[type].locomotion.map(
    (locomotion) =>
      typeof locomotion === "string" ? locomotion : (
        { ...locomotion, walkTowardsRadius: 2 }
      ),
  ) as JsonLocomotion[];

  return locomotions.flatMap((locomotion, i): SwitchedItemCase[] => {
    const config = {
      ...targetConfigs[type],
      // the types with only one locomotion are given the one they have:
      locomotion: locomotions[(i + 1) % locomotions.length],
    } as TargetConfig;
    return [
      {
        type,
        config,
        gives: { trueState: { locomotion } },
        switchTurns: "on",
        before: {},
        after: { locomotion },
      },
      {
        type,
        config,
        gives: { falseState: { locomotion } },
        switchTurns: "off",
        before: {},
        after: { locomotion },
      },
    ];
  });
});

const senseCases: SwitchedItemCase[] = [
  {
    type: "turtle",
    gives: { sense: "clockwise" },
    switchTurns: "on",
    before: {},
    after: { locomotion: "clockwise" },
  },
  {
    type: "turtle",
    gives: { sense: "clockwise" },
    switchTurns: "off",
    before: {},
    after: { locomotion: "anticlockwise" },
  },
  {
    type: "turtle",
    gives: { sense: "anticlockwise" },
    switchTurns: "on",
    before: {},
    after: { locomotion: "anticlockwise" },
  },
  {
    type: "turtle",
    gives: { sense: "anticlockwise" },
    switchTurns: "off",
    before: {},
    after: { locomotion: "clockwise" },
  },
];

const disappearingCases = (["barrier", "block", "conveyor"] as const).flatMap(
  (type): SwitchedItemCase[] => [
    {
      type,
      gives: { disappearing: true },
      switchTurns: "on",
      before: { disappearing: false },
      after: { disappearing: true },
    },
    {
      type,
      gives: { disappearing: true },
      switchTurns: "off",
      before: { disappearing: true },
      after: { disappearing: false },
    },
    {
      type,
      gives: { disappearing: false },
      switchTurns: "on",
      before: { disappearing: true },
      after: { disappearing: false },
    },
    {
      type,
      gives: { disappearing: false },
      switchTurns: "off",
      before: { disappearing: false },
      after: { disappearing: true },
    },
    {
      type,
      gives: {
        trueState: { disappearing: true },
        falseState: { disappearing: false },
      },
      switchTurns: "on",
      before: { disappearing: false },
      after: { disappearing: true },
    },
    {
      type,
      gives: {
        trueState: { disappearing: true },
        falseState: { disappearing: false },
      },
      switchTurns: "off",
      before: { disappearing: true },
      after: { disappearing: false },
    },
  ],
);

// the conveyor's config runs it left:
const conveyorCases: SwitchedItemCase[] = [
  {
    type: "conveyor",
    gives: { reverses: true },
    switchTurns: "on",
    before: { direction: unitVectors.left },
    after: { direction: unitVectors.right },
  },
  {
    type: "conveyor",
    gives: { reverses: true },
    switchTurns: "off",
    before: { direction: unitVectors.right },
    after: { direction: unitVectors.left },
  },
  {
    type: "conveyor",
    gives: { reverses: false },
    switchTurns: "on",
    before: { direction: unitVectors.right },
    after: { direction: unitVectors.left },
  },
  {
    type: "conveyor",
    gives: { reverses: false },
    switchTurns: "off",
    before: { direction: unitVectors.left },
    after: { direction: unitVectors.right },
  },
  ...directionsXy4.flatMap((direction): SwitchedItemCase[] => [
    {
      type: "conveyor",
      gives: { trueState: { direction } },
      switchTurns: "on",
      before: { direction: unitVectors[oppositeDirections[direction]] },
      after: { direction: unitVectors[direction] },
    },
    {
      type: "conveyor",
      gives: { falseState: { direction } },
      switchTurns: "off",
      before: { direction: unitVectors[oppositeDirections[direction]] },
      after: { direction: unitVectors[direction] },
    },
  ]),
];

const switchCases: SwitchedItemCase[] = [
  {
    type: "switch",
    gives: { gang: true },
    switchTurns: "on",
    before: { isOn: false },
    after: { isOn: true },
  },
  {
    type: "switch",
    gives: { gang: true },
    switchTurns: "off",
    before: { isOn: true },
    after: { isOn: false },
  },
  {
    type: "switch",
    gives: { gang: false },
    switchTurns: "on",
    before: { isOn: true },
    after: { isOn: false },
  },
  {
    type: "switch",
    gives: { gang: false },
    switchTurns: "off",
    before: { isOn: false },
    after: { isOn: true },
  },
  {
    type: "switch",
    gives: { flip: true },
    switchTurns: "on",
    before: { isOn: false },
    after: { isOn: true },
  },
  {
    type: "switch",
    gives: { flip: true },
    switchTurns: "on",
    before: { isOn: true },
    after: { isOn: false },
  },
  {
    type: "switch",
    gives: { flip: true },
    switchTurns: "off",
    before: { isOn: true },
    after: { isOn: false },
  },
  {
    type: "switch",
    gives: { trueState: { isOn: true }, falseState: { isOn: false } },
    switchTurns: "on",
    before: { isOn: false },
    after: { isOn: true },
  },
  {
    type: "switch",
    gives: { trueState: { isOn: true }, falseState: { isOn: false } },
    switchTurns: "off",
    before: { isOn: true },
    after: { isOn: false },
  },
];

// each mirror last turned the way it is now turned again:
const mirrorCases = (["clockwise", "anticlockwise"] as const).flatMap(
  (rotation): SwitchedItemCase[] => [
    {
      type: "mirror",
      gives: { rotates: rotation },
      switchTurns: "on",
      before: { orientation: "awayLeft", rotates: rotation },
      after: { orientation: "awayRight", rotates: rotation },
    },
    {
      type: "mirror",
      gives: { rotates: rotation },
      switchTurns: "off",
      before: { orientation: "awayRight", rotates: rotation },
      after: { orientation: "awayLeft", rotates: rotation },
    },
    {
      type: "mirror",
      gives: { trueState: { rotates: rotation } },
      switchTurns: "on",
      before: { orientation: "awayLeft", rotates: rotation },
      after: { orientation: "awayRight", rotates: rotation },
    },
    {
      type: "mirror",
      gives: { falseState: { rotates: rotation } },
      switchTurns: "off",
      before: { orientation: "awayRight", rotates: rotation },
      after: { orientation: "awayLeft", rotates: rotation },
    },
  ],
);

// the settings only one type of item has, given by each of the switch's states:
const settingCases = (
  [
    // emitters and lifts are disabled, so that they don't change by themselves:
    {
      type: "emitter",
      setting: { maximum: 5 },
      before: { disabled: true },
      after: { maximum: 5 },
    },
    {
      type: "emitter",
      setting: { maximum: null },
      before: { disabled: true },
      after: { maximum: null },
    },
    {
      type: "emitter",
      setting: { period: 250 },
      before: { disabled: true },
      after: { period: 250 },
    },
    {
      type: "emitter",
      setting: { quantityEmitted: 0 },
      before: { disabled: true, quantityEmitted: 3 },
      after: { quantityEmitted: 0 },
    },
    {
      type: "lift",
      setting: { bottom: 1 },
      before: { disabled: true },
      after: { bottom: 1 },
    },
    {
      type: "lift",
      setting: { top: 5 },
      before: { disabled: true },
      after: { top: 5 },
    },
    {
      type: "lift",
      setting: { direction: "down" },
      before: { disabled: true, direction: unitVectors.up },
      after: { direction: unitVectors.down },
    },
    {
      type: "lift",
      setting: { direction: "up" },
      before: { disabled: true, direction: unitVectors.down },
      after: { direction: unitVectors.up },
    },
    {
      type: "joystick",
      setting: { controls: ["charles"] },
      before: {},
      after: { controls: ["charles"] },
    },
    {
      type: "teleporter",
      setting: { toItemId: "otherTeleporter" },
      before: {},
      after: { toItemId: "otherTeleporter" },
    },
    {
      type: "teleporter",
      setting: { toRoom: "secondRoom" },
      before: {},
      after: { toRoom: "secondRoom" },
    },
  ] as const
).flatMap(({ type, setting, before, after }) => [
  {
    type,
    gives: { trueState: setting },
    switchTurns: "on",
    before,
    after,
  },
  {
    type,
    gives: { falseState: setting },
    switchTurns: "off",
    before,
    after,
  },
]) as SwitchedItemCase[];

const allCases = [
  ...disabledCases,
  ...everEnabledCases,
  ...directionCases,
  ...locomotionCases,
  ...senseCases,
  ...disappearingCases,
  ...conveyorCases,
  ...switchCases,
  ...mirrorCases,
  ...settingCases,
];

const selectTarget = (
  gameState: GameStateWithMockInput,
): UnionOfAllItemInPlayTypes<TestRoomId, string> =>
  // blocks' ids in play are not the ones json gives them:
  roomItemsIterable(selectCurrentRoomState(gameState)!.items)
    .filter(({ jsonItemId }) => jsonItemId === "target")
    .next().value!;

/**
 * play until a ball falls onto a switch, switching it, and so its target
 */
const playUntilTargetIsSwitched = ({
  type,
  config = targetConfigs[type],
  gives,
  switchTurns,
  before,
}: Omit<SwitchedItemCase, "after">): GameStateWithMockInput => {
  const gameState = setUpBasicGame({
    firstRoomItems: {
      heels: {
        type: "player",
        position: { x: 0, y: 0, z: 0 },
        config: { which: "heels" },
      },
      ball: {
        type: "ball",
        position: { x: 7, y: 7, z: 2 },
        config: {},
      },
      controller: {
        type: "switch",
        position: { x: 7, y: 7, z: 0 },
        config: {
          type: "in-room",
          initiallyOn: switchTurns === "off",
          controls: [
            { expectType: type, itemIds: ["target"], ...gives },
          ] as SwitchItemModificationUnion<TestRoomId, string>[],
        },
      },
      target: {
        type,
        position: { x: 3, y: 4, z: 0 },
        config,
      } as JsonItemUnion<TestRoomId, string>,
    },
  });
  Object.assign(selectTarget(gameState).state, before);

  playGameThrough(gameState, {
    until:
      switchTurns === "on" ?
        isSwitchedOn("controller")
      : not(isSwitchedOn("controller")),
    failAfter: 2_000,
  });
  return gameState;
};

test.for(allCases)(
  "$type: a switch turning $switchTurns that gives it $gives sets $after",
  ({ after, ...switchedItemCase }) => {
    const gameState = playUntilTargetIsSwitched(switchedItemCase);

    // json has no negative zeros, which directions turned round can have:
    expect(badJsonClone(selectTarget(gameState).state)).toMatchObject(after);
  },
);

test.for([...locomotionCases, ...senseCases])(
  "$type: a switch turning $switchTurns that gives it $gives changes its behaviour to match",
  ({ after, ...switchedItemCase }) => {
    const { type, config = targetConfigs[type] } = switchedItemCase;
    const gameState = playUntilTargetIsSwitched(switchedItemCase);

    expect(selectTarget(gameState)[itemBehaviourKey]).toBe(
      getBehaviourForItemTypeAndConfig(
        type as LocomotiveItemType,
        {
          ...config,
          locomotion: after.locomotion,
        } as ItemInPlayConfig<LocomotiveItemType>,
      ),
    );
  },
);

test("an item is left as it is by the state for the setting its switch isn't at", () => {
  const gameState = playUntilTargetIsSwitched({
    type: "dalek",
    gives: { trueState: { disabled: true } },
    switchTurns: "off",
    before: { disabled: false },
  });

  expect(selectTarget(gameState).state).toMatchObject({ disabled: false });
});

/**
 * every shorthand value, and every field of the states, that a switch can give
 * an item, for both ways it can turn
 */
const everyChange = entries(switchModifiesTable).flatMap(
  ([type, { fields, shorthands }]) => [
    ...entries(shorthands as UnknownShorthands).flatMap(
      ([shorthand, { values }]) =>
        values.flatMap((value) => [
          `${type} ${shorthand}: ${value}, turning on`,
          `${type} ${shorthand}: ${value}, turning off`,
        ]),
    ),
    ...(fields as readonly string[]).flatMap((field) => [
      `${type} trueState.${field}, turning on`,
      `${type} falseState.${field}, turning off`,
    ]),
  ],
);

test("the cases cover everything a switch can change", () => {
  const changesTested = new Set(
    allCases.flatMap(({ type, gives, switchTurns }) => {
      const { trueState, falseState, ...shorthands } = gives;
      const [stateName, state = {}] =
        switchTurns === "on" ?
          (["trueState", trueState] as const)
        : (["falseState", falseState] as const);
      return [
        ...keys(shorthands).map(
          (shorthand) =>
            `${type} ${shorthand}: ${shorthands[shorthand]}, turning ${switchTurns}`,
        ),
        ...keys(state).map(
          (field) => `${type} ${stateName}.${field}, turning ${switchTurns}`,
        ),
      ];
    }),
  );

  expect(changesTested).toEqual(new Set(everyChange));
});
