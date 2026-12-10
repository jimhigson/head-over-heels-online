import { expect, test } from "vitest";

import {
  isInRoomModifierItem,
  type UnionOfAllItemInPlayTypes,
} from "./ItemInPlayNarrowedUnions";

test.for([
  { type: "switch", config: { controls: [] }, isModifier: true },
  { type: "button", config: { controls: [] }, isModifier: true },
  { type: "timer", config: { controls: [] }, isModifier: true },
  { type: "joystick", config: { controls: ["charles"] }, isModifier: false },
  { type: "joystick", config: {}, isModifier: false },
  { type: "block", config: { style: "artificial" }, isModifier: false },
])(
  "a $type with config $config is a modifier item: $isModifier",
  ({ type, config, isModifier }) => {
    expect(
      isInRoomModifierItem({ type, config } as UnionOfAllItemInPlayTypes),
    ).toBe(isModifier);
  },
);
