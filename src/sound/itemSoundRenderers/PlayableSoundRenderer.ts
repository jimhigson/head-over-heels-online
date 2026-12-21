import { selectHeelsAbilities } from "../../game/gameState/gameStateSelectors/selectPlayableItem";
import { isHighlightedPlayableItem } from "../../game/render/itemAppearances/playable/isHighlightedPlayableItem";
import type { ItemTickContext } from "../../game/render/ItemRenderContexts";
import type { CharacterName } from "../../model/modelTypes";
import { defaultUserSettings } from "../../store/slices/userSettings/defaultUserSettings";
import { store } from "../../store/store";
import { epsilon } from "../../utils/epsilon";
import { lengthXy } from "../../utils/vectors/vectors";
import { audioCtx } from "../audioCtx";
import type { ItemSoundRenderContext } from "../ItemSoundRenderContext";
import type { ItemSoundRenderer } from "../ItemSoundRenderer";
import {
  type BracketedSegmentOptions,
  BracketedSound,
} from "../soundUtils/BracketedSound";
import { createAudioNode } from "../soundUtils/createAudioNode";
import { FreeItemSoundRenderer } from "./generic/FreeItemSoundRenderer";

const walkGain = 0.1;
const fallGain = 0.3;
const carryGain = 1.2;
const failureToUseGain = 0.5;
const jumpGain = 0.3;

const failureToUseSoundOptions: BracketedSegmentOptions = {
  soundId: "useItemFail",
};

export class PlayableSoundRenderer implements ItemSoundRenderer<CharacterName> {
  public readonly output: GainNode = audioCtx.createGain();

  #walkChannel?: GainNode;
  #walkBracketedSound?: BracketedSound;
  #jumpChannel: GainNode = audioCtx.createGain();
  #jumpBracketedSound: BracketedSound;
  #deathBracketedSound: BracketedSound;

  #carryChannel: GainNode = audioCtx.createGain();
  #failureToUseChannel: GainNode = audioCtx.createGain();
  #carryBracketedSound = new BracketedSound(
    {
      start: {
        soundId: "carry",
        playbackRate: 0.95,
      },
      stop: {
        soundId: "carry",
        playbackRate: 1.05,
      },
    },
    this.#carryChannel,
  );

  #freeItemSoundRenderer: FreeItemSoundRenderer;

  #highlightedCharacterBracketedSound: BracketedSound;

  #currentTeleportingPhase: "in" | "out" | null = null;

  /**
   * driven by the abilityFailedToUseAtGameTime stamp - every new stamp value is
   * a new failed use
   */
  #failureToUseBracketedSound: BracketedSound<number | undefined>;

  readonly renderContext: ItemSoundRenderContext<CharacterName>;

  constructor(renderContext: ItemSoundRenderContext<CharacterName>) {
    this.renderContext = renderContext;
    const {
      general: { soundSettings },
      item: { type: name },
    } = renderContext;

    const noFootsteps =
      soundSettings.noFootsteps ??
      defaultUserSettings.soundSettings.noFootsteps;

    if (!noFootsteps) {
      this.#walkChannel = audioCtx.createGain();
      this.#walkChannel.gain.value = walkGain;
      this.#walkChannel.connect(this.output);
      this.#walkBracketedSound = new BracketedSound(
        {
          loop: {
            soundId: `${name === "headOverHeels" ? "heels" : name}Walk`,
          },
          loopAlwaysFadesIn: true,
        },
        this.#walkChannel,
      );
    }

    this.#highlightedCharacterBracketedSound = new BracketedSound(
      {
        start: {
          soundId: `${name}Accent`,
          gain: 0.3,
        },
        startOnFirstFrame: true,
      },
      this.output,
    );

    this.#jumpChannel.gain.value = jumpGain;
    this.#jumpChannel.connect(this.output);
    this.#carryChannel.gain.value = carryGain;
    this.#carryChannel.connect(this.output);

    this.#failureToUseChannel.gain.value = failureToUseGain;
    this.#failureToUseChannel.connect(this.output);

    this.#jumpBracketedSound = new BracketedSound(
      {
        start: {
          soundId: `${name === "headOverHeels" ? "head" : name}JumpStart`,
        },
        loop: {
          soundId: `${name === "headOverHeels" ? "head" : name}Jumping`,
        },
        startAndLoopTogether: true,
        loopAlwaysFadesIn: true,
      },
      this.#jumpChannel,
    );

    this.#deathBracketedSound = new BracketedSound(
      { start: { soundId: "uhOh" } },
      this.output,
    );

    this.#failureToUseBracketedSound = new BracketedSound<number | undefined>(
      {
        // the first failure is a start (no previous stamp), later ones are changes:
        start: failureToUseSoundOptions,
        change: failureToUseSoundOptions,
      },
      this.#failureToUseChannel,
    );

    this.#freeItemSoundRenderer = new FreeItemSoundRenderer(renderContext, {
      fall:
        name === "headOverHeels" || name === "head" ?
          { soundId: "glide", gain: fallGain }
        : undefined,
      standingOn: { soundId: "softBump" },
      collision: { soundId: "softBump", gain: 0.5 },
    });
    this.#freeItemSoundRenderer.output.connect(this.output);
  }

  tick(tickContext: ItemTickContext) {
    const {
      renderContext: {
        item,
        general: { gameState },
      },
    } = this;
    const {
      state: {
        action,
        teleporting,
        jumpStartZ,
        jumped,
        standingOnItemId,
        abilityFailedToUseAtGameTime,
        box: { z: positionZ },
        vels: {
          gravity: { z: velZ },
          walking,
        },
      },
    } = item;
    const heelsAbilities = selectHeelsAbilities(item);

    const teleportingPhase = teleporting ? teleporting.phase : null;

    const playJumpSound =
      jumped &&
      positionZ > jumpStartZ &&
      positionZ > this.#freeItemSoundRenderer.currentPositionZ &&
      velZ > 0;

    this.#jumpBracketedSound.tick(playJumpSound);
    this.#deathBracketedSound.tick(action === "death");

    const playFallSound =
      positionZ < this.#freeItemSoundRenderer.currentPositionZ &&
      velZ < 0 &&
      standingOnItemId === null;

    const playWalkSound =
      !playJumpSound &&
      !playFallSound &&
      action !== "death" &&
      lengthXy(walking) > epsilon;

    // walking
    if (this.#walkBracketedSound !== undefined) {
      this.#walkBracketedSound.tick(playWalkSound);
    }

    // carrying (heels)
    if (heelsAbilities !== undefined) {
      this.#carryBracketedSound.tick(heelsAbilities.carrying !== null);
    }

    if (
      teleportingPhase !== null &&
      teleportingPhase !== this.#currentTeleportingPhase
    ) {
      if (teleportingPhase === "in") {
        createAudioNode(store.getState(), {
          soundId: "teleportIn",
          connectTo: this.output,
        });
      } else {
        createAudioNode(store.getState(), {
          soundId: "teleportOut",
          connectTo: this.output,
        });
      }
    }

    this.#currentTeleportingPhase = teleportingPhase;

    this.#failureToUseBracketedSound.tick(abilityFailedToUseAtGameTime);

    this.#freeItemSoundRenderer.tick(
      tickContext,
      // don't scrape if either walking or falling:
      playWalkSound || action === "falling",
    );

    this.#highlightedCharacterBracketedSound.tick(
      isHighlightedPlayableItem(gameState, item),
    );
  }

  destroy(): void {
    this.#walkBracketedSound?.destroy();
    this.#jumpBracketedSound.destroy();
    this.#deathBracketedSound.destroy();
    this.#carryBracketedSound.destroy();
    this.#highlightedCharacterBracketedSound.destroy();
    this.#failureToUseBracketedSound.destroy();
    this.#freeItemSoundRenderer.destroy();
  }
}
