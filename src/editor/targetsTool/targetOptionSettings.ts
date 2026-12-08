import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import type { JsonItemType, JsonItemUnion } from "../../model/json/JsonItem";
import type {
  SwitchTargetShorthands,
  SwitchTargetStateMap,
  SwitchTargetType,
} from "../../model/json/SwitchConfig";
import { directionsXy4 } from "../../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "../editorTypes";

/**
 * the types of item the targets tool lets switches, buttons and timers target.
 * Changing what joysticks control is left to the room's json
 */
export type TargetsToolTargetType = Exclude<SwitchTargetType, "joystick">;

export type TargetsToolTargetJsonItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  TargetsToolTargetType
>;

/**
 * one value of a target's option setting, as the shorthands it gives
 */
export type TargetOptionChoice<T extends TargetsToolTargetType> = {
  label: string;
  /**
   * shorthands the setting covers that are left out here are not given
   */
  shorthands: SwitchTargetShorthands<T>;
};

/**
 * an option of a target, chosen between by a switch in its context menu. It
 * covers every shorthand its choices give
 */
export type TargetOptionSetting<T extends TargetsToolTargetType> = {
  label: string;
  choices: readonly [TargetOptionChoice<T>, ...TargetOptionChoice<T>[]];
  /**
   * what a newly targeted item gets, by whether its controller rests on:
   * items start as their tool places them, and leaving that setting changes
   * them
   */
  defaultChoice: (restsOn: boolean) => TargetOptionChoice<T>;
};

const unchanged = { label: "unchanged", shorthands: {} } as const;

const activatedForChoices = {
  on: { label: "on", shorthands: { activates: true } },
  off: { label: "off", shorthands: { activates: false } },
} as const;

const activatedFor = {
  label: "Activated for",
  choices: [activatedForChoices.on, activatedForChoices.off],
  // items start activated, so stay activated at the resting setting:
  defaultChoice: (restsOn: boolean) =>
    restsOn ? activatedForChoices.on : activatedForChoices.off,
} as const;

const activatedForOrUnchanged = {
  ...activatedFor,
  choices: [...activatedFor.choices, unchanged],
} as const;

const disabledForChoices = {
  on: { label: "on", shorthands: { disables: true } },
  off: { label: "off", shorthands: { disables: false } },
} as const;

const disabledFor = {
  label: "Disabled for",
  choices: [disabledForChoices.on, disabledForChoices.off],
  // items start enabled, so are disabled away from the resting setting:
  defaultChoice: (restsOn: boolean) =>
    restsOn ? disabledForChoices.off : disabledForChoices.on,
} as const;

const stableForChoices = {
  on: { label: "on", shorthands: { makesStable: true } },
  off: { label: "off", shorthands: { makesStable: false } },
} as const;

const flip = { label: "flip", shorthands: { flip: true } } as const;

const clockwise = {
  label: "clockwise",
  shorthands: { rotates: "clockwise" },
} as const;

/**
 * the option settings for items of each type the targets tool targets, in
 * the order the context menu shows them
 */
export const targetOptionSettings: {
  [T in TargetsToolTargetType]: readonly TargetOptionSetting<T>[];
} = {
  monster: [
    activatedForOrUnchanged,
    {
      label: "Facing for on",
      choices: [
        unchanged,
        ...directionsXy4.map((direction) => ({
          label: direction,
          shorthands: { switchedDirection: direction },
        })),
      ],
      defaultChoice: () => unchanged,
    },
  ],
  movingPlatform: [activatedFor],
  switch: [
    {
      label: "Effect",
      choices: [
        flip,
        { label: "disable for on", shorthands: { disables: true } },
        { label: "disable for off", shorthands: { disables: false } },
      ],
      defaultChoice: () => flip,
    },
  ],
  button: [disabledFor],
  timer: [disabledFor],
  block: [
    {
      label: "Stable for",
      choices: [stableForChoices.on, stableForChoices.off],
      // blocks start stable, so stay stable at the resting setting:
      defaultChoice: (restsOn) =>
        restsOn ? stableForChoices.on : stableForChoices.off,
    },
  ],
  charles: [activatedFor],
  conveyor: [
    activatedForOrUnchanged,
    {
      label: "Reversed for",
      choices: [
        unchanged,
        { label: "on", shorthands: { reverses: true } },
        { label: "off", shorthands: { reverses: false } },
      ],
      defaultChoice: () => unchanged,
    },
  ],
  deadlyBlock: [disabledFor],
  emitter: [],
  lamp: [activatedFor],
  lift: [],
  mirror: [
    {
      label: "Rotates",
      choices: [
        clockwise,
        { label: "anticlockwise", shorthands: { rotates: "anticlockwise" } },
      ],
      defaultChoice: () => clockwise,
    },
  ],
  teleporter: [
    { ...disabledFor, choices: [...disabledFor.choices, unchanged] },
  ],
};

export const isTargetsToolTargetType = (
  type: ItemInPlayType | JsonItemType,
): type is TargetsToolTargetType => type in targetOptionSettings;

export const isTargetsToolTargetJsonItem = (
  item: EditorJsonItemUnion,
): item is TargetsToolTargetJsonItem => isTargetsToolTargetType(item.type);

/**
 * a number in a target's state, edited for each setting in its context menu
 */
export type TargetSideNumberField<T extends TargetsToolTargetType> = {
  field: keyof SwitchTargetStateMap<EditorRoomId, EditorRoomItemId>[T &
    keyof SwitchTargetStateMap<EditorRoomId, EditorRoomItemId>] &
    string;
  label: string;
  /**
   * whether it can be null, typed as ∞
   */
  allowsNone?: boolean;
};

/**
 * the numbers in a target's state its context menu edits, for the types that
 * have them
 */
export const targetSideNumberFields: {
  [T in TargetsToolTargetType]?: readonly TargetSideNumberField<T>[];
} = {
  lift: [
    { field: "top", label: "Top" },
    { field: "bottom", label: "Bottom" },
  ],
  emitter: [
    { field: "maximum", label: "Maximum", allowsNone: true },
    { field: "period", label: "Period" },
  ],
};
