/*
 * builds every behaviour and registers them. Imported, for its side effect, only
 * by the entry points that start the game or editor (and the test setup), so no
 * game code depends on it and the behaviours' own imports can't loop back here
 */

import type { ItemInPlayType } from "../../model/itemInPlay/ItemInPlay";
import { getTypeOrValue } from "../../model/json/getTypeOrValue";
import type { MonsterWhich } from "../../model/json/MonsterJsonConfig";
import { emptyObject } from "../../utils/empty";
import { entries } from "../../utils/entries";
import {
  shadowFullBlock,
  shadowSmallRound,
} from "../render/shadows/shadowCastTextures";
import {
  floatingTextFixedZIndex,
  nonRenderingItemFixedZIndex,
} from "../render/sortZ/fixedZIndexes";
import {
  type ItemTypeAndConfigArgs,
  registerItemBehaviourCache,
} from "./attachBehaviourToItem";
import { BarrierBehaviour } from "./BarrierBehaviour";
import { BlockBehaviour } from "./BlockBehaviour";
import { BlockerBehaviour } from "./BlockerBehaviour";
import { ConveyorBehaviour } from "./ConveyorBehaviour";
import { DeadlyBlockBehaviour } from "./DeadlyBlockBehaviour";
import { DoorFrameBehaviour } from "./DoorFrameBehaviour";
import { DoorLegsBehaviour } from "./DoorLegsBehaviour";
import { EmitterBehaviour } from "./emitter/EmitterBehaviour";
import { FiredDoughnutBehaviour } from "./FiredDoughnutBehaviour";
import { FloorBehaviour } from "./FloorBehaviour";
import { FreeItemBehaviour } from "./freeItem/FreeItemBehaviour";
import {
  ItemBehaviour,
  type ItemBehaviourConstructorOptions,
} from "./ItemBehaviour";
import { JoystickBehaviour } from "./JoystickBehaviour";
import { LampBehaviour } from "./LampBehaviour";
import { LiftBehaviour } from "./LiftBehaviour";
import { LightBeamBehaviour } from "./LightBeamBehaviour";
import {
  activationMixinFor,
  type Disabled,
} from "./locomotion/activationMixinFor";
import {
  type Locomotion,
  locomotionMixins,
} from "./locomotion/locomotionMixins";
import { MirrorBehaviour } from "./MirrorBehaviour";
import { ButtonBehaviour } from "./modifiers/ButtonBehaviour";
import { SwitchBehaviour } from "./modifiers/SwitchBehaviour";
import { TimerBehaviour } from "./modifiers/TimerBehaviour";
import { CybermanBehaviour } from "./monsters/CybermanBehaviour";
import { MonsterBehaviour } from "./monsters/MonsterBehaviour";
import { MovingPlatformBehaviour } from "./MovingPlatformBehaviour";
import { OutOfBoundsBehaviour } from "./OutOfBoundsBehaviour";
import { BagPickupBehaviour } from "./pickups/BagPickupBehaviour";
import { BigJumpsPickupBehaviour } from "./pickups/BigJumpsPickupBehaviour";
import { CrownPickupBehaviour } from "./pickups/CrownPickupBehaviour";
import { DoughnutsPickupBehaviour } from "./pickups/DoughnutsPickupBehaviour";
import { ExtraLifePickupBehaviour } from "./pickups/ExtraLifePickupBehaviour";
import { FastStepsPickupBehaviour } from "./pickups/FastStepsPickupBehaviour";
import { HooterPickupBehaviour } from "./pickups/HooterPickupBehaviour";
import type { PickupBehaviour, PickupGives } from "./pickups/PickupBehaviour";
import { ReincarnationPickupBehaviour } from "./pickups/ReincarnationPickupBehaviour";
import { ScrollPickupBehaviour } from "./pickups/ScrollPickupBehaviour";
import { ShieldPickupBehaviour } from "./pickups/ShieldPickupBehaviour";
import { PlayableBehaviour } from "./playable/PlayableBehaviour";
import { PortableBlockBehaviour } from "./PortableBlockBehaviour";
import { PortableTeleporterBehaviour } from "./PortableTeleporterBehaviour";
import { PortalBehaviour } from "./PortalBehaviour";
import { PushableBlockBehaviour } from "./PushableBlockBehaviour";
import { SceneryPlayerBehaviour } from "./SceneryPlayerBehaviour";
import { SlidingBlockBehaviour } from "./SlidingBlockBehaviour";
import { SlidingItemBehaviour } from "./SlidingItemBehaviour";
import { SoundEffectBehaviour } from "./SoundEffectBehaviour";
import { SpikesBehaviour } from "./SpikesBehaviour";
import { SpringBehaviour } from "./SpringBehaviour";
import { TeleporterBehaviour } from "./TeleporterBehaviour";
import { WallBehaviour } from "./WallBehaviour";

/**
 * item types whose behaviour depends on their config, not just their type
 */
type MultiBehaviourItemType = "monster" | "movingPlatform" | "pickup";

/**
 * identifies one behaviour: an item type, plus whatever config chooses between its behaviours
 */
type ItemBehaviourCacheKey =
  | `monster/${MonsterWhich}/${Locomotion}/${Disabled}`
  | `movingPlatform/${Locomotion}/${Disabled}`
  | `pickup/${PickupGives}`
  | Exclude<ItemInPlayType, MultiBehaviourItemType>;

// behaviours are stateless, so types that behave the same share an instance:
const playableBehaviour = new PlayableBehaviour();

const monsterCastingShadowWhileStoodOnOptions = {
  castsShadowWhileStoodOn: true,
};

// monsters small enough for Heels to carry:
const portableMonsterOptions = { isPortable: true };

// the class and options each monster's behaviour is made from, by which monster it is:
const monsterBehaviourRecipes: {
  [W in MonsterWhich]: [
    typeof MonsterBehaviour,
    ItemBehaviourConstructorOptions,
  ];
} = {
  bubbleRobot: [MonsterBehaviour, emptyObject],
  computerBot: [MonsterBehaviour, emptyObject],
  cyberman: [CybermanBehaviour, emptyObject],
  dalek: [MonsterBehaviour, portableMonsterOptions],
  elephant: [MonsterBehaviour, emptyObject],
  elephantHead: [MonsterBehaviour, portableMonsterOptions],
  emperor: [MonsterBehaviour, monsterCastingShadowWhileStoodOnOptions],
  emperorsGuardian: [MonsterBehaviour, monsterCastingShadowWhileStoodOnOptions],
  helicopterBug: [
    MonsterBehaviour,
    { ...monsterCastingShadowWhileStoodOnOptions, ...portableMonsterOptions },
  ],
  homingBot: [MonsterBehaviour, portableMonsterOptions],
  monkey: [MonsterBehaviour, emptyObject],
  skiHead: [MonsterBehaviour, emptyObject],
  turtle: [
    MonsterBehaviour,
    { ...monsterCastingShadowWhileStoodOnOptions, ...portableMonsterOptions },
  ],
};

// the behaviour (Type Object) of every pickup, by what it gives:
const pickupBehaviours: { [G in PickupGives]: PickupBehaviour } = {
  bag: new BagPickupBehaviour(),
  crown: new CrownPickupBehaviour(),
  doughnuts: new DoughnutsPickupBehaviour(),
  "extra-life": new ExtraLifePickupBehaviour(),
  fast: new FastStepsPickupBehaviour(),
  hooter: new HooterPickupBehaviour(),
  jumps: new BigJumpsPickupBehaviour(),
  reincarnation: new ReincarnationPickupBehaviour(),
  scroll: new ScrollPickupBehaviour(),
  shield: new ShieldPickupBehaviour(),
};

// every behaviour (Type Object), shared by all items it serves. Monsters' and
// moving platforms' are made on first use, the rest are here from the start:
const behaviours = new Map<ItemBehaviourCacheKey, ItemBehaviour>(
  // the behaviour of every type of item that has only one:
  entries({
    head: playableBehaviour,
    heels: playableBehaviour,
    headOverHeels: playableBehaviour,
    ball: new SlidingItemBehaviour({
      shadowCastTexture: shadowSmallRound,
      castsShadowWhileStoodOn: true,
    }),
    barrier: new BarrierBehaviour(),
    block: new BlockBehaviour(),
    blocker: new BlockerBehaviour(),
    bubbles: new ItemBehaviour({ isNonSolid: true }),
    button: new ButtonBehaviour(),
    charles: new FreeItemBehaviour({
      shadowCastTexture: shadowSmallRound,
      mass: 3,
    }),
    conveyor: new ConveyorBehaviour(),
    deadlyBlock: new DeadlyBlockBehaviour(),
    doorFrame: new DoorFrameBehaviour(),
    doorLegs: new DoorLegsBehaviour(),
    emitter: new EmitterBehaviour(),
    firedDoughnut: new FiredDoughnutBehaviour(),
    floatingText: new ItemBehaviour({
      fixedZIndex: floatingTextFixedZIndex,
      // floating text is centred, not anchored at its camera-nearest corner:
      isExemptFromNearCornerOffset: true,
      isNonSolid: true,
    }),
    floor: new FloorBehaviour(),
    hushPuppy: new ItemBehaviour({
      shadowCastTexture: shadowFullBlock,
      isCuboidWarped: true,
    }),
    joystick: new JoystickBehaviour(),
    lamp: new LampBehaviour(),
    lift: new LiftBehaviour(),
    lightBeam: new LightBeamBehaviour(),
    mirror: new MirrorBehaviour(),
    // the dead fish:
    moveableDeadly: new FreeItemBehaviour({
      isDeadly: true,
    }),
    // ghosts are drawn by the editor only, so never get in anything's way:
    editorGhost: new ItemBehaviour({ isNonSolid: true }),
    outOfBounds: new OutOfBoundsBehaviour(),
    particle: new ItemBehaviour({ isNonSolid: true }),
    portableBlock: new PortableBlockBehaviour({ isPortable: true }),
    portableTeleporter: new PortableTeleporterBehaviour(),
    portal: new PortalBehaviour(),
    pushableBlock: new PushableBlockBehaviour(),
    // the crowns in the final room:
    sceneryCrown: new FreeItemBehaviour({ isPortable: true }),
    // the (non-playable) characters in the final room:
    sceneryPlayer: new SceneryPlayerBehaviour(),
    slidingBlock: new SlidingBlockBehaviour(),
    // spiky balls:
    slidingDeadly: new SlidingItemBehaviour({
      isDeadly: true,
      shadowCastTexture: shadowSmallRound,
      castsShadowWhileStoodOn: true,
    }),
    soundEffect: new SoundEffectBehaviour(),
    spikes: new SpikesBehaviour(),
    spring: new SpringBehaviour(),
    stopAutowalk: new ItemBehaviour({
      fixedZIndex: nonRenderingItemFixedZIndex,
      isNonSolid: true,
    }),
    switch: new SwitchBehaviour(),
    teleporter: new TeleporterBehaviour(),
    timer: new TimerBehaviour(),
    wall: new WallBehaviour(),
  } satisfies {
    [T in Exclude<ItemInPlayType, MultiBehaviourItemType>]: ItemBehaviour;
  }),
);
for (const [gives, pickupBehaviour] of entries(pickupBehaviours)) {
  behaviours.set(`pickup/${gives}`, pickupBehaviour);
}

/**
 * get or make the correct ItemBehaviour for a given item
 */
const itemBehaviourCache = (
  ...[type, config]: ItemTypeAndConfigArgs
): ItemBehaviour => {
  if (type === "monster") {
    const { which } = config;
    const movement = getTypeOrValue(config.movement);
    // absent is false, so both share a behaviour:
    const disabled = getTypeOrValue(config.disabled ?? false);
    return behaviours.getOrInsertComputed(
      `monster/${which}/${movement}/${disabled}`,
      () => {
        const [MonsterClass, options] = monsterBehaviourRecipes[which];
        return new (activationMixinFor(disabled)(
          locomotionMixins[movement](MonsterClass),
        ))(options);
      },
    );
  }
  if (type === "movingPlatform") {
    const movement = getTypeOrValue(config.movement);
    const { disabled = false } = config;
    return behaviours.getOrInsertComputed(
      `movingPlatform/${movement}/${disabled}`,
      () =>
        new (activationMixinFor(disabled)(
          locomotionMixins[movement](MovingPlatformBehaviour),
        ))(),
    );
  }

  const maybeBehaviour = behaviours.get(
    type === "pickup" ? `pickup/${config.gives}` : type,
  );
  if (import.meta.env.DEV && maybeBehaviour === undefined) {
    throw new Error(`no behaviour for an item of type ${type}`);
  }
  return maybeBehaviour!;
};

registerItemBehaviourCache(itemBehaviourCache);
