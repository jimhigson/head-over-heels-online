import { expect, test } from "vitest";

import type { AnyRoomJson } from "../RoomJson";
import {
  migrateControllerStateInPlace,
  migrateSwitchSettingsInPlace,
} from "./migrateSwitchSettingsInPlace";

test("a switch's left/right settings and side states become booleans", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      s: {
        type: "switch",
        position: { x: 0, y: 0, z: 0 },
        config: {
          initialSetting: "right",
          modifies: [
            {
              expectType: "lift",
              leftState: { top: 4 },
              rightState: { top: 0 },
            },
          ],
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateSwitchSettingsInPlace(room);

  expect(room.items["s"]?.config).toEqual({
    initiallyOn: false,
    modifies: [
      { expectType: "lift", trueState: { top: 4 }, falseState: { top: 0 } },
    ],
  });
});

test("a timer already with boolean settings is left as it is", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      t: {
        type: "timer",
        position: { x: 0, y: 0, z: 0 },
        config: {
          period: 1_000,
          initiallyOn: true,
          modifies: [{ expectType: "lamp", trueState: { activated: true } }],
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateSwitchSettingsInPlace(room);

  expect(room.items["t"]?.config).toEqual({
    period: 1_000,
    initiallyOn: true,
    modifies: [{ expectType: "lamp", trueState: { activated: true } }],
  });
});

test("a button's side states become true/false", () => {
  const room = {
    id: "room",
    planet: "egyptus",
    color: { hue: "cyan", shade: "basic" },
    items: {
      b: {
        type: "button",
        position: { x: 0, y: 0, z: 0 },
        config: {
          modifies: [{ expectType: "lamp", leftState: { activated: false } }],
        },
      },
    },
  } as unknown as AnyRoomJson;
  migrateSwitchSettingsInPlace(room);

  expect(room.items["b"]?.config).toEqual({
    modifies: [{ expectType: "lamp", trueState: { activated: false } }],
  });
});

test("a saved switch's left setting becomes isOn", () => {
  const state = { setting: "left" as "left", disabled: false };
  migrateControllerStateInPlace(state);

  expect(state).toEqual({ isOn: true, disabled: false });
});
