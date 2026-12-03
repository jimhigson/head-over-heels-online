/* oxlint-disable no-explicit-any */
// Auto-generated flattened types
// Generated from AnyRoomJson

// Type aliases for generic parameters that appear in the output
type RoomItemId = string;

export type RoomJsonSchema = {
  $schema?: string;
  /**
   * custom room height that can be set per-room in blocks.
   * If not set, the default room height is used. Only a few of the original game rooms need this
   * to make the transition to the next room above work better. Can be used to fine-tune the
   * point in a jump where the room above loads.
   */
  height?: number;
  /**
   * TODO: rename to scenery
   */
  planet:
    | "blacktooth"
    | "bookworld"
    | "egyptus"
    | "jail"
    | "market"
    | "moonbase"
    | "penitentiary"
    | "safari";
  /**
   * the color the room was shown in in the zx spectrum original game. This is used to provide highlight
   * colours in each room
   */
  color: {
    hue: "cyan" | "green" | "magenta" | "white" | "yellow";
    shade: "basic" | "dimmed";
  };
  /**
   * by keying each item with an id, it makes the diffing easier since the array is no longer
   * position-dependent
   */
  items: Record<
    string,
    | {
        type: "ball";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: Record<string, never>;
      }
    | {
        type: "barrier";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
          axis: "x" | "y";
          disappearing?: {
            on: "touch";
          };
        };
      }
    | {
        type: "block";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              style: "tower";
              times?: {
                z?: number;
              };
              disappearing?: {
                on: "stand";
              };
            }
          | {
              times?: {
                x?: number;
                y?: number;
                z?: number;
              };
              style: "artificial" | "book" | "organic";
              disappearing?: {
                on: "stand";
              };
            };
      }
    | {
        type: "bubbles";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          style: "white";
          /**
           * it is the bubbles that play the sound when something is fading
           * out, not the item itself. This property helps us know which sound
           * to play
           */
          was:
            | {
                type: "disappearing";
              }
            | {
                type: "firedDoughnut";
              }
            | {
                type: "hushPuppy";
              }
            | {
                type: "pickup";
                gives:
                  | "bag"
                  | "crown"
                  | "doughnuts"
                  | "extra-life"
                  | "fast"
                  | "hooter"
                  | "jumps"
                  | "reincarnation"
                  | "scroll"
                  | "shield";
              };
        };
      }
    | {
        type: "button";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              /**
               * disabled buttons can't be pressed until a controller enables them
               */
              disabled?: false | true;
              /**
               * this button targets items in the room. This is the default, so
               * also used if undefined
               */
              type?: "in-room";
              modifies: (
                | {
                    expectType: "block";
                    targets?: string[];
                    /**
                     * if true, equivalent to leftState disappearing on stand, right state not disappearing
                     * if false, equivalent to leftState not disappearing, right state disappearing on stand
                     */
                    makesStable: boolean;
                  }
                | {
                    expectType: "block";
                    targets?: string[];
                    leftState: {
                      disappearing?: {
                        on: "stand";
                      };
                    };
                    rightState: {
                      disappearing?: null;
                    };
                  }
                | {
                    expectType: "button" | "switch" | "timer";
                    targets?: string[];
                    /**
                     * true is a shorthand for disabling in the left setting:
                     *   {leftState: {disabled: true}, rightState: {disabled: false}},
                     * false is a shorthand for disabling in the right setting:
                     *   {leftState: {disabled: false}, rightState: {disabled: true}},
                     */
                    disables?: false | true;
                    leftState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                    rightState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "charles";
                    targets?: string[];
                    /**
                     * true is a shorthand for charles bots that are activated by default:
                     *   {leftState: {activated: true}, rightState: {activated: false}},
                     * false is shorthand for charles bots that are deactivated by default:
                     *   {leftState: {activated: false}, rightState: {activated: true}},
                     */
                    activates?: false | true;
                    leftState?: {
                      activated?: false | true;
                    };
                    rightState?: {
                      activated?: false | true;
                    };
                  }
                | {
                    expectType: "conveyor";
                    targets?: string[];
                    /**
                     * true is a shorthand for conveyors that the switch enables
                     *   {leftState: {disabled: false}, rightState: {disabled: true}},
                     * false is a shorthand for conveyors that the switch disables
                     *   {leftState: {disabled: true}, rightState: {disabled: false}},
                     */
                    activates?: false | true;
                    /**
                     * true means the left setting reverses the conveyor (opposite of config direction),
                     * false means the right setting reverses it.
                     * "reverse" = set direction to the opposite of the item's config.direction.
                     */
                    reverses?: false | true;
                    leftState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    rightState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                  }
                | {
                    expectType: "deadlyBlock";
                    targets?: string[];
                    /**
                     * true is a shorthand for deadly blocks that start disabled:
                     *   {leftState: {disabled: true}, rightState: {disabled: false}},
                     * false is a shorthand for deadly blocks that start enabled:
                     *   {leftState: {disabled: false}, rightState: {disabled: true}},
                     */
                    disables?: false | true;
                    leftState?: {
                      disabled?: false | true;
                    };
                    rightState?: {
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "emitter";
                    targets?: string[];
                    leftState: {
                      lastEmittedAtRoomTime?: number;
                      quantityEmitted?: number;
                      playerInsideAtRoomTime?: number;
                      /**
                       * what does this emitter emit? Could be (potentially) any free item. Can
                       * also cycle through several recipes in order, or choose between them
                       * pseudo-randomly
                       */
                      emits?:
                        | {
                            type: "ball";
                            config: Record<string, any>;
                          }
                        | {
                            type: "charles";
                            config: {
                              activated?: false | true;
                            };
                          }
                        | {
                            type: "cyclic";
                            /**
                             * recipes emitted in order, starting again from the first after the last
                             */
                            cycle: [
                              (
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction?:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "floatingText";
                            config: {
                              /**
                               * the lines of text to display, each rendered as a separate row
                               */
                              textLines: [string, ...string[]];
                              /**
                               * the room time when this floating text starts; used to calculate the rise animation age.
                               * if not given, will start right away at time zero.
                               * if given, will delay starting until this time
                               */
                              appearanceRoomTime?: number;
                              /**
                               * if true, lines oscillate horizontally as they rise
                               */
                              sway?: false | true;
                            };
                          }
                        | {
                            type: "monster";
                            config:
                              | {
                                  which: "bubbleRobot";
                                  movement: "patrol-randomly-xy8";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "computerBot";
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "cyberman";
                                  activated:
                                    | "after-player-near"
                                    | "off"
                                    | "on"
                                    | {
                                        type: "after-player-near";
                                        wakeIfNearRadius: number;
                                      };
                                  movement: "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                }
                              | {
                                  which: "dalek";
                                  movement: "patrol-randomly-diagonal";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephant";
                                  movement: "patrol-randomly-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephantHead";
                                  movement: "turn-to-player";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperor";
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperorsGuardian";
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "helicopterBug";
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "homingBot";
                                  movement: "towards-tripped-on-axis-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "monkey";
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "skiHead";
                                  activated: "off" | "on";
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                }
                              | {
                                  which: "turtle";
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                };
                          }
                        | {
                            type: "moveableDeadly";
                            config: {
                              style: "deadFish";
                            };
                          }
                        | {
                            type: "movingPlatform";
                            config: {
                              movement:
                                | "back-forth"
                                | "clockwise"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on-stand" | "on";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            };
                          }
                        | {
                            type: "pickup";
                            config:
                              | {
                                  gives: "crown";
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                }
                              | {
                                  gives: "scroll";
                                  source: "inline";
                                  markdown: [string, ...string[]] | string;
                                }
                              | {
                                  gives: "scroll";
                                  source: "manual";
                                  page:
                                    | "bag"
                                    | "blacktooth"
                                    | "bookWorld"
                                    | "conveyorBelts"
                                    | "credits"
                                    | "crowns"
                                    | "cuddlyStuffedWhiteRabbits"
                                    | "doughnuts"
                                    | "egyptus"
                                    | "head"
                                    | "heels"
                                    | "hintsAndTips"
                                    | "historyOfTheBlacktoothEmpire"
                                    | "hooter"
                                    | "hushPuppies"
                                    | "installNative"
                                    | "installPwa"
                                    | "penitentiary"
                                    | "reincarnationFish"
                                    | "safari"
                                    | "springs"
                                    | "switches"
                                    | "swopKey"
                                    | "teleportBack"
                                    | "teleports"
                                    | "theEmperorsGuardian"
                                    | "theGame";
                                }
                              | {
                                  gives:
                                    | "bag"
                                    | "doughnuts"
                                    | "extra-life"
                                    | "fast"
                                    | "hooter"
                                    | "jumps"
                                    | "reincarnation"
                                    | "shield";
                                };
                          }
                        | {
                            type: "portableBlock";
                            config: {
                              style: "cube" | "drum" | "sticks";
                            };
                          }
                        | {
                            type: "portableTeleporter";
                            config: {
                              times?: {
                                x?: number;
                                y?: number;
                                z?: number;
                              };
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              activatedIfPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                              /**
                               * an item in the destination room this teleporter should go to - the
                               * player will be moved to atop this item
                               *
                               * If not given, will find the (only teleporter) in the destination room
                               *
                               * note: not RoomItemId because that is the ids of items in *this* room, but this
                               * is pointing to another room
                               */
                              toItemId?: string;
                              /**
                               * note that if the other room contains exactly one teleporter, we need not
                               * give the position or the item.
                               */
                              toRoom?: string;
                            };
                          }
                        | {
                            type: "probabilistic";
                            /**
                             * one of these is chosen at random for each emission, pseudo-randomly from
                             * the emitter's hash and the room time, so the same emission at the same
                             * time in the same room always chooses the same recipe
                             */
                            choices: [
                              {
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              },
                              ...{
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              }[],
                            ];
                          }
                        | {
                            type: "pushableBlock";
                            config: Record<string, any>;
                          }
                        | {
                            type: "sceneryCrown";
                            config: {
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            };
                          }
                        | {
                            type: "sceneryPlayer";
                            config: {
                              which: "head" | "headOverHeels" | "heels";
                              startDirection:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "slidingBlock";
                            config: {
                              style: "book" | "puck";
                            };
                          }
                        | {
                            type: "slidingDeadly";
                            config: {
                              style: "spikyBall";
                              startingPhase: 1 | 2;
                            };
                          }
                        | {
                            type: "spring";
                            config: Record<string, any>;
                          };
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how long to delay until the first emitting?
                       * after this time the first emit will happen, then all others will
                       * continue at the period interval.
                       * undefined is treated the same as 0
                       */
                      delay?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * How many items emitted from this emitter can be in the room at once?
                       * If undefined, no limit. If already this many items in the room, the
                       * items will have to be removed from the room before more can be emitted
                       * (for example, collecting an emitted pickup)
                       */
                      maximumAtOnce?: number;
                    };
                    rightState: {
                      lastEmittedAtRoomTime?: number;
                      quantityEmitted?: number;
                      playerInsideAtRoomTime?: number;
                      /**
                       * what does this emitter emit? Could be (potentially) any free item. Can
                       * also cycle through several recipes in order, or choose between them
                       * pseudo-randomly
                       */
                      emits?:
                        | {
                            type: "ball";
                            config: Record<string, any>;
                          }
                        | {
                            type: "charles";
                            config: {
                              activated?: false | true;
                            };
                          }
                        | {
                            type: "cyclic";
                            /**
                             * recipes emitted in order, starting again from the first after the last
                             */
                            cycle: [
                              (
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction?:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "floatingText";
                            config: {
                              /**
                               * the lines of text to display, each rendered as a separate row
                               */
                              textLines: [string, ...string[]];
                              /**
                               * the room time when this floating text starts; used to calculate the rise animation age.
                               * if not given, will start right away at time zero.
                               * if given, will delay starting until this time
                               */
                              appearanceRoomTime?: number;
                              /**
                               * if true, lines oscillate horizontally as they rise
                               */
                              sway?: false | true;
                            };
                          }
                        | {
                            type: "monster";
                            config:
                              | {
                                  which: "bubbleRobot";
                                  movement: "patrol-randomly-xy8";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "computerBot";
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "cyberman";
                                  activated:
                                    | "after-player-near"
                                    | "off"
                                    | "on"
                                    | {
                                        type: "after-player-near";
                                        wakeIfNearRadius: number;
                                      };
                                  movement: "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                }
                              | {
                                  which: "dalek";
                                  movement: "patrol-randomly-diagonal";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephant";
                                  movement: "patrol-randomly-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephantHead";
                                  movement: "turn-to-player";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperor";
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperorsGuardian";
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "helicopterBug";
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "homingBot";
                                  movement: "towards-tripped-on-axis-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "monkey";
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "skiHead";
                                  activated: "off" | "on";
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                }
                              | {
                                  which: "turtle";
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                };
                          }
                        | {
                            type: "moveableDeadly";
                            config: {
                              style: "deadFish";
                            };
                          }
                        | {
                            type: "movingPlatform";
                            config: {
                              movement:
                                | "back-forth"
                                | "clockwise"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on-stand" | "on";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            };
                          }
                        | {
                            type: "pickup";
                            config:
                              | {
                                  gives: "crown";
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                }
                              | {
                                  gives: "scroll";
                                  source: "inline";
                                  markdown: [string, ...string[]] | string;
                                }
                              | {
                                  gives: "scroll";
                                  source: "manual";
                                  page:
                                    | "bag"
                                    | "blacktooth"
                                    | "bookWorld"
                                    | "conveyorBelts"
                                    | "credits"
                                    | "crowns"
                                    | "cuddlyStuffedWhiteRabbits"
                                    | "doughnuts"
                                    | "egyptus"
                                    | "head"
                                    | "heels"
                                    | "hintsAndTips"
                                    | "historyOfTheBlacktoothEmpire"
                                    | "hooter"
                                    | "hushPuppies"
                                    | "installNative"
                                    | "installPwa"
                                    | "penitentiary"
                                    | "reincarnationFish"
                                    | "safari"
                                    | "springs"
                                    | "switches"
                                    | "swopKey"
                                    | "teleportBack"
                                    | "teleports"
                                    | "theEmperorsGuardian"
                                    | "theGame";
                                }
                              | {
                                  gives:
                                    | "bag"
                                    | "doughnuts"
                                    | "extra-life"
                                    | "fast"
                                    | "hooter"
                                    | "jumps"
                                    | "reincarnation"
                                    | "shield";
                                };
                          }
                        | {
                            type: "portableBlock";
                            config: {
                              style: "cube" | "drum" | "sticks";
                            };
                          }
                        | {
                            type: "portableTeleporter";
                            config: {
                              times?: {
                                x?: number;
                                y?: number;
                                z?: number;
                              };
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              activatedIfPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                              /**
                               * an item in the destination room this teleporter should go to - the
                               * player will be moved to atop this item
                               *
                               * If not given, will find the (only teleporter) in the destination room
                               *
                               * note: not RoomItemId because that is the ids of items in *this* room, but this
                               * is pointing to another room
                               */
                              toItemId?: string;
                              /**
                               * note that if the other room contains exactly one teleporter, we need not
                               * give the position or the item.
                               */
                              toRoom?: string;
                            };
                          }
                        | {
                            type: "probabilistic";
                            /**
                             * one of these is chosen at random for each emission, pseudo-randomly from
                             * the emitter's hash and the room time, so the same emission at the same
                             * time in the same room always chooses the same recipe
                             */
                            choices: [
                              {
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              },
                              ...{
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              }[],
                            ];
                          }
                        | {
                            type: "pushableBlock";
                            config: Record<string, any>;
                          }
                        | {
                            type: "sceneryCrown";
                            config: {
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            };
                          }
                        | {
                            type: "sceneryPlayer";
                            config: {
                              which: "head" | "headOverHeels" | "heels";
                              startDirection:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "slidingBlock";
                            config: {
                              style: "book" | "puck";
                            };
                          }
                        | {
                            type: "slidingDeadly";
                            config: {
                              style: "spikyBall";
                              startingPhase: 1 | 2;
                            };
                          }
                        | {
                            type: "spring";
                            config: Record<string, any>;
                          };
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how long to delay until the first emitting?
                       * after this time the first emit will happen, then all others will
                       * continue at the period interval.
                       * undefined is treated the same as 0
                       */
                      delay?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * How many items emitted from this emitter can be in the room at once?
                       * If undefined, no limit. If already this many items in the room, the
                       * items will have to be removed from the room before more can be emitted
                       * (for example, collecting an emitted pickup)
                       */
                      maximumAtOnce?: number;
                    };
                  }
                | {
                    expectType: "joystick";
                    targets?: string[];
                    leftState: {
                      /**
                       * item ids of all the items (probably Charles) that this joystick controls.
                       * if omitted, the joystick controls every charles in its room — which is
                       * how the original game always behaved.
                       */
                      controls?: string[];
                    };
                    rightState: {
                      /**
                       * item ids of all the items (probably Charles) that this joystick controls.
                       * if omitted, the joystick controls every charles in its room — which is
                       * how the original game always behaved.
                       */
                      controls?: string[];
                    };
                  }
                | {
                    expectType: "lamp";
                    targets?: string[];
                    /**
                     * true is a shorthand for lamps that start activated (shining):
                     *   {leftState: {activated: true}, rightState: {activated: false}},
                     * false is shorthand for lamps that start deactivated:
                     *   {leftState: {activated: false}, rightState: {activated: true}},
                     */
                    activates?: false | true;
                    leftState?: {
                      /**
                       * if true, the lamp is shining (emitting its light beam)
                       */
                      activated?: false | true;
                    };
                    rightState?: {
                      /**
                       * if true, the lamp is shining (emitting its light beam)
                       */
                      activated?: false | true;
                    };
                  }
                | {
                    expectType: "lift";
                    targets?: string[];
                    leftState: {
                      direction?: "down" | "up";
                      vels?: {
                        lift: {
                          x: number;
                          y: number;
                          z: number;
                        };
                      };
                      top?: number;
                      bottom?: number;
                    };
                    rightState: {
                      direction?: "down" | "up";
                      vels?: {
                        lift: {
                          x: number;
                          y: number;
                          z: number;
                        };
                      };
                      top?: number;
                      bottom?: number;
                    };
                  }
                | {
                    expectType: "mirror";
                    targets?: string[];
                    /**
                     * the way the mirror turns (90°, to its other orientation) every time
                     * its controller changes setting
                     */
                    rotates: "anticlockwise" | "clockwise";
                  }
                | {
                    expectType: "monster" | "movingPlatform";
                    targets?: string[];
                    /**
                     * true is a shorthand for monsters/platforms that are activated by default:
                     *   {leftState: {activated: true, everActivated:true}, rightState: {activated:false}},
                     * false is shorthand for monsters/platforms that are deactivated by default:
                     *   {leftState: {activated: false}, rightState: {activated: true, everActivated:true}},
                     */
                    activates?: false | true;
                    /**
                     * shortcut - gives this direction for left state and opposite direction for right state
                     */
                    switchedDirection?: "away" | "left" | "right" | "towards";
                    leftState?: {
                      /**
                       * if given, the item disappears after the specified interaction.
                       * This must be null (not undefined) so switches can tell the difference
                       * between having no setting, and having a setting to change to null
                       * when they make something not disappearing
                       */
                      disappearing?: {
                        on: "stand" | "touch";
                        /**
                         * if given, the item will disappear only if stood/touched by items of this type.
                         * Eg, set to ['head', 'heels', 'headOverHeels'] to make only when touched by the player
                         * or ['head'] eg for doughnuts that only head can collect
                         */
                        byType?: [
                          (
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * activated for us is a boolean, not the many-states from the json config, ie it is stateful
                       * on if the item is currently activated (so they can render differently)
                       */
                      activated?: false | true;
                      /**
                       * if this item has ever been activated, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everActivated?: false | true;
                      /**
                       * The item will be removed from the room after the room it is in has more than this roomTime.
                       * To guarantee removal on the next frame (effectively immediately)
                       * set to -1. Otherwise, can set to the current roomTime + duration of an animation
                       * that needs to play
                       *
                       * If null, the item is not scheduled for removal (the normal case)
                       */
                      expires?: null | number;
                    };
                    rightState?: {
                      /**
                       * if given, the item disappears after the specified interaction.
                       * This must be null (not undefined) so switches can tell the difference
                       * between having no setting, and having a setting to change to null
                       * when they make something not disappearing
                       */
                      disappearing?: {
                        on: "stand" | "touch";
                        /**
                         * if given, the item will disappear only if stood/touched by items of this type.
                         * Eg, set to ['head', 'heels', 'headOverHeels'] to make only when touched by the player
                         * or ['head'] eg for doughnuts that only head can collect
                         */
                        byType?: [
                          (
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * activated for us is a boolean, not the many-states from the json config, ie it is stateful
                       * on if the item is currently activated (so they can render differently)
                       */
                      activated?: false | true;
                      /**
                       * if this item has ever been activated, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everActivated?: false | true;
                      /**
                       * The item will be removed from the room after the room it is in has more than this roomTime.
                       * To guarantee removal on the next frame (effectively immediately)
                       * set to -1. Otherwise, can set to the current roomTime + duration of an animation
                       * that needs to play
                       *
                       * If null, the item is not scheduled for removal (the normal case)
                       */
                      expires?: null | number;
                    };
                  }
                | {
                    expectType: "switch";
                    targets?: string[];
                    /**
                     * this switch will flip the other switch when it is flipped
                     */
                    flip: true;
                  }
                | {
                    expectType: "teleporter";
                    targets?: string[];
                    leftState: {
                      toRoom: string;
                      toItem: string;
                    };
                    rightState: {
                      toRoom: string;
                      toItem: string;
                    };
                  }
              )[];
            }
          | {
              /**
               * disabled buttons can't be pressed until a controller enables them
               */
              disabled?: false | true;
              type: "in-store";
              action: "nextSpritesheetName";
            };
      }
    | {
        type: "charles";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          activated?: false | true;
        };
      }
    | {
        type: "conveyor";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              /**
               * speed multiplier — undefined is treated as 1 (original game speed)
               */
              speed?: number;
              disabled?: false | true;
              disappearing?: {
                on: "stand";
              };
              direction: "away" | "towards";
              times?: {
                y?: number;
              };
            }
          | {
              /**
               * speed multiplier — undefined is treated as 1 (original game speed)
               */
              speed?: number;
              disabled?: false | true;
              disappearing?: {
                on: "stand";
              };
              direction: "left" | "right";
              times?: {
                x?: number;
              };
            };
      }
    | {
        type: "deadlyBlock";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
          style: "toaster" | "volcano";
          disabled?: false | true;
        };
      }
    | {
        type: "door";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          toRoom: "$$final" | string;
          /**
           * the id of the door in the destination room. This usually does not need to be given
           * since the game can choose the door facing the right way from the destination room.
           * only give this if there are multiple doors in the same direction between the two
           * rooms
           */
          toDoor?: string;
          direction: "away" | "left" | "right" | "towards";
          meta?: {
            toSubRoom?: string;
          };
        };
      }
    | {
        type: "emitter";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          /**
           * what does this emitter emit? Could be (potentially) any free item. Can
           * also cycle through several recipes in order, or choose between them
           * pseudo-randomly
           */
          emits:
            | {
                type: "ball";
                config: Record<string, any>;
              }
            | {
                type: "charles";
                config: {
                  activated?: false | true;
                };
              }
            | {
                type: "cyclic";
                /**
                 * recipes emitted in order, starting again from the first after the last
                 */
                cycle: [
                  (
                    | {
                        type: "ball";
                        config: Record<string, any>;
                      }
                    | {
                        type: "charles";
                        config: {
                          activated?: false | true;
                        };
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction?:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "floatingText";
                        config: {
                          /**
                           * the lines of text to display, each rendered as a separate row
                           */
                          textLines: [string, ...string[]];
                          /**
                           * the room time when this floating text starts; used to calculate the rise animation age.
                           * if not given, will start right away at time zero.
                           * if given, will delay starting until this time
                           */
                          appearanceRoomTime?: number;
                          /**
                           * if true, lines oscillate horizontally as they rise
                           */
                          sway?: false | true;
                        };
                      }
                    | {
                        type: "monster";
                        config:
                          | {
                              which: "bubbleRobot";
                              movement: "patrol-randomly-xy8";
                              activated: "off" | "on";
                            }
                          | {
                              which: "computerBot";
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "cyberman";
                              activated:
                                | "after-player-near"
                                | "off"
                                | "on"
                                | {
                                    type: "after-player-near";
                                    wakeIfNearRadius: number;
                                  };
                              movement: "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            }
                          | {
                              which: "dalek";
                              movement: "patrol-randomly-diagonal";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephant";
                              movement: "patrol-randomly-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephantHead";
                              movement: "turn-to-player";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperor";
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperorsGuardian";
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "helicopterBug";
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "homingBot";
                              movement: "towards-tripped-on-axis-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "monkey";
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "skiHead";
                              activated: "off" | "on";
                              movement: "back-forth" | "clockwise" | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                            }
                          | {
                              which: "turtle";
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            };
                      }
                    | {
                        type: "moveableDeadly";
                        config: {
                          style: "deadFish";
                        };
                      }
                    | {
                        type: "movingPlatform";
                        config: {
                          movement:
                            | "back-forth"
                            | "clockwise"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius: number;
                              };
                          activated: "off" | "on-stand" | "on";
                          startDirection: "away" | "left" | "right" | "towards";
                        };
                      }
                    | {
                        type: "pickup";
                        config:
                          | {
                              gives: "crown";
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            }
                          | {
                              gives: "scroll";
                              source: "inline";
                              markdown: [string, ...string[]] | string;
                            }
                          | {
                              gives: "scroll";
                              source: "manual";
                              page:
                                | "bag"
                                | "blacktooth"
                                | "bookWorld"
                                | "conveyorBelts"
                                | "credits"
                                | "crowns"
                                | "cuddlyStuffedWhiteRabbits"
                                | "doughnuts"
                                | "egyptus"
                                | "head"
                                | "heels"
                                | "hintsAndTips"
                                | "historyOfTheBlacktoothEmpire"
                                | "hooter"
                                | "hushPuppies"
                                | "installNative"
                                | "installPwa"
                                | "penitentiary"
                                | "reincarnationFish"
                                | "safari"
                                | "springs"
                                | "switches"
                                | "swopKey"
                                | "teleportBack"
                                | "teleports"
                                | "theEmperorsGuardian"
                                | "theGame";
                            }
                          | {
                              gives:
                                | "bag"
                                | "doughnuts"
                                | "extra-life"
                                | "fast"
                                | "hooter"
                                | "jumps"
                                | "reincarnation"
                                | "shield";
                            };
                      }
                    | {
                        type: "portableBlock";
                        config: {
                          style: "cube" | "drum" | "sticks";
                        };
                      }
                    | {
                        type: "portableTeleporter";
                        config: {
                          times?: {
                            x?: number;
                            y?: number;
                            z?: number;
                          };
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          activatedIfPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                          /**
                           * an item in the destination room this teleporter should go to - the
                           * player will be moved to atop this item
                           *
                           * If not given, will find the (only teleporter) in the destination room
                           *
                           * note: not RoomItemId because that is the ids of items in *this* room, but this
                           * is pointing to another room
                           */
                          toItemId?: string;
                          /**
                           * note that if the other room contains exactly one teleporter, we need not
                           * give the position or the item.
                           */
                          toRoom?: string;
                        };
                      }
                    | {
                        type: "pushableBlock";
                        config: Record<string, any>;
                      }
                    | {
                        type: "sceneryCrown";
                        config: {
                          planet:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                        };
                      }
                    | {
                        type: "sceneryPlayer";
                        config: {
                          which: "head" | "headOverHeels" | "heels";
                          startDirection:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "slidingBlock";
                        config: {
                          style: "book" | "puck";
                        };
                      }
                    | {
                        type: "slidingDeadly";
                        config: {
                          style: "spikyBall";
                          startingPhase: 1 | 2;
                        };
                      }
                    | {
                        type: "spring";
                        config: Record<string, any>;
                      }
                  ),
                  ...(
                    | {
                        type: "ball";
                        config: Record<string, any>;
                      }
                    | {
                        type: "charles";
                        config: {
                          activated?: false | true;
                        };
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction?:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "floatingText";
                        config: {
                          /**
                           * the lines of text to display, each rendered as a separate row
                           */
                          textLines: [string, ...string[]];
                          /**
                           * the room time when this floating text starts; used to calculate the rise animation age.
                           * if not given, will start right away at time zero.
                           * if given, will delay starting until this time
                           */
                          appearanceRoomTime?: number;
                          /**
                           * if true, lines oscillate horizontally as they rise
                           */
                          sway?: false | true;
                        };
                      }
                    | {
                        type: "monster";
                        config:
                          | {
                              which: "bubbleRobot";
                              movement: "patrol-randomly-xy8";
                              activated: "off" | "on";
                            }
                          | {
                              which: "computerBot";
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "cyberman";
                              activated:
                                | "after-player-near"
                                | "off"
                                | "on"
                                | {
                                    type: "after-player-near";
                                    wakeIfNearRadius: number;
                                  };
                              movement: "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            }
                          | {
                              which: "dalek";
                              movement: "patrol-randomly-diagonal";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephant";
                              movement: "patrol-randomly-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephantHead";
                              movement: "turn-to-player";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperor";
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperorsGuardian";
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "helicopterBug";
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "homingBot";
                              movement: "towards-tripped-on-axis-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "monkey";
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "skiHead";
                              activated: "off" | "on";
                              movement: "back-forth" | "clockwise" | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                            }
                          | {
                              which: "turtle";
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            };
                      }
                    | {
                        type: "moveableDeadly";
                        config: {
                          style: "deadFish";
                        };
                      }
                    | {
                        type: "movingPlatform";
                        config: {
                          movement:
                            | "back-forth"
                            | "clockwise"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius: number;
                              };
                          activated: "off" | "on-stand" | "on";
                          startDirection: "away" | "left" | "right" | "towards";
                        };
                      }
                    | {
                        type: "pickup";
                        config:
                          | {
                              gives: "crown";
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            }
                          | {
                              gives: "scroll";
                              source: "inline";
                              markdown: [string, ...string[]] | string;
                            }
                          | {
                              gives: "scroll";
                              source: "manual";
                              page:
                                | "bag"
                                | "blacktooth"
                                | "bookWorld"
                                | "conveyorBelts"
                                | "credits"
                                | "crowns"
                                | "cuddlyStuffedWhiteRabbits"
                                | "doughnuts"
                                | "egyptus"
                                | "head"
                                | "heels"
                                | "hintsAndTips"
                                | "historyOfTheBlacktoothEmpire"
                                | "hooter"
                                | "hushPuppies"
                                | "installNative"
                                | "installPwa"
                                | "penitentiary"
                                | "reincarnationFish"
                                | "safari"
                                | "springs"
                                | "switches"
                                | "swopKey"
                                | "teleportBack"
                                | "teleports"
                                | "theEmperorsGuardian"
                                | "theGame";
                            }
                          | {
                              gives:
                                | "bag"
                                | "doughnuts"
                                | "extra-life"
                                | "fast"
                                | "hooter"
                                | "jumps"
                                | "reincarnation"
                                | "shield";
                            };
                      }
                    | {
                        type: "portableBlock";
                        config: {
                          style: "cube" | "drum" | "sticks";
                        };
                      }
                    | {
                        type: "portableTeleporter";
                        config: {
                          times?: {
                            x?: number;
                            y?: number;
                            z?: number;
                          };
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          activatedIfPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                          /**
                           * an item in the destination room this teleporter should go to - the
                           * player will be moved to atop this item
                           *
                           * If not given, will find the (only teleporter) in the destination room
                           *
                           * note: not RoomItemId because that is the ids of items in *this* room, but this
                           * is pointing to another room
                           */
                          toItemId?: string;
                          /**
                           * note that if the other room contains exactly one teleporter, we need not
                           * give the position or the item.
                           */
                          toRoom?: string;
                        };
                      }
                    | {
                        type: "pushableBlock";
                        config: Record<string, any>;
                      }
                    | {
                        type: "sceneryCrown";
                        config: {
                          planet:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                        };
                      }
                    | {
                        type: "sceneryPlayer";
                        config: {
                          which: "head" | "headOverHeels" | "heels";
                          startDirection:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "slidingBlock";
                        config: {
                          style: "book" | "puck";
                        };
                      }
                    | {
                        type: "slidingDeadly";
                        config: {
                          style: "spikyBall";
                          startingPhase: 1 | 2;
                        };
                      }
                    | {
                        type: "spring";
                        config: Record<string, any>;
                      }
                  )[],
                ];
              }
            | {
                type: "firedDoughnut";
                config: {
                  direction?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight";
                };
              }
            | {
                type: "floatingText";
                config: {
                  /**
                   * the lines of text to display, each rendered as a separate row
                   */
                  textLines: [string, ...string[]];
                  /**
                   * the room time when this floating text starts; used to calculate the rise animation age.
                   * if not given, will start right away at time zero.
                   * if given, will delay starting until this time
                   */
                  appearanceRoomTime?: number;
                  /**
                   * if true, lines oscillate horizontally as they rise
                   */
                  sway?: false | true;
                };
              }
            | {
                type: "monster";
                config:
                  | {
                      which: "bubbleRobot";
                      movement: "patrol-randomly-xy8";
                      activated: "off" | "on";
                    }
                  | {
                      which: "computerBot";
                      movement:
                        | "patrol-randomly-xy4-and-reverse"
                        | "towards-on-shortest-axis-xy4";
                      startDirection: "away" | "left" | "right" | "towards";
                      activated: "off" | "on";
                    }
                  | {
                      which: "cyberman";
                      activated:
                        | "after-player-near"
                        | "off"
                        | "on"
                        | {
                            type: "after-player-near";
                            wakeIfNearRadius: number;
                          };
                      movement: "towards-on-shortest-axis-xy4";
                      startDirection: "away" | "left" | "right" | "towards";
                    }
                  | {
                      which: "dalek";
                      movement: "patrol-randomly-diagonal";
                      activated: "off" | "on";
                    }
                  | {
                      which: "elephant";
                      movement: "patrol-randomly-xy4";
                      activated: "off" | "on";
                    }
                  | {
                      which: "elephantHead";
                      movement: "turn-to-player";
                      startDirection: "away" | "left" | "right" | "towards";
                      activated: "off" | "on";
                    }
                  | {
                      which: "emperor";
                      movement:
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius: number;
                          };
                      activated: "off" | "on";
                    }
                  | {
                      which: "emperorsGuardian";
                      movement:
                        | "towards-analogue-unless-planet-crowns"
                        | {
                            type: "towards-analogue-unless-planet-crowns";
                            walkTowardsRadius: number;
                          };
                      activated: "off" | "on";
                    }
                  | {
                      which: "helicopterBug";
                      movement:
                        | "patrol-randomly-xy8"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius: number;
                          };
                      activated: "off" | "on";
                    }
                  | {
                      which: "homingBot";
                      movement: "towards-tripped-on-axis-xy4";
                      activated: "off" | "on";
                    }
                  | {
                      which: "monkey";
                      movement:
                        "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                      startDirection: "away" | "left" | "right" | "towards";
                      activated: "off" | "on";
                    }
                  | {
                      which: "skiHead";
                      activated: "off" | "on";
                      movement: "back-forth" | "clockwise" | "forwards";
                      startDirection: "away" | "left" | "right" | "towards";
                      style: "greenAndPink" | "starsAndStripes";
                    }
                  | {
                      which: "turtle";
                      movement:
                        | "anticlockwise"
                        | "back-forth"
                        | "clockwise"
                        | "forwards";
                      startDirection: "away" | "left" | "right" | "towards";
                      activated: "off" | "on";
                    };
              }
            | {
                type: "moveableDeadly";
                config: {
                  style: "deadFish";
                };
              }
            | {
                type: "movingPlatform";
                config: {
                  movement:
                    | "back-forth"
                    | "clockwise"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius: number;
                      };
                  activated: "off" | "on-stand" | "on";
                  startDirection: "away" | "left" | "right" | "towards";
                };
              }
            | {
                type: "pickup";
                config:
                  | {
                      gives: "crown";
                      planet:
                        | "blacktooth"
                        | "bookworld"
                        | "egyptus"
                        | "penitentiary"
                        | "safari";
                    }
                  | {
                      gives: "scroll";
                      source: "inline";
                      markdown: [string, ...string[]] | string;
                    }
                  | {
                      gives: "scroll";
                      source: "manual";
                      page:
                        | "bag"
                        | "blacktooth"
                        | "bookWorld"
                        | "conveyorBelts"
                        | "credits"
                        | "crowns"
                        | "cuddlyStuffedWhiteRabbits"
                        | "doughnuts"
                        | "egyptus"
                        | "head"
                        | "heels"
                        | "hintsAndTips"
                        | "historyOfTheBlacktoothEmpire"
                        | "hooter"
                        | "hushPuppies"
                        | "installNative"
                        | "installPwa"
                        | "penitentiary"
                        | "reincarnationFish"
                        | "safari"
                        | "springs"
                        | "switches"
                        | "swopKey"
                        | "teleportBack"
                        | "teleports"
                        | "theEmperorsGuardian"
                        | "theGame";
                    }
                  | {
                      gives:
                        | "bag"
                        | "doughnuts"
                        | "extra-life"
                        | "fast"
                        | "hooter"
                        | "jumps"
                        | "reincarnation"
                        | "shield";
                    };
              }
            | {
                type: "portableBlock";
                config: {
                  style: "cube" | "drum" | "sticks";
                };
              }
            | {
                type: "portableTeleporter";
                config: {
                  times?: {
                    x?: number;
                    y?: number;
                    z?: number;
                  };
                  /**
                   * the teleporter only works once this planet has been liberated (its crown
                   * collected); always works when not given
                   */
                  activatedIfPlanetLiberated?:
                    | "blacktooth"
                    | "bookworld"
                    | "egyptus"
                    | "penitentiary"
                    | "safari";
                  /**
                   * an item in the destination room this teleporter should go to - the
                   * player will be moved to atop this item
                   *
                   * If not given, will find the (only teleporter) in the destination room
                   *
                   * note: not RoomItemId because that is the ids of items in *this* room, but this
                   * is pointing to another room
                   */
                  toItemId?: string;
                  /**
                   * note that if the other room contains exactly one teleporter, we need not
                   * give the position or the item.
                   */
                  toRoom?: string;
                };
              }
            | {
                type: "probabilistic";
                /**
                 * one of these is chosen at random for each emission, pseudo-randomly from
                 * the emitter's hash and the room time, so the same emission at the same
                 * time in the same room always chooses the same recipe
                 */
                choices: [
                  {
                    emits:
                      | {
                          type: "ball";
                          config: Record<string, never>;
                        }
                      | {
                          type: "charles";
                          config: {
                            activated?: false | true;
                          };
                        }
                      | {
                          type: "firedDoughnut";
                          config: {
                            direction?:
                              | "away"
                              | "awayLeft"
                              | "awayRight"
                              | "left"
                              | "right"
                              | "towards"
                              | "towardsLeft"
                              | "towardsRight";
                          };
                        }
                      | {
                          type: "head";
                          config: Record<string, never>;
                        }
                      | {
                          type: "headOverHeels";
                          config: Record<string, never>;
                        }
                      | {
                          type: "heels";
                          config: Record<string, never>;
                        }
                      | {
                          type: "monster";
                          config:
                            | {
                                which: "bubbleRobot";
                                movement: "patrol-randomly-xy8";
                                activated: "off" | "on";
                              }
                            | {
                                which: "computerBot";
                                movement:
                                  | "patrol-randomly-xy4-and-reverse"
                                  | "towards-on-shortest-axis-xy4";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              }
                            | {
                                which: "cyberman";
                                activated:
                                  | "after-player-near"
                                  | "off"
                                  | "on"
                                  | {
                                      type: "after-player-near";
                                      wakeIfNearRadius: number;
                                    };
                                movement: "towards-on-shortest-axis-xy4";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                              }
                            | {
                                which: "dalek";
                                movement: "patrol-randomly-diagonal";
                                activated: "off" | "on";
                              }
                            | {
                                which: "elephant";
                                movement: "patrol-randomly-xy4";
                                activated: "off" | "on";
                              }
                            | {
                                which: "elephantHead";
                                movement: "turn-to-player";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              }
                            | {
                                which: "emperor";
                                movement:
                                  | "towards-analogue"
                                  | {
                                      type: "towards-analogue";
                                      walkTowardsRadius: number;
                                    };
                                activated: "off" | "on";
                              }
                            | {
                                which: "emperorsGuardian";
                                movement:
                                  | "towards-analogue-unless-planet-crowns"
                                  | {
                                      type: "towards-analogue-unless-planet-crowns";
                                      walkTowardsRadius: number;
                                    };
                                activated: "off" | "on";
                              }
                            | {
                                which: "helicopterBug";
                                movement:
                                  | "patrol-randomly-xy8"
                                  | "towards-analogue"
                                  | {
                                      type: "towards-analogue";
                                      walkTowardsRadius: number;
                                    };
                                activated: "off" | "on";
                              }
                            | {
                                which: "homingBot";
                                movement: "towards-tripped-on-axis-xy4";
                                activated: "off" | "on";
                              }
                            | {
                                which: "monkey";
                                movement:
                                  | "patrol-randomly-xy4"
                                  | "towards-on-shortest-axis-xy4";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              }
                            | {
                                which: "skiHead";
                                activated: "off" | "on";
                                movement:
                                  "back-forth" | "clockwise" | "forwards";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                style: "greenAndPink" | "starsAndStripes";
                              }
                            | {
                                which: "turtle";
                                movement:
                                  | "anticlockwise"
                                  | "back-forth"
                                  | "clockwise"
                                  | "forwards";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              };
                        }
                      | {
                          type: "moveableDeadly";
                          config: {
                            style: "deadFish";
                          };
                        }
                      | {
                          type: "movingPlatform";
                          config: {
                            movement:
                              | "back-forth"
                              | "clockwise"
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius: number;
                                };
                            activated: "off" | "on-stand" | "on";
                            startDirection:
                              "away" | "left" | "right" | "towards";
                          };
                        }
                      | {
                          type: "pickup";
                          config:
                            | {
                                gives: "crown";
                                planet:
                                  | "blacktooth"
                                  | "bookworld"
                                  | "egyptus"
                                  | "penitentiary"
                                  | "safari";
                              }
                            | {
                                gives: "scroll";
                                source: "inline";
                                markdown: [string, ...string[]] | string;
                              }
                            | {
                                gives: "scroll";
                                source: "manual";
                                page:
                                  | "bag"
                                  | "blacktooth"
                                  | "bookWorld"
                                  | "conveyorBelts"
                                  | "credits"
                                  | "crowns"
                                  | "cuddlyStuffedWhiteRabbits"
                                  | "doughnuts"
                                  | "egyptus"
                                  | "head"
                                  | "heels"
                                  | "hintsAndTips"
                                  | "historyOfTheBlacktoothEmpire"
                                  | "hooter"
                                  | "hushPuppies"
                                  | "installNative"
                                  | "installPwa"
                                  | "penitentiary"
                                  | "reincarnationFish"
                                  | "safari"
                                  | "springs"
                                  | "switches"
                                  | "swopKey"
                                  | "teleportBack"
                                  | "teleports"
                                  | "theEmperorsGuardian"
                                  | "theGame";
                              }
                            | {
                                gives:
                                  | "bag"
                                  | "doughnuts"
                                  | "extra-life"
                                  | "fast"
                                  | "hooter"
                                  | "jumps"
                                  | "reincarnation"
                                  | "shield";
                              };
                        }
                      | {
                          type: "portableBlock";
                          config: {
                            style: "cube" | "drum" | "sticks";
                          };
                        }
                      | {
                          type: "portableTeleporter";
                          config: {
                            times?: {
                              x?: number;
                              y?: number;
                              z?: number;
                            };
                            /**
                             * the teleporter only works once this planet has been liberated (its crown
                             * collected); always works when not given
                             */
                            activatedIfPlanetLiberated?:
                              | "blacktooth"
                              | "bookworld"
                              | "egyptus"
                              | "penitentiary"
                              | "safari";
                            /**
                             * an item in the destination room this teleporter should go to - the
                             * player will be moved to atop this item
                             *
                             * If not given, will find the (only teleporter) in the destination room
                             *
                             * note: not RoomItemId because that is the ids of items in *this* room, but this
                             * is pointing to another room
                             */
                            toItemId?: string;
                            /**
                             * note that if the other room contains exactly one teleporter, we need not
                             * give the position or the item.
                             */
                            toRoom?: "$$final" | string;
                          };
                        }
                      | {
                          type: "pushableBlock";
                          config: Record<string, never>;
                        }
                      | {
                          type: "sceneryCrown";
                          config: {
                            planet:
                              | "blacktooth"
                              | "bookworld"
                              | "egyptus"
                              | "penitentiary"
                              | "safari";
                          };
                        }
                      | {
                          type: "sceneryPlayer";
                          config: {
                            which: "head" | "headOverHeels" | "heels";
                            startDirection:
                              | "away"
                              | "awayLeft"
                              | "awayRight"
                              | "left"
                              | "right"
                              | "towards"
                              | "towardsLeft"
                              | "towardsRight";
                          };
                        }
                      | {
                          type: "slidingBlock";
                          config: {
                            style: "book" | "puck";
                          };
                        }
                      | {
                          type: "slidingDeadly";
                          config: {
                            style: "spikyBall";
                            startingPhase: 1 | 2;
                          };
                        }
                      | {
                          type: "spring";
                          config: Record<string, never>;
                        };
                    /**
                     * relative chance of this recipe being chosen. Weights are relative to each
                     * other, so they need not add up to anything. 0 is allowed, but if every
                     * weight is 0 the recipes are chosen with equal probability.
                     * undefined is treated as 1
                     */
                    probabilityWeight?: number;
                  },
                  ...{
                    emits:
                      | {
                          type: "ball";
                          config: Record<string, never>;
                        }
                      | {
                          type: "charles";
                          config: {
                            activated?: false | true;
                          };
                        }
                      | {
                          type: "firedDoughnut";
                          config: {
                            direction?:
                              | "away"
                              | "awayLeft"
                              | "awayRight"
                              | "left"
                              | "right"
                              | "towards"
                              | "towardsLeft"
                              | "towardsRight";
                          };
                        }
                      | {
                          type: "head";
                          config: Record<string, never>;
                        }
                      | {
                          type: "headOverHeels";
                          config: Record<string, never>;
                        }
                      | {
                          type: "heels";
                          config: Record<string, never>;
                        }
                      | {
                          type: "monster";
                          config:
                            | {
                                which: "bubbleRobot";
                                movement: "patrol-randomly-xy8";
                                activated: "off" | "on";
                              }
                            | {
                                which: "computerBot";
                                movement:
                                  | "patrol-randomly-xy4-and-reverse"
                                  | "towards-on-shortest-axis-xy4";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              }
                            | {
                                which: "cyberman";
                                activated:
                                  | "after-player-near"
                                  | "off"
                                  | "on"
                                  | {
                                      type: "after-player-near";
                                      wakeIfNearRadius: number;
                                    };
                                movement: "towards-on-shortest-axis-xy4";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                              }
                            | {
                                which: "dalek";
                                movement: "patrol-randomly-diagonal";
                                activated: "off" | "on";
                              }
                            | {
                                which: "elephant";
                                movement: "patrol-randomly-xy4";
                                activated: "off" | "on";
                              }
                            | {
                                which: "elephantHead";
                                movement: "turn-to-player";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              }
                            | {
                                which: "emperor";
                                movement:
                                  | "towards-analogue"
                                  | {
                                      type: "towards-analogue";
                                      walkTowardsRadius: number;
                                    };
                                activated: "off" | "on";
                              }
                            | {
                                which: "emperorsGuardian";
                                movement:
                                  | "towards-analogue-unless-planet-crowns"
                                  | {
                                      type: "towards-analogue-unless-planet-crowns";
                                      walkTowardsRadius: number;
                                    };
                                activated: "off" | "on";
                              }
                            | {
                                which: "helicopterBug";
                                movement:
                                  | "patrol-randomly-xy8"
                                  | "towards-analogue"
                                  | {
                                      type: "towards-analogue";
                                      walkTowardsRadius: number;
                                    };
                                activated: "off" | "on";
                              }
                            | {
                                which: "homingBot";
                                movement: "towards-tripped-on-axis-xy4";
                                activated: "off" | "on";
                              }
                            | {
                                which: "monkey";
                                movement:
                                  | "patrol-randomly-xy4"
                                  | "towards-on-shortest-axis-xy4";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              }
                            | {
                                which: "skiHead";
                                activated: "off" | "on";
                                movement:
                                  "back-forth" | "clockwise" | "forwards";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                style: "greenAndPink" | "starsAndStripes";
                              }
                            | {
                                which: "turtle";
                                movement:
                                  | "anticlockwise"
                                  | "back-forth"
                                  | "clockwise"
                                  | "forwards";
                                startDirection:
                                  "away" | "left" | "right" | "towards";
                                activated: "off" | "on";
                              };
                        }
                      | {
                          type: "moveableDeadly";
                          config: {
                            style: "deadFish";
                          };
                        }
                      | {
                          type: "movingPlatform";
                          config: {
                            movement:
                              | "back-forth"
                              | "clockwise"
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius: number;
                                };
                            activated: "off" | "on-stand" | "on";
                            startDirection:
                              "away" | "left" | "right" | "towards";
                          };
                        }
                      | {
                          type: "pickup";
                          config:
                            | {
                                gives: "crown";
                                planet:
                                  | "blacktooth"
                                  | "bookworld"
                                  | "egyptus"
                                  | "penitentiary"
                                  | "safari";
                              }
                            | {
                                gives: "scroll";
                                source: "inline";
                                markdown: [string, ...string[]] | string;
                              }
                            | {
                                gives: "scroll";
                                source: "manual";
                                page:
                                  | "bag"
                                  | "blacktooth"
                                  | "bookWorld"
                                  | "conveyorBelts"
                                  | "credits"
                                  | "crowns"
                                  | "cuddlyStuffedWhiteRabbits"
                                  | "doughnuts"
                                  | "egyptus"
                                  | "head"
                                  | "heels"
                                  | "hintsAndTips"
                                  | "historyOfTheBlacktoothEmpire"
                                  | "hooter"
                                  | "hushPuppies"
                                  | "installNative"
                                  | "installPwa"
                                  | "penitentiary"
                                  | "reincarnationFish"
                                  | "safari"
                                  | "springs"
                                  | "switches"
                                  | "swopKey"
                                  | "teleportBack"
                                  | "teleports"
                                  | "theEmperorsGuardian"
                                  | "theGame";
                              }
                            | {
                                gives:
                                  | "bag"
                                  | "doughnuts"
                                  | "extra-life"
                                  | "fast"
                                  | "hooter"
                                  | "jumps"
                                  | "reincarnation"
                                  | "shield";
                              };
                        }
                      | {
                          type: "portableBlock";
                          config: {
                            style: "cube" | "drum" | "sticks";
                          };
                        }
                      | {
                          type: "portableTeleporter";
                          config: {
                            times?: {
                              x?: number;
                              y?: number;
                              z?: number;
                            };
                            /**
                             * the teleporter only works once this planet has been liberated (its crown
                             * collected); always works when not given
                             */
                            activatedIfPlanetLiberated?:
                              | "blacktooth"
                              | "bookworld"
                              | "egyptus"
                              | "penitentiary"
                              | "safari";
                            /**
                             * an item in the destination room this teleporter should go to - the
                             * player will be moved to atop this item
                             *
                             * If not given, will find the (only teleporter) in the destination room
                             *
                             * note: not RoomItemId because that is the ids of items in *this* room, but this
                             * is pointing to another room
                             */
                            toItemId?: string;
                            /**
                             * note that if the other room contains exactly one teleporter, we need not
                             * give the position or the item.
                             */
                            toRoom?: "$$final" | string;
                          };
                        }
                      | {
                          type: "pushableBlock";
                          config: Record<string, never>;
                        }
                      | {
                          type: "sceneryCrown";
                          config: {
                            planet:
                              | "blacktooth"
                              | "bookworld"
                              | "egyptus"
                              | "penitentiary"
                              | "safari";
                          };
                        }
                      | {
                          type: "sceneryPlayer";
                          config: {
                            which: "head" | "headOverHeels" | "heels";
                            startDirection:
                              | "away"
                              | "awayLeft"
                              | "awayRight"
                              | "left"
                              | "right"
                              | "towards"
                              | "towardsLeft"
                              | "towardsRight";
                          };
                        }
                      | {
                          type: "slidingBlock";
                          config: {
                            style: "book" | "puck";
                          };
                        }
                      | {
                          type: "slidingDeadly";
                          config: {
                            style: "spikyBall";
                            startingPhase: 1 | 2;
                          };
                        }
                      | {
                          type: "spring";
                          config: Record<string, never>;
                        };
                    /**
                     * relative chance of this recipe being chosen. Weights are relative to each
                     * other, so they need not add up to anything. 0 is allowed, but if every
                     * weight is 0 the recipes are chosen with equal probability.
                     * undefined is treated as 1
                     */
                    probabilityWeight?: number;
                  }[],
                ];
              }
            | {
                type: "pushableBlock";
                config: Record<string, any>;
              }
            | {
                type: "sceneryCrown";
                config: {
                  planet:
                    | "blacktooth"
                    | "bookworld"
                    | "egyptus"
                    | "penitentiary"
                    | "safari";
                };
              }
            | {
                type: "sceneryPlayer";
                config: {
                  which: "head" | "headOverHeels" | "heels";
                  startDirection:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight";
                };
              }
            | {
                type: "slidingBlock";
                config: {
                  style: "book" | "puck";
                };
              }
            | {
                type: "slidingDeadly";
                config: {
                  style: "spikyBall";
                  startingPhase: 1 | 2;
                };
              }
            | {
                type: "spring";
                config: Record<string, any>;
              };
          /**
           * how long between emissions?
           */
          period: number;
          /**
           * how long to delay until the first emitting?
           * after this time the first emit will happen, then all others will
           * continue at the period interval.
           * undefined is treated the same as 0
           */
          delay?: number;
          /**
           * how many total should this emitter emit? Null for no limit
           */
          maximum: null | number;
          /**
           * How many items emitted from this emitter can be in the room at once?
           * If undefined, no limit. If already this many items in the room, the
           * items will have to be removed from the room before more can be emitted
           * (for example, collecting an emitted pickup)
           */
          maximumAtOnce?: number;
          /**
           * size of the emitter's collision volume in blocks; one block if undefined.
           * Items are emitted centred on it in x and y, standing on its base
           */
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
          /**
           * if true, only emits while the currently selected player overlaps the emitter's bounds; timing resets on each entry
           */
          whenPlayerInside?: false | true;
          /**
           * offset in blocks applied to the emission position
           */
          offset?: {
            x?: number;
            y?: number;
            z?: number;
          };
          /**
           * The sound to play on emit, undefined to use the default sound, or null for no sound
           */
          sound?:
            | "activate"
            | "ballHit"
            | "blacktooth"
            | "bookworld"
            | "bubbleRobotLoop"
            | "buttonOff"
            | "buttonOn"
            | "carry"
            | "collectedItem"
            | "collectedRabbit"
            | "conveyorEnd"
            | "conveyorLoop"
            | "conveyorStart"
            | "crownSparkle"
            | "deactivate"
            | "destroy"
            | "detect"
            | "door"
            | "doughnutSplat"
            | "drum"
            | "egyptus"
            | "elephantHoot"
            | "emit"
            | "fall"
            | "fanfare"
            | "glassClink"
            | "glide"
            | "glitchRobot"
            | "headAccent"
            | "headJumping"
            | "headJumpStart"
            | "headOverHeelsAccent"
            | "headWalk"
            | "heavyScrape"
            | "heelsAccent"
            | "heelsJumping"
            | "heelsJumpStart"
            | "heelsWalk"
            | "helicopter"
            | "hooter"
            | "hushPuppyVanish"
            | "iceSlide"
            | "intro"
            | "jetpackLoop"
            | "jetpackTurnaround"
            | "loop"
            | "lowerSmallMotorLoop"
            | "lowHum"
            | "market"
            | "menuSofter"
            | "metalClang"
            | "mojoLoop"
            | "mojoTurn"
            | "monkeyTurn"
            | "moonbase"
            | "moonbaseDoor"
            | "penitentiary"
            | "robotWhirLoop"
            | "rollingBallLoop"
            | "safari"
            | "scrape"
            | "scrollOpen"
            | "servoLoop"
            | "servoStart"
            | "servoStop"
            | "setting0"
            | "setting1"
            | "setting2"
            | "setting3"
            | "softBump"
            | "springBoing"
            | "switchClick"
            | "teleportIn"
            | "teleportOut"
            | "teleportWarningSiren"
            | "toasterPopUp"
            | "toasterPushDown"
            | "uhOh"
            | "useItemFail"
            | null;
        };
      }
    | {
        type: "firedDoughnut";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          direction?:
            | "away"
            | "awayLeft"
            | "awayRight"
            | "left"
            | "right"
            | "towards"
            | "towardsLeft"
            | "towardsRight";
        };
      }
    | {
        type: "floatingText";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          /**
           * the lines of text to display, each rendered as a separate row
           */
          textLines: [string, ...string[]];
          /**
           * the room time when this floating text starts; used to calculate the rise animation age.
           * if not given, will start right away at time zero.
           * if given, will delay starting until this time
           */
          appearanceRoomTime?: number;
          /**
           * if true, lines oscillate horizontally as they rise
           */
          sway?: false | true;
        };
      }
    | {
        type: "floor";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              /**
               * the room has no floor, but it is included to draw the floor edge
               */
              floorType: "none";
              times?: {
                x?: number;
                y?: number;
              };
            }
          | {
              floorType: "deadly";
              times?: {
                x?: number;
                y?: number;
              };
            }
          | {
              floorType: "standable";
              scenery:
                | "blacktooth"
                | "bookworld"
                | "egyptus"
                | "jail"
                | "market"
                | "moonbase"
                | "penitentiary"
                | "safari";
              times?: {
                x?: number;
                y?: number;
              };
            };
      }
    | {
        type: "hushPuppy";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
        };
      }
    | {
        type: "joystick";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          /**
           * item ids of all the items (probably Charles) that this joystick controls.
           * if omitted, the joystick controls every charles in its room — which is
           * how the original game always behaved.
           */
          controls?: string[];
        };
      }
    | {
        type: "lamp";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          /**
           * the direction the lamp shines its light beam in, when activated
           */
          direction: "away" | "left" | "right" | "towards";
          /**
           * if the lamp starts activated (shining) when the room loads.
           * undefined is treated as true
           */
          activated?: false | true;
          /**
           * lamps can be stacked to double/triple height - a beam is then emitted
           * from every block of the stack
           */
          times?: {
            z: number;
          };
        };
      }
    | {
        type: "lift";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          top: number;
          bottom: number;
          /**
           * which way the lift starts going - defaults to 'up' if not given
           */
          startDirection?: "down" | "up";
        };
      }
    | {
        type: "mirror";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          /**
           * the initial orientation of the mirror's plane
           */
          orientation: "awayLeft" | "awayRight";
          /**
           * mirrors can be stacked to double/triple height - the whole stack is
           * one pane that flips together
           */
          times?: {
            z: number;
          };
        };
      }
    | {
        type: "monster";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              which: "bubbleRobot";
              movement: "patrol-randomly-xy8";
              activated: "off" | "on";
            }
          | {
              which: "computerBot";
              movement:
                | "patrol-randomly-xy4-and-reverse"
                | "towards-on-shortest-axis-xy4";
              startDirection: "away" | "left" | "right" | "towards";
              activated: "off" | "on";
            }
          | {
              which: "cyberman";
              activated:
                | "after-player-near"
                | "off"
                | "on"
                | {
                    type: "after-player-near";
                    wakeIfNearRadius: number;
                  };
              movement: "towards-on-shortest-axis-xy4";
              startDirection: "away" | "left" | "right" | "towards";
            }
          | {
              which: "dalek";
              movement: "patrol-randomly-diagonal";
              activated: "off" | "on";
            }
          | {
              which: "elephant";
              movement: "patrol-randomly-xy4";
              activated: "off" | "on";
            }
          | {
              which: "elephantHead";
              movement: "turn-to-player";
              startDirection: "away" | "left" | "right" | "towards";
              activated: "off" | "on";
            }
          | {
              which: "emperor";
              movement:
                | "towards-analogue"
                | {
                    type: "towards-analogue";
                    walkTowardsRadius: number;
                  };
              activated: "off" | "on";
            }
          | {
              which: "emperorsGuardian";
              movement:
                | "towards-analogue-unless-planet-crowns"
                | {
                    type: "towards-analogue-unless-planet-crowns";
                    walkTowardsRadius: number;
                  };
              activated: "off" | "on";
            }
          | {
              which: "helicopterBug";
              movement:
                | "patrol-randomly-xy8"
                | "towards-analogue"
                | {
                    type: "towards-analogue";
                    walkTowardsRadius: number;
                  };
              activated: "off" | "on";
            }
          | {
              which: "homingBot";
              movement: "towards-tripped-on-axis-xy4";
              activated: "off" | "on";
            }
          | {
              which: "monkey";
              movement: "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
              startDirection: "away" | "left" | "right" | "towards";
              activated: "off" | "on";
            }
          | {
              which: "skiHead";
              activated: "off" | "on";
              movement: "back-forth" | "clockwise" | "forwards";
              startDirection: "away" | "left" | "right" | "towards";
              style: "greenAndPink" | "starsAndStripes";
            }
          | {
              which: "turtle";
              movement:
                "anticlockwise" | "back-forth" | "clockwise" | "forwards";
              startDirection: "away" | "left" | "right" | "towards";
              activated: "off" | "on";
            };
      }
    | {
        type: "moveableDeadly";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          style: "deadFish";
        };
      }
    | {
        type: "movingPlatform";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement:
            | "back-forth"
            | "clockwise"
            | "towards-analogue"
            | {
                type: "towards-analogue";
                walkTowardsRadius: number;
              };
          activated: "off" | "on-stand" | "on";
          startDirection: "away" | "left" | "right" | "towards";
        };
      }
    | {
        type: "pickup";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              gives: "crown";
              planet:
                | "blacktooth"
                | "bookworld"
                | "egyptus"
                | "penitentiary"
                | "safari";
            }
          | {
              gives: "scroll";
              source: "inline";
              markdown: [string, ...string[]] | string;
            }
          | {
              gives: "scroll";
              source: "manual";
              page:
                | "bag"
                | "blacktooth"
                | "bookWorld"
                | "conveyorBelts"
                | "credits"
                | "crowns"
                | "cuddlyStuffedWhiteRabbits"
                | "doughnuts"
                | "egyptus"
                | "head"
                | "heels"
                | "hintsAndTips"
                | "historyOfTheBlacktoothEmpire"
                | "hooter"
                | "hushPuppies"
                | "installNative"
                | "installPwa"
                | "penitentiary"
                | "reincarnationFish"
                | "safari"
                | "springs"
                | "switches"
                | "swopKey"
                | "teleportBack"
                | "teleports"
                | "theEmperorsGuardian"
                | "theGame";
            }
          | {
              gives:
                | "bag"
                | "doughnuts"
                | "extra-life"
                | "fast"
                | "hooter"
                | "jumps"
                | "reincarnation"
                | "shield";
            };
      }
    | {
        type: "player";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          which: "head" | "headOverHeels" | "heels";
        };
      }
    | {
        type: "portableBlock";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          style: "cube" | "drum" | "sticks";
        };
      }
    | {
        type: "portableTeleporter";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
          /**
           * the teleporter only works once this planet has been liberated (its crown
           * collected); always works when not given
           */
          activatedIfPlanetLiberated?:
            "blacktooth" | "bookworld" | "egyptus" | "penitentiary" | "safari";
          /**
           * an item in the destination room this teleporter should go to - the
           * player will be moved to atop this item
           *
           * If not given, will find the (only teleporter) in the destination room
           *
           * note: not RoomItemId because that is the ids of items in *this* room, but this
           * is pointing to another room
           */
          toItemId?: string;
          /**
           * note that if the other room contains exactly one teleporter, we need not
           * give the position or the item.
           */
          toRoom?: "$$final" | string;
        };
      }
    | {
        type: "pushableBlock";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: Record<string, never>;
      }
    | {
        type: "sceneryCrown";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          planet:
            "blacktooth" | "bookworld" | "egyptus" | "penitentiary" | "safari";
        };
      }
    | {
        type: "sceneryPlayer";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          which: "head" | "headOverHeels" | "heels";
          startDirection:
            | "away"
            | "awayLeft"
            | "awayRight"
            | "left"
            | "right"
            | "towards"
            | "towardsLeft"
            | "towardsRight";
        };
      }
    | {
        type: "slidingBlock";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          style: "book" | "puck";
        };
      }
    | {
        type: "slidingDeadly";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          style: "spikyBall";
          startingPhase: 1 | 2;
        };
      }
    | {
        type: "spikes";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
        };
      }
    | {
        type: "spring";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: Record<string, never>;
      }
    | {
        type: "switch";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config:
          | {
              initialSetting: "left" | "right";
              /**
               * disabled switches can't be toggled until a controller enables them
               */
              disabled?: false | true;
              /**
               * this switch targets items in the room. This is the default, so
               * also used if undefined
               */
              type?: "in-room";
              modifies: (
                | {
                    expectType: "block";
                    targets?: string[];
                    /**
                     * if true, equivalent to leftState disappearing on stand, right state not disappearing
                     * if false, equivalent to leftState not disappearing, right state disappearing on stand
                     */
                    makesStable: boolean;
                  }
                | {
                    expectType: "block";
                    targets?: string[];
                    leftState: {
                      disappearing?: {
                        on: "stand";
                      };
                    };
                    rightState: {
                      disappearing?: null;
                    };
                  }
                | {
                    expectType: "button" | "switch" | "timer";
                    targets?: string[];
                    /**
                     * true is a shorthand for disabling in the left setting:
                     *   {leftState: {disabled: true}, rightState: {disabled: false}},
                     * false is a shorthand for disabling in the right setting:
                     *   {leftState: {disabled: false}, rightState: {disabled: true}},
                     */
                    disables?: false | true;
                    leftState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                    rightState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "charles";
                    targets?: string[];
                    /**
                     * true is a shorthand for charles bots that are activated by default:
                     *   {leftState: {activated: true}, rightState: {activated: false}},
                     * false is shorthand for charles bots that are deactivated by default:
                     *   {leftState: {activated: false}, rightState: {activated: true}},
                     */
                    activates?: false | true;
                    leftState?: {
                      activated?: false | true;
                    };
                    rightState?: {
                      activated?: false | true;
                    };
                  }
                | {
                    expectType: "conveyor";
                    targets?: string[];
                    /**
                     * true is a shorthand for conveyors that the switch enables
                     *   {leftState: {disabled: false}, rightState: {disabled: true}},
                     * false is a shorthand for conveyors that the switch disables
                     *   {leftState: {disabled: true}, rightState: {disabled: false}},
                     */
                    activates?: false | true;
                    /**
                     * true means the left setting reverses the conveyor (opposite of config direction),
                     * false means the right setting reverses it.
                     * "reverse" = set direction to the opposite of the item's config.direction.
                     */
                    reverses?: false | true;
                    leftState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    rightState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                  }
                | {
                    expectType: "deadlyBlock";
                    targets?: string[];
                    /**
                     * true is a shorthand for deadly blocks that start disabled:
                     *   {leftState: {disabled: true}, rightState: {disabled: false}},
                     * false is a shorthand for deadly blocks that start enabled:
                     *   {leftState: {disabled: false}, rightState: {disabled: true}},
                     */
                    disables?: false | true;
                    leftState?: {
                      disabled?: false | true;
                    };
                    rightState?: {
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "emitter";
                    targets?: string[];
                    leftState: {
                      lastEmittedAtRoomTime?: number;
                      quantityEmitted?: number;
                      playerInsideAtRoomTime?: number;
                      /**
                       * what does this emitter emit? Could be (potentially) any free item. Can
                       * also cycle through several recipes in order, or choose between them
                       * pseudo-randomly
                       */
                      emits?:
                        | {
                            type: "ball";
                            config: Record<string, any>;
                          }
                        | {
                            type: "charles";
                            config: {
                              activated?: false | true;
                            };
                          }
                        | {
                            type: "cyclic";
                            /**
                             * recipes emitted in order, starting again from the first after the last
                             */
                            cycle: [
                              (
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction?:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "floatingText";
                            config: {
                              /**
                               * the lines of text to display, each rendered as a separate row
                               */
                              textLines: [string, ...string[]];
                              /**
                               * the room time when this floating text starts; used to calculate the rise animation age.
                               * if not given, will start right away at time zero.
                               * if given, will delay starting until this time
                               */
                              appearanceRoomTime?: number;
                              /**
                               * if true, lines oscillate horizontally as they rise
                               */
                              sway?: false | true;
                            };
                          }
                        | {
                            type: "monster";
                            config:
                              | {
                                  which: "bubbleRobot";
                                  movement: "patrol-randomly-xy8";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "computerBot";
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "cyberman";
                                  activated:
                                    | "after-player-near"
                                    | "off"
                                    | "on"
                                    | {
                                        type: "after-player-near";
                                        wakeIfNearRadius: number;
                                      };
                                  movement: "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                }
                              | {
                                  which: "dalek";
                                  movement: "patrol-randomly-diagonal";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephant";
                                  movement: "patrol-randomly-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephantHead";
                                  movement: "turn-to-player";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperor";
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperorsGuardian";
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "helicopterBug";
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "homingBot";
                                  movement: "towards-tripped-on-axis-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "monkey";
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "skiHead";
                                  activated: "off" | "on";
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                }
                              | {
                                  which: "turtle";
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                };
                          }
                        | {
                            type: "moveableDeadly";
                            config: {
                              style: "deadFish";
                            };
                          }
                        | {
                            type: "movingPlatform";
                            config: {
                              movement:
                                | "back-forth"
                                | "clockwise"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on-stand" | "on";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            };
                          }
                        | {
                            type: "pickup";
                            config:
                              | {
                                  gives: "crown";
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                }
                              | {
                                  gives: "scroll";
                                  source: "inline";
                                  markdown: [string, ...string[]] | string;
                                }
                              | {
                                  gives: "scroll";
                                  source: "manual";
                                  page:
                                    | "bag"
                                    | "blacktooth"
                                    | "bookWorld"
                                    | "conveyorBelts"
                                    | "credits"
                                    | "crowns"
                                    | "cuddlyStuffedWhiteRabbits"
                                    | "doughnuts"
                                    | "egyptus"
                                    | "head"
                                    | "heels"
                                    | "hintsAndTips"
                                    | "historyOfTheBlacktoothEmpire"
                                    | "hooter"
                                    | "hushPuppies"
                                    | "installNative"
                                    | "installPwa"
                                    | "penitentiary"
                                    | "reincarnationFish"
                                    | "safari"
                                    | "springs"
                                    | "switches"
                                    | "swopKey"
                                    | "teleportBack"
                                    | "teleports"
                                    | "theEmperorsGuardian"
                                    | "theGame";
                                }
                              | {
                                  gives:
                                    | "bag"
                                    | "doughnuts"
                                    | "extra-life"
                                    | "fast"
                                    | "hooter"
                                    | "jumps"
                                    | "reincarnation"
                                    | "shield";
                                };
                          }
                        | {
                            type: "portableBlock";
                            config: {
                              style: "cube" | "drum" | "sticks";
                            };
                          }
                        | {
                            type: "portableTeleporter";
                            config: {
                              times?: {
                                x?: number;
                                y?: number;
                                z?: number;
                              };
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              activatedIfPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                              /**
                               * an item in the destination room this teleporter should go to - the
                               * player will be moved to atop this item
                               *
                               * If not given, will find the (only teleporter) in the destination room
                               *
                               * note: not RoomItemId because that is the ids of items in *this* room, but this
                               * is pointing to another room
                               */
                              toItemId?: string;
                              /**
                               * note that if the other room contains exactly one teleporter, we need not
                               * give the position or the item.
                               */
                              toRoom?: string;
                            };
                          }
                        | {
                            type: "probabilistic";
                            /**
                             * one of these is chosen at random for each emission, pseudo-randomly from
                             * the emitter's hash and the room time, so the same emission at the same
                             * time in the same room always chooses the same recipe
                             */
                            choices: [
                              {
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              },
                              ...{
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              }[],
                            ];
                          }
                        | {
                            type: "pushableBlock";
                            config: Record<string, any>;
                          }
                        | {
                            type: "sceneryCrown";
                            config: {
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            };
                          }
                        | {
                            type: "sceneryPlayer";
                            config: {
                              which: "head" | "headOverHeels" | "heels";
                              startDirection:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "slidingBlock";
                            config: {
                              style: "book" | "puck";
                            };
                          }
                        | {
                            type: "slidingDeadly";
                            config: {
                              style: "spikyBall";
                              startingPhase: 1 | 2;
                            };
                          }
                        | {
                            type: "spring";
                            config: Record<string, any>;
                          };
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how long to delay until the first emitting?
                       * after this time the first emit will happen, then all others will
                       * continue at the period interval.
                       * undefined is treated the same as 0
                       */
                      delay?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * How many items emitted from this emitter can be in the room at once?
                       * If undefined, no limit. If already this many items in the room, the
                       * items will have to be removed from the room before more can be emitted
                       * (for example, collecting an emitted pickup)
                       */
                      maximumAtOnce?: number;
                    };
                    rightState: {
                      lastEmittedAtRoomTime?: number;
                      quantityEmitted?: number;
                      playerInsideAtRoomTime?: number;
                      /**
                       * what does this emitter emit? Could be (potentially) any free item. Can
                       * also cycle through several recipes in order, or choose between them
                       * pseudo-randomly
                       */
                      emits?:
                        | {
                            type: "ball";
                            config: Record<string, any>;
                          }
                        | {
                            type: "charles";
                            config: {
                              activated?: false | true;
                            };
                          }
                        | {
                            type: "cyclic";
                            /**
                             * recipes emitted in order, starting again from the first after the last
                             */
                            cycle: [
                              (
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      activated?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction?:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "floatingText";
                                    config: {
                                      /**
                                       * the lines of text to display, each rendered as a separate row
                                       */
                                      textLines: [string, ...string[]];
                                      /**
                                       * the room time when this floating text starts; used to calculate the rise animation age.
                                       * if not given, will start right away at time zero.
                                       * if given, will delay starting until this time
                                       */
                                      appearanceRoomTime?: number;
                                      /**
                                       * if true, lines oscillate horizontally as they rise
                                       */
                                      sway?: false | true;
                                    };
                                  }
                                | {
                                    type: "monster";
                                    config:
                                      | {
                                          which: "bubbleRobot";
                                          movement: "patrol-randomly-xy8";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "computerBot";
                                          movement:
                                            | "patrol-randomly-xy4-and-reverse"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "cyberman";
                                          activated:
                                            | "after-player-near"
                                            | "off"
                                            | "on"
                                            | {
                                                type: "after-player-near";
                                                wakeIfNearRadius: number;
                                              };
                                          movement: "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                        }
                                      | {
                                          which: "dalek";
                                          movement: "patrol-randomly-diagonal";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephant";
                                          movement: "patrol-randomly-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "elephantHead";
                                          movement: "turn-to-player";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperor";
                                          movement:
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "emperorsGuardian";
                                          movement:
                                            | "towards-analogue-unless-planet-crowns"
                                            | {
                                                type: "towards-analogue-unless-planet-crowns";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "helicopterBug";
                                          movement:
                                            | "patrol-randomly-xy8"
                                            | "towards-analogue"
                                            | {
                                                type: "towards-analogue";
                                                walkTowardsRadius: number;
                                              };
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "homingBot";
                                          movement: "towards-tripped-on-axis-xy4";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "monkey";
                                          movement:
                                            | "patrol-randomly-xy4"
                                            | "towards-on-shortest-axis-xy4";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        }
                                      | {
                                          which: "skiHead";
                                          activated: "off" | "on";
                                          movement:
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          style:
                                            "greenAndPink" | "starsAndStripes";
                                        }
                                      | {
                                          which: "turtle";
                                          movement:
                                            | "anticlockwise"
                                            | "back-forth"
                                            | "clockwise"
                                            | "forwards";
                                          startDirection:
                                            | "away"
                                            | "left"
                                            | "right"
                                            | "towards";
                                          activated: "off" | "on";
                                        };
                                  }
                                | {
                                    type: "moveableDeadly";
                                    config: {
                                      style: "deadFish";
                                    };
                                  }
                                | {
                                    type: "movingPlatform";
                                    config: {
                                      movement:
                                        | "back-forth"
                                        | "clockwise"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on-stand" | "on";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    };
                                  }
                                | {
                                    type: "pickup";
                                    config:
                                      | {
                                          gives: "crown";
                                          planet:
                                            | "blacktooth"
                                            | "bookworld"
                                            | "egyptus"
                                            | "penitentiary"
                                            | "safari";
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "inline";
                                          markdown:
                                            [string, ...string[]] | string;
                                        }
                                      | {
                                          gives: "scroll";
                                          source: "manual";
                                          page:
                                            | "bag"
                                            | "blacktooth"
                                            | "bookWorld"
                                            | "conveyorBelts"
                                            | "credits"
                                            | "crowns"
                                            | "cuddlyStuffedWhiteRabbits"
                                            | "doughnuts"
                                            | "egyptus"
                                            | "head"
                                            | "heels"
                                            | "hintsAndTips"
                                            | "historyOfTheBlacktoothEmpire"
                                            | "hooter"
                                            | "hushPuppies"
                                            | "installNative"
                                            | "installPwa"
                                            | "penitentiary"
                                            | "reincarnationFish"
                                            | "safari"
                                            | "springs"
                                            | "switches"
                                            | "swopKey"
                                            | "teleportBack"
                                            | "teleports"
                                            | "theEmperorsGuardian"
                                            | "theGame";
                                        }
                                      | {
                                          gives:
                                            | "bag"
                                            | "doughnuts"
                                            | "extra-life"
                                            | "fast"
                                            | "hooter"
                                            | "jumps"
                                            | "reincarnation"
                                            | "shield";
                                        };
                                  }
                                | {
                                    type: "portableBlock";
                                    config: {
                                      style: "cube" | "drum" | "sticks";
                                    };
                                  }
                                | {
                                    type: "portableTeleporter";
                                    config: {
                                      times?: {
                                        x?: number;
                                        y?: number;
                                        z?: number;
                                      };
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      activatedIfPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                      /**
                                       * an item in the destination room this teleporter should go to - the
                                       * player will be moved to atop this item
                                       *
                                       * If not given, will find the (only teleporter) in the destination room
                                       *
                                       * note: not RoomItemId because that is the ids of items in *this* room, but this
                                       * is pointing to another room
                                       */
                                      toItemId?: string;
                                      /**
                                       * note that if the other room contains exactly one teleporter, we need not
                                       * give the position or the item.
                                       */
                                      toRoom?: string;
                                    };
                                  }
                                | {
                                    type: "pushableBlock";
                                    config: Record<string, any>;
                                  }
                                | {
                                    type: "sceneryCrown";
                                    config: {
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    };
                                  }
                                | {
                                    type: "sceneryPlayer";
                                    config: {
                                      which: "head" | "headOverHeels" | "heels";
                                      startDirection:
                                        | "away"
                                        | "awayLeft"
                                        | "awayRight"
                                        | "left"
                                        | "right"
                                        | "towards"
                                        | "towardsLeft"
                                        | "towardsRight";
                                    };
                                  }
                                | {
                                    type: "slidingBlock";
                                    config: {
                                      style: "book" | "puck";
                                    };
                                  }
                                | {
                                    type: "slidingDeadly";
                                    config: {
                                      style: "spikyBall";
                                      startingPhase: 1 | 2;
                                    };
                                  }
                                | {
                                    type: "spring";
                                    config: Record<string, any>;
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction?:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "floatingText";
                            config: {
                              /**
                               * the lines of text to display, each rendered as a separate row
                               */
                              textLines: [string, ...string[]];
                              /**
                               * the room time when this floating text starts; used to calculate the rise animation age.
                               * if not given, will start right away at time zero.
                               * if given, will delay starting until this time
                               */
                              appearanceRoomTime?: number;
                              /**
                               * if true, lines oscillate horizontally as they rise
                               */
                              sway?: false | true;
                            };
                          }
                        | {
                            type: "monster";
                            config:
                              | {
                                  which: "bubbleRobot";
                                  movement: "patrol-randomly-xy8";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "computerBot";
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "cyberman";
                                  activated:
                                    | "after-player-near"
                                    | "off"
                                    | "on"
                                    | {
                                        type: "after-player-near";
                                        wakeIfNearRadius: number;
                                      };
                                  movement: "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                }
                              | {
                                  which: "dalek";
                                  movement: "patrol-randomly-diagonal";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephant";
                                  movement: "patrol-randomly-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "elephantHead";
                                  movement: "turn-to-player";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperor";
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "emperorsGuardian";
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "helicopterBug";
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "homingBot";
                                  movement: "towards-tripped-on-axis-xy4";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "monkey";
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                }
                              | {
                                  which: "skiHead";
                                  activated: "off" | "on";
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                }
                              | {
                                  which: "turtle";
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                  activated: "off" | "on";
                                };
                          }
                        | {
                            type: "moveableDeadly";
                            config: {
                              style: "deadFish";
                            };
                          }
                        | {
                            type: "movingPlatform";
                            config: {
                              movement:
                                | "back-forth"
                                | "clockwise"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on-stand" | "on";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            };
                          }
                        | {
                            type: "pickup";
                            config:
                              | {
                                  gives: "crown";
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                }
                              | {
                                  gives: "scroll";
                                  source: "inline";
                                  markdown: [string, ...string[]] | string;
                                }
                              | {
                                  gives: "scroll";
                                  source: "manual";
                                  page:
                                    | "bag"
                                    | "blacktooth"
                                    | "bookWorld"
                                    | "conveyorBelts"
                                    | "credits"
                                    | "crowns"
                                    | "cuddlyStuffedWhiteRabbits"
                                    | "doughnuts"
                                    | "egyptus"
                                    | "head"
                                    | "heels"
                                    | "hintsAndTips"
                                    | "historyOfTheBlacktoothEmpire"
                                    | "hooter"
                                    | "hushPuppies"
                                    | "installNative"
                                    | "installPwa"
                                    | "penitentiary"
                                    | "reincarnationFish"
                                    | "safari"
                                    | "springs"
                                    | "switches"
                                    | "swopKey"
                                    | "teleportBack"
                                    | "teleports"
                                    | "theEmperorsGuardian"
                                    | "theGame";
                                }
                              | {
                                  gives:
                                    | "bag"
                                    | "doughnuts"
                                    | "extra-life"
                                    | "fast"
                                    | "hooter"
                                    | "jumps"
                                    | "reincarnation"
                                    | "shield";
                                };
                          }
                        | {
                            type: "portableBlock";
                            config: {
                              style: "cube" | "drum" | "sticks";
                            };
                          }
                        | {
                            type: "portableTeleporter";
                            config: {
                              times?: {
                                x?: number;
                                y?: number;
                                z?: number;
                              };
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              activatedIfPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                              /**
                               * an item in the destination room this teleporter should go to - the
                               * player will be moved to atop this item
                               *
                               * If not given, will find the (only teleporter) in the destination room
                               *
                               * note: not RoomItemId because that is the ids of items in *this* room, but this
                               * is pointing to another room
                               */
                              toItemId?: string;
                              /**
                               * note that if the other room contains exactly one teleporter, we need not
                               * give the position or the item.
                               */
                              toRoom?: string;
                            };
                          }
                        | {
                            type: "probabilistic";
                            /**
                             * one of these is chosen at random for each emission, pseudo-randomly from
                             * the emitter's hash and the room time, so the same emission at the same
                             * time in the same room always chooses the same recipe
                             */
                            choices: [
                              {
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              },
                              ...{
                                emits:
                                  | {
                                      type: "ball";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        activated?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction?:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "floatingText";
                                      config: {
                                        /**
                                         * the lines of text to display, each rendered as a separate row
                                         */
                                        textLines: [string, ...string[]];
                                        /**
                                         * the room time when this floating text starts; used to calculate the rise animation age.
                                         * if not given, will start right away at time zero.
                                         * if given, will delay starting until this time
                                         */
                                        appearanceRoomTime?: number;
                                        /**
                                         * if true, lines oscillate horizontally as they rise
                                         */
                                        sway?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monster";
                                      config:
                                        | {
                                            which: "bubbleRobot";
                                            movement: "patrol-randomly-xy8";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "computerBot";
                                            movement:
                                              | "patrol-randomly-xy4-and-reverse"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "cyberman";
                                            activated:
                                              | "after-player-near"
                                              | "off"
                                              | "on"
                                              | {
                                                  type: "after-player-near";
                                                  wakeIfNearRadius: number;
                                                };
                                            movement: "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                          }
                                        | {
                                            which: "dalek";
                                            movement: "patrol-randomly-diagonal";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephant";
                                            movement: "patrol-randomly-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "elephantHead";
                                            movement: "turn-to-player";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperor";
                                            movement:
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "emperorsGuardian";
                                            movement:
                                              | "towards-analogue-unless-planet-crowns"
                                              | {
                                                  type: "towards-analogue-unless-planet-crowns";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "helicopterBug";
                                            movement:
                                              | "patrol-randomly-xy8"
                                              | "towards-analogue"
                                              | {
                                                  type: "towards-analogue";
                                                  walkTowardsRadius: number;
                                                };
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "homingBot";
                                            movement: "towards-tripped-on-axis-xy4";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "monkey";
                                            movement:
                                              | "patrol-randomly-xy4"
                                              | "towards-on-shortest-axis-xy4";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          }
                                        | {
                                            which: "skiHead";
                                            activated: "off" | "on";
                                            movement:
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            style:
                                              | "greenAndPink"
                                              | "starsAndStripes";
                                          }
                                        | {
                                            which: "turtle";
                                            movement:
                                              | "anticlockwise"
                                              | "back-forth"
                                              | "clockwise"
                                              | "forwards";
                                            startDirection:
                                              | "away"
                                              | "left"
                                              | "right"
                                              | "towards";
                                            activated: "off" | "on";
                                          };
                                    }
                                  | {
                                      type: "moveableDeadly";
                                      config: {
                                        style: "deadFish";
                                      };
                                    }
                                  | {
                                      type: "movingPlatform";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on-stand" | "on";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      };
                                    }
                                  | {
                                      type: "pickup";
                                      config:
                                        | {
                                            gives: "crown";
                                            planet:
                                              | "blacktooth"
                                              | "bookworld"
                                              | "egyptus"
                                              | "penitentiary"
                                              | "safari";
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "inline";
                                            markdown:
                                              [string, ...string[]] | string;
                                          }
                                        | {
                                            gives: "scroll";
                                            source: "manual";
                                            page:
                                              | "bag"
                                              | "blacktooth"
                                              | "bookWorld"
                                              | "conveyorBelts"
                                              | "credits"
                                              | "crowns"
                                              | "cuddlyStuffedWhiteRabbits"
                                              | "doughnuts"
                                              | "egyptus"
                                              | "head"
                                              | "heels"
                                              | "hintsAndTips"
                                              | "historyOfTheBlacktoothEmpire"
                                              | "hooter"
                                              | "hushPuppies"
                                              | "installNative"
                                              | "installPwa"
                                              | "penitentiary"
                                              | "reincarnationFish"
                                              | "safari"
                                              | "springs"
                                              | "switches"
                                              | "swopKey"
                                              | "teleportBack"
                                              | "teleports"
                                              | "theEmperorsGuardian"
                                              | "theGame";
                                          }
                                        | {
                                            gives:
                                              | "bag"
                                              | "doughnuts"
                                              | "extra-life"
                                              | "fast"
                                              | "hooter"
                                              | "jumps"
                                              | "reincarnation"
                                              | "shield";
                                          };
                                    }
                                  | {
                                      type: "portableBlock";
                                      config: {
                                        style: "cube" | "drum" | "sticks";
                                      };
                                    }
                                  | {
                                      type: "portableTeleporter";
                                      config: {
                                        times?: {
                                          x?: number;
                                          y?: number;
                                          z?: number;
                                        };
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        activatedIfPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                        /**
                                         * an item in the destination room this teleporter should go to - the
                                         * player will be moved to atop this item
                                         *
                                         * If not given, will find the (only teleporter) in the destination room
                                         *
                                         * note: not RoomItemId because that is the ids of items in *this* room, but this
                                         * is pointing to another room
                                         */
                                        toItemId?: string;
                                        /**
                                         * note that if the other room contains exactly one teleporter, we need not
                                         * give the position or the item.
                                         */
                                        toRoom?: string;
                                      };
                                    }
                                  | {
                                      type: "pushableBlock";
                                      config: Record<string, any>;
                                    }
                                  | {
                                      type: "sceneryCrown";
                                      config: {
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      };
                                    }
                                  | {
                                      type: "sceneryPlayer";
                                      config: {
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        startDirection:
                                          | "away"
                                          | "awayLeft"
                                          | "awayRight"
                                          | "left"
                                          | "right"
                                          | "towards"
                                          | "towardsLeft"
                                          | "towardsRight";
                                      };
                                    }
                                  | {
                                      type: "slidingBlock";
                                      config: {
                                        style: "book" | "puck";
                                      };
                                    }
                                  | {
                                      type: "slidingDeadly";
                                      config: {
                                        style: "spikyBall";
                                        startingPhase: 1 | 2;
                                      };
                                    }
                                  | {
                                      type: "spring";
                                      config: Record<string, any>;
                                    };
                                /**
                                 * relative chance of this recipe being chosen. Weights are relative to each
                                 * other, so they need not add up to anything. 0 is allowed, but if every
                                 * weight is 0 the recipes are chosen with equal probability.
                                 * undefined is treated as 1
                                 */
                                probabilityWeight?: number;
                              }[],
                            ];
                          }
                        | {
                            type: "pushableBlock";
                            config: Record<string, any>;
                          }
                        | {
                            type: "sceneryCrown";
                            config: {
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            };
                          }
                        | {
                            type: "sceneryPlayer";
                            config: {
                              which: "head" | "headOverHeels" | "heels";
                              startDirection:
                                | "away"
                                | "awayLeft"
                                | "awayRight"
                                | "left"
                                | "right"
                                | "towards"
                                | "towardsLeft"
                                | "towardsRight";
                            };
                          }
                        | {
                            type: "slidingBlock";
                            config: {
                              style: "book" | "puck";
                            };
                          }
                        | {
                            type: "slidingDeadly";
                            config: {
                              style: "spikyBall";
                              startingPhase: 1 | 2;
                            };
                          }
                        | {
                            type: "spring";
                            config: Record<string, any>;
                          };
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how long to delay until the first emitting?
                       * after this time the first emit will happen, then all others will
                       * continue at the period interval.
                       * undefined is treated the same as 0
                       */
                      delay?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * How many items emitted from this emitter can be in the room at once?
                       * If undefined, no limit. If already this many items in the room, the
                       * items will have to be removed from the room before more can be emitted
                       * (for example, collecting an emitted pickup)
                       */
                      maximumAtOnce?: number;
                    };
                  }
                | {
                    expectType: "joystick";
                    targets?: string[];
                    leftState: {
                      /**
                       * item ids of all the items (probably Charles) that this joystick controls.
                       * if omitted, the joystick controls every charles in its room — which is
                       * how the original game always behaved.
                       */
                      controls?: string[];
                    };
                    rightState: {
                      /**
                       * item ids of all the items (probably Charles) that this joystick controls.
                       * if omitted, the joystick controls every charles in its room — which is
                       * how the original game always behaved.
                       */
                      controls?: string[];
                    };
                  }
                | {
                    expectType: "lamp";
                    targets?: string[];
                    /**
                     * true is a shorthand for lamps that start activated (shining):
                     *   {leftState: {activated: true}, rightState: {activated: false}},
                     * false is shorthand for lamps that start deactivated:
                     *   {leftState: {activated: false}, rightState: {activated: true}},
                     */
                    activates?: false | true;
                    leftState?: {
                      /**
                       * if true, the lamp is shining (emitting its light beam)
                       */
                      activated?: false | true;
                    };
                    rightState?: {
                      /**
                       * if true, the lamp is shining (emitting its light beam)
                       */
                      activated?: false | true;
                    };
                  }
                | {
                    expectType: "lift";
                    targets?: string[];
                    leftState: {
                      direction?: "down" | "up";
                      vels?: {
                        lift: {
                          x: number;
                          y: number;
                          z: number;
                        };
                      };
                      top?: number;
                      bottom?: number;
                    };
                    rightState: {
                      direction?: "down" | "up";
                      vels?: {
                        lift: {
                          x: number;
                          y: number;
                          z: number;
                        };
                      };
                      top?: number;
                      bottom?: number;
                    };
                  }
                | {
                    expectType: "mirror";
                    targets?: string[];
                    /**
                     * the way the mirror turns (90°, to its other orientation) every time
                     * its controller changes setting
                     */
                    rotates: "anticlockwise" | "clockwise";
                  }
                | {
                    expectType: "monster" | "movingPlatform";
                    targets?: string[];
                    /**
                     * true is a shorthand for monsters/platforms that are activated by default:
                     *   {leftState: {activated: true, everActivated:true}, rightState: {activated:false}},
                     * false is shorthand for monsters/platforms that are deactivated by default:
                     *   {leftState: {activated: false}, rightState: {activated: true, everActivated:true}},
                     */
                    activates?: false | true;
                    /**
                     * shortcut - gives this direction for left state and opposite direction for right state
                     */
                    switchedDirection?: "away" | "left" | "right" | "towards";
                    leftState?: {
                      /**
                       * if given, the item disappears after the specified interaction.
                       * This must be null (not undefined) so switches can tell the difference
                       * between having no setting, and having a setting to change to null
                       * when they make something not disappearing
                       */
                      disappearing?: {
                        on: "stand" | "touch";
                        /**
                         * if given, the item will disappear only if stood/touched by items of this type.
                         * Eg, set to ['head', 'heels', 'headOverHeels'] to make only when touched by the player
                         * or ['head'] eg for doughnuts that only head can collect
                         */
                        byType?: [
                          (
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * activated for us is a boolean, not the many-states from the json config, ie it is stateful
                       * on if the item is currently activated (so they can render differently)
                       */
                      activated?: false | true;
                      /**
                       * if this item has ever been activated, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everActivated?: false | true;
                      /**
                       * The item will be removed from the room after the room it is in has more than this roomTime.
                       * To guarantee removal on the next frame (effectively immediately)
                       * set to -1. Otherwise, can set to the current roomTime + duration of an animation
                       * that needs to play
                       *
                       * If null, the item is not scheduled for removal (the normal case)
                       */
                      expires?: null | number;
                    };
                    rightState?: {
                      /**
                       * if given, the item disappears after the specified interaction.
                       * This must be null (not undefined) so switches can tell the difference
                       * between having no setting, and having a setting to change to null
                       * when they make something not disappearing
                       */
                      disappearing?: {
                        on: "stand" | "touch";
                        /**
                         * if given, the item will disappear only if stood/touched by items of this type.
                         * Eg, set to ['head', 'heels', 'headOverHeels'] to make only when touched by the player
                         * or ['head'] eg for doughnuts that only head can collect
                         */
                        byType?: [
                          (
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "conveyor"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "emitter"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monster"
                            | "moveableDeadly"
                            | "movingPlatform"
                            | "outOfBounds"
                            | "particle"
                            | "pickup"
                            | "portableBlock"
                            | "portableTeleporter"
                            | "portal"
                            | "pushableBlock"
                            | "sceneryCrown"
                            | "sceneryPlayer"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * activated for us is a boolean, not the many-states from the json config, ie it is stateful
                       * on if the item is currently activated (so they can render differently)
                       */
                      activated?: false | true;
                      /**
                       * if this item has ever been activated, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everActivated?: false | true;
                      /**
                       * The item will be removed from the room after the room it is in has more than this roomTime.
                       * To guarantee removal on the next frame (effectively immediately)
                       * set to -1. Otherwise, can set to the current roomTime + duration of an animation
                       * that needs to play
                       *
                       * If null, the item is not scheduled for removal (the normal case)
                       */
                      expires?: null | number;
                    };
                  }
                | {
                    expectType: "switch";
                    targets?: string[];
                    /**
                     * this switch will flip the other switch when it is flipped
                     */
                    flip: true;
                  }
                | {
                    expectType: "teleporter";
                    targets?: string[];
                    leftState: {
                      toRoom: string;
                      toItem: string;
                    };
                    rightState: {
                      toRoom: string;
                      toItem: string;
                    };
                  }
              )[];
            }
          | {
              initialSetting: "left" | "right";
              /**
               * disabled switches can't be toggled until a controller enables them
               */
              disabled?: false | true;
              /**
               * this switch targets the redux store
               */
              type: "in-store";
              path: "displaySettings.crtFilter";
            };
      }
    | {
        type: "teleporter";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          times?: {
            x?: number;
            y?: number;
            z?: number;
          };
          /**
           * the teleporter only works once this planet has been liberated (its crown
           * collected); always works when not given
           */
          activatedIfPlanetLiberated?:
            "blacktooth" | "bookworld" | "egyptus" | "penitentiary" | "safari";
          /**
           * an item in the destination room this teleporter should go to - the
           * player will be moved to atop this item
           *
           * If not given, will find the (only teleporter) in the destination room
           *
           * note: not RoomItemId because that is the ids of items in *this* room, but this
           * is pointing to another room
           */
          toItemId?: string;
          /**
           * note that if the other room contains exactly one teleporter, we need not
           * give the position or the item.
           */
          toRoom?: "$$final" | string;
        };
      }
    | {
        type: "timer";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          period: number;
          delay?: number;
          initialSetting: "left" | "right";
          /**
           * If true, the timer will start deactivated until a controller enables it.
           * Default is false (activated on load)
           */
          disabled?: false | true;
          modifies: (
            | {
                expectType: "block";
                targets?: string[];
                /**
                 * if true, equivalent to leftState disappearing on stand, right state not disappearing
                 * if false, equivalent to leftState not disappearing, right state disappearing on stand
                 */
                makesStable: boolean;
              }
            | {
                expectType: "block";
                targets?: string[];
                leftState: {
                  disappearing?: {
                    on: "stand";
                  };
                };
                rightState: {
                  disappearing?: null;
                };
              }
            | {
                expectType: "button" | "switch" | "timer";
                targets?: string[];
                /**
                 * true is a shorthand for disabling in the left setting:
                 *   {leftState: {disabled: true}, rightState: {disabled: false}},
                 * false is a shorthand for disabling in the right setting:
                 *   {leftState: {disabled: false}, rightState: {disabled: true}},
                 */
                disables?: false | true;
                leftState?: {
                  /**
                   * disabled switches can't be toggled
                   */
                  disabled?: false | true;
                };
                rightState?: {
                  /**
                   * disabled switches can't be toggled
                   */
                  disabled?: false | true;
                };
              }
            | {
                expectType: "charles";
                targets?: string[];
                /**
                 * true is a shorthand for charles bots that are activated by default:
                 *   {leftState: {activated: true}, rightState: {activated: false}},
                 * false is shorthand for charles bots that are deactivated by default:
                 *   {leftState: {activated: false}, rightState: {activated: true}},
                 */
                activates?: false | true;
                leftState?: {
                  activated?: false | true;
                };
                rightState?: {
                  activated?: false | true;
                };
              }
            | {
                expectType: "conveyor";
                targets?: string[];
                /**
                 * true is a shorthand for conveyors that the switch enables
                 *   {leftState: {disabled: false}, rightState: {disabled: true}},
                 * false is a shorthand for conveyors that the switch disables
                 *   {leftState: {disabled: true}, rightState: {disabled: false}},
                 */
                activates?: false | true;
                /**
                 * true means the left setting reverses the conveyor (opposite of config direction),
                 * false means the right setting reverses it.
                 * "reverse" = set direction to the opposite of the item's config.direction.
                 */
                reverses?: false | true;
                leftState?: {
                  disabled?: false | true;
                  direction?: "away" | "left" | "right" | "towards";
                  disappearing?: {
                    on: "stand";
                  } | null;
                };
                rightState?: {
                  disabled?: false | true;
                  direction?: "away" | "left" | "right" | "towards";
                  disappearing?: {
                    on: "stand";
                  } | null;
                };
              }
            | {
                expectType: "deadlyBlock";
                targets?: string[];
                /**
                 * true is a shorthand for deadly blocks that start disabled:
                 *   {leftState: {disabled: true}, rightState: {disabled: false}},
                 * false is a shorthand for deadly blocks that start enabled:
                 *   {leftState: {disabled: false}, rightState: {disabled: true}},
                 */
                disables?: false | true;
                leftState?: {
                  disabled?: false | true;
                };
                rightState?: {
                  disabled?: false | true;
                };
              }
            | {
                expectType: "emitter";
                targets?: string[];
                leftState: {
                  lastEmittedAtRoomTime?: number;
                  quantityEmitted?: number;
                  playerInsideAtRoomTime?: number;
                  /**
                   * what does this emitter emit? Could be (potentially) any free item. Can
                   * also cycle through several recipes in order, or choose between them
                   * pseudo-randomly
                   */
                  emits?:
                    | {
                        type: "ball";
                        config: Record<string, any>;
                      }
                    | {
                        type: "charles";
                        config: {
                          activated?: false | true;
                        };
                      }
                    | {
                        type: "cyclic";
                        /**
                         * recipes emitted in order, starting again from the first after the last
                         */
                        cycle: [
                          (
                            | {
                                type: "ball";
                                config: Record<string, any>;
                              }
                            | {
                                type: "charles";
                                config: {
                                  activated?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction?:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "floatingText";
                                config: {
                                  /**
                                   * the lines of text to display, each rendered as a separate row
                                   */
                                  textLines: [string, ...string[]];
                                  /**
                                   * the room time when this floating text starts; used to calculate the rise animation age.
                                   * if not given, will start right away at time zero.
                                   * if given, will delay starting until this time
                                   */
                                  appearanceRoomTime?: number;
                                  /**
                                   * if true, lines oscillate horizontally as they rise
                                   */
                                  sway?: false | true;
                                };
                              }
                            | {
                                type: "monster";
                                config:
                                  | {
                                      which: "bubbleRobot";
                                      movement: "patrol-randomly-xy8";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "computerBot";
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "cyberman";
                                      activated:
                                        | "after-player-near"
                                        | "off"
                                        | "on"
                                        | {
                                            type: "after-player-near";
                                            wakeIfNearRadius: number;
                                          };
                                      movement: "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    }
                                  | {
                                      which: "dalek";
                                      movement: "patrol-randomly-diagonal";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephant";
                                      movement: "patrol-randomly-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephantHead";
                                      movement: "turn-to-player";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperor";
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperorsGuardian";
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "helicopterBug";
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "homingBot";
                                      movement: "towards-tripped-on-axis-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "monkey";
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "skiHead";
                                      activated: "off" | "on";
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                    }
                                  | {
                                      which: "turtle";
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    };
                              }
                            | {
                                type: "moveableDeadly";
                                config: {
                                  style: "deadFish";
                                };
                              }
                            | {
                                type: "movingPlatform";
                                config: {
                                  movement:
                                    | "back-forth"
                                    | "clockwise"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on-stand" | "on";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                };
                              }
                            | {
                                type: "pickup";
                                config:
                                  | {
                                      gives: "crown";
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "inline";
                                      markdown: [string, ...string[]] | string;
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "manual";
                                      page:
                                        | "bag"
                                        | "blacktooth"
                                        | "bookWorld"
                                        | "conveyorBelts"
                                        | "credits"
                                        | "crowns"
                                        | "cuddlyStuffedWhiteRabbits"
                                        | "doughnuts"
                                        | "egyptus"
                                        | "head"
                                        | "heels"
                                        | "hintsAndTips"
                                        | "historyOfTheBlacktoothEmpire"
                                        | "hooter"
                                        | "hushPuppies"
                                        | "installNative"
                                        | "installPwa"
                                        | "penitentiary"
                                        | "reincarnationFish"
                                        | "safari"
                                        | "springs"
                                        | "switches"
                                        | "swopKey"
                                        | "teleportBack"
                                        | "teleports"
                                        | "theEmperorsGuardian"
                                        | "theGame";
                                    }
                                  | {
                                      gives:
                                        | "bag"
                                        | "doughnuts"
                                        | "extra-life"
                                        | "fast"
                                        | "hooter"
                                        | "jumps"
                                        | "reincarnation"
                                        | "shield";
                                    };
                              }
                            | {
                                type: "portableBlock";
                                config: {
                                  style: "cube" | "drum" | "sticks";
                                };
                              }
                            | {
                                type: "portableTeleporter";
                                config: {
                                  times?: {
                                    x?: number;
                                    y?: number;
                                    z?: number;
                                  };
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  activatedIfPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                  /**
                                   * an item in the destination room this teleporter should go to - the
                                   * player will be moved to atop this item
                                   *
                                   * If not given, will find the (only teleporter) in the destination room
                                   *
                                   * note: not RoomItemId because that is the ids of items in *this* room, but this
                                   * is pointing to another room
                                   */
                                  toItemId?: string;
                                  /**
                                   * note that if the other room contains exactly one teleporter, we need not
                                   * give the position or the item.
                                   */
                                  toRoom?: string;
                                };
                              }
                            | {
                                type: "pushableBlock";
                                config: Record<string, any>;
                              }
                            | {
                                type: "sceneryCrown";
                                config: {
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                };
                              }
                            | {
                                type: "sceneryPlayer";
                                config: {
                                  which: "head" | "headOverHeels" | "heels";
                                  startDirection:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "slidingBlock";
                                config: {
                                  style: "book" | "puck";
                                };
                              }
                            | {
                                type: "slidingDeadly";
                                config: {
                                  style: "spikyBall";
                                  startingPhase: 1 | 2;
                                };
                              }
                            | {
                                type: "spring";
                                config: Record<string, any>;
                              }
                          ),
                          ...(
                            | {
                                type: "ball";
                                config: Record<string, any>;
                              }
                            | {
                                type: "charles";
                                config: {
                                  activated?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction?:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "floatingText";
                                config: {
                                  /**
                                   * the lines of text to display, each rendered as a separate row
                                   */
                                  textLines: [string, ...string[]];
                                  /**
                                   * the room time when this floating text starts; used to calculate the rise animation age.
                                   * if not given, will start right away at time zero.
                                   * if given, will delay starting until this time
                                   */
                                  appearanceRoomTime?: number;
                                  /**
                                   * if true, lines oscillate horizontally as they rise
                                   */
                                  sway?: false | true;
                                };
                              }
                            | {
                                type: "monster";
                                config:
                                  | {
                                      which: "bubbleRobot";
                                      movement: "patrol-randomly-xy8";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "computerBot";
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "cyberman";
                                      activated:
                                        | "after-player-near"
                                        | "off"
                                        | "on"
                                        | {
                                            type: "after-player-near";
                                            wakeIfNearRadius: number;
                                          };
                                      movement: "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    }
                                  | {
                                      which: "dalek";
                                      movement: "patrol-randomly-diagonal";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephant";
                                      movement: "patrol-randomly-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephantHead";
                                      movement: "turn-to-player";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperor";
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperorsGuardian";
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "helicopterBug";
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "homingBot";
                                      movement: "towards-tripped-on-axis-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "monkey";
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "skiHead";
                                      activated: "off" | "on";
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                    }
                                  | {
                                      which: "turtle";
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    };
                              }
                            | {
                                type: "moveableDeadly";
                                config: {
                                  style: "deadFish";
                                };
                              }
                            | {
                                type: "movingPlatform";
                                config: {
                                  movement:
                                    | "back-forth"
                                    | "clockwise"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on-stand" | "on";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                };
                              }
                            | {
                                type: "pickup";
                                config:
                                  | {
                                      gives: "crown";
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "inline";
                                      markdown: [string, ...string[]] | string;
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "manual";
                                      page:
                                        | "bag"
                                        | "blacktooth"
                                        | "bookWorld"
                                        | "conveyorBelts"
                                        | "credits"
                                        | "crowns"
                                        | "cuddlyStuffedWhiteRabbits"
                                        | "doughnuts"
                                        | "egyptus"
                                        | "head"
                                        | "heels"
                                        | "hintsAndTips"
                                        | "historyOfTheBlacktoothEmpire"
                                        | "hooter"
                                        | "hushPuppies"
                                        | "installNative"
                                        | "installPwa"
                                        | "penitentiary"
                                        | "reincarnationFish"
                                        | "safari"
                                        | "springs"
                                        | "switches"
                                        | "swopKey"
                                        | "teleportBack"
                                        | "teleports"
                                        | "theEmperorsGuardian"
                                        | "theGame";
                                    }
                                  | {
                                      gives:
                                        | "bag"
                                        | "doughnuts"
                                        | "extra-life"
                                        | "fast"
                                        | "hooter"
                                        | "jumps"
                                        | "reincarnation"
                                        | "shield";
                                    };
                              }
                            | {
                                type: "portableBlock";
                                config: {
                                  style: "cube" | "drum" | "sticks";
                                };
                              }
                            | {
                                type: "portableTeleporter";
                                config: {
                                  times?: {
                                    x?: number;
                                    y?: number;
                                    z?: number;
                                  };
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  activatedIfPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                  /**
                                   * an item in the destination room this teleporter should go to - the
                                   * player will be moved to atop this item
                                   *
                                   * If not given, will find the (only teleporter) in the destination room
                                   *
                                   * note: not RoomItemId because that is the ids of items in *this* room, but this
                                   * is pointing to another room
                                   */
                                  toItemId?: string;
                                  /**
                                   * note that if the other room contains exactly one teleporter, we need not
                                   * give the position or the item.
                                   */
                                  toRoom?: string;
                                };
                              }
                            | {
                                type: "pushableBlock";
                                config: Record<string, any>;
                              }
                            | {
                                type: "sceneryCrown";
                                config: {
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                };
                              }
                            | {
                                type: "sceneryPlayer";
                                config: {
                                  which: "head" | "headOverHeels" | "heels";
                                  startDirection:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "slidingBlock";
                                config: {
                                  style: "book" | "puck";
                                };
                              }
                            | {
                                type: "slidingDeadly";
                                config: {
                                  style: "spikyBall";
                                  startingPhase: 1 | 2;
                                };
                              }
                            | {
                                type: "spring";
                                config: Record<string, any>;
                              }
                          )[],
                        ];
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction?:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "floatingText";
                        config: {
                          /**
                           * the lines of text to display, each rendered as a separate row
                           */
                          textLines: [string, ...string[]];
                          /**
                           * the room time when this floating text starts; used to calculate the rise animation age.
                           * if not given, will start right away at time zero.
                           * if given, will delay starting until this time
                           */
                          appearanceRoomTime?: number;
                          /**
                           * if true, lines oscillate horizontally as they rise
                           */
                          sway?: false | true;
                        };
                      }
                    | {
                        type: "monster";
                        config:
                          | {
                              which: "bubbleRobot";
                              movement: "patrol-randomly-xy8";
                              activated: "off" | "on";
                            }
                          | {
                              which: "computerBot";
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "cyberman";
                              activated:
                                | "after-player-near"
                                | "off"
                                | "on"
                                | {
                                    type: "after-player-near";
                                    wakeIfNearRadius: number;
                                  };
                              movement: "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            }
                          | {
                              which: "dalek";
                              movement: "patrol-randomly-diagonal";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephant";
                              movement: "patrol-randomly-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephantHead";
                              movement: "turn-to-player";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperor";
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperorsGuardian";
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "helicopterBug";
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "homingBot";
                              movement: "towards-tripped-on-axis-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "monkey";
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "skiHead";
                              activated: "off" | "on";
                              movement: "back-forth" | "clockwise" | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                            }
                          | {
                              which: "turtle";
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            };
                      }
                    | {
                        type: "moveableDeadly";
                        config: {
                          style: "deadFish";
                        };
                      }
                    | {
                        type: "movingPlatform";
                        config: {
                          movement:
                            | "back-forth"
                            | "clockwise"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius: number;
                              };
                          activated: "off" | "on-stand" | "on";
                          startDirection: "away" | "left" | "right" | "towards";
                        };
                      }
                    | {
                        type: "pickup";
                        config:
                          | {
                              gives: "crown";
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            }
                          | {
                              gives: "scroll";
                              source: "inline";
                              markdown: [string, ...string[]] | string;
                            }
                          | {
                              gives: "scroll";
                              source: "manual";
                              page:
                                | "bag"
                                | "blacktooth"
                                | "bookWorld"
                                | "conveyorBelts"
                                | "credits"
                                | "crowns"
                                | "cuddlyStuffedWhiteRabbits"
                                | "doughnuts"
                                | "egyptus"
                                | "head"
                                | "heels"
                                | "hintsAndTips"
                                | "historyOfTheBlacktoothEmpire"
                                | "hooter"
                                | "hushPuppies"
                                | "installNative"
                                | "installPwa"
                                | "penitentiary"
                                | "reincarnationFish"
                                | "safari"
                                | "springs"
                                | "switches"
                                | "swopKey"
                                | "teleportBack"
                                | "teleports"
                                | "theEmperorsGuardian"
                                | "theGame";
                            }
                          | {
                              gives:
                                | "bag"
                                | "doughnuts"
                                | "extra-life"
                                | "fast"
                                | "hooter"
                                | "jumps"
                                | "reincarnation"
                                | "shield";
                            };
                      }
                    | {
                        type: "portableBlock";
                        config: {
                          style: "cube" | "drum" | "sticks";
                        };
                      }
                    | {
                        type: "portableTeleporter";
                        config: {
                          times?: {
                            x?: number;
                            y?: number;
                            z?: number;
                          };
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          activatedIfPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                          /**
                           * an item in the destination room this teleporter should go to - the
                           * player will be moved to atop this item
                           *
                           * If not given, will find the (only teleporter) in the destination room
                           *
                           * note: not RoomItemId because that is the ids of items in *this* room, but this
                           * is pointing to another room
                           */
                          toItemId?: string;
                          /**
                           * note that if the other room contains exactly one teleporter, we need not
                           * give the position or the item.
                           */
                          toRoom?: string;
                        };
                      }
                    | {
                        type: "probabilistic";
                        /**
                         * one of these is chosen at random for each emission, pseudo-randomly from
                         * the emitter's hash and the room time, so the same emission at the same
                         * time in the same room always chooses the same recipe
                         */
                        choices: [
                          {
                            emits:
                              | {
                                  type: "ball";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    activated?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction?:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "floatingText";
                                  config: {
                                    /**
                                     * the lines of text to display, each rendered as a separate row
                                     */
                                    textLines: [string, ...string[]];
                                    /**
                                     * the room time when this floating text starts; used to calculate the rise animation age.
                                     * if not given, will start right away at time zero.
                                     * if given, will delay starting until this time
                                     */
                                    appearanceRoomTime?: number;
                                    /**
                                     * if true, lines oscillate horizontally as they rise
                                     */
                                    sway?: false | true;
                                  };
                                }
                              | {
                                  type: "monster";
                                  config:
                                    | {
                                        which: "bubbleRobot";
                                        movement: "patrol-randomly-xy8";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "computerBot";
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "cyberman";
                                        activated:
                                          | "after-player-near"
                                          | "off"
                                          | "on"
                                          | {
                                              type: "after-player-near";
                                              wakeIfNearRadius: number;
                                            };
                                        movement: "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      }
                                    | {
                                        which: "dalek";
                                        movement: "patrol-randomly-diagonal";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephant";
                                        movement: "patrol-randomly-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephantHead";
                                        movement: "turn-to-player";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperor";
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperorsGuardian";
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "helicopterBug";
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "homingBot";
                                        movement: "towards-tripped-on-axis-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "monkey";
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "skiHead";
                                        activated: "off" | "on";
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                      }
                                    | {
                                        which: "turtle";
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      };
                                }
                              | {
                                  type: "moveableDeadly";
                                  config: {
                                    style: "deadFish";
                                  };
                                }
                              | {
                                  type: "movingPlatform";
                                  config: {
                                    movement:
                                      | "back-forth"
                                      | "clockwise"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius: number;
                                        };
                                    activated: "off" | "on-stand" | "on";
                                    startDirection:
                                      "away" | "left" | "right" | "towards";
                                  };
                                }
                              | {
                                  type: "pickup";
                                  config:
                                    | {
                                        gives: "crown";
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "inline";
                                        markdown:
                                          [string, ...string[]] | string;
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "manual";
                                        page:
                                          | "bag"
                                          | "blacktooth"
                                          | "bookWorld"
                                          | "conveyorBelts"
                                          | "credits"
                                          | "crowns"
                                          | "cuddlyStuffedWhiteRabbits"
                                          | "doughnuts"
                                          | "egyptus"
                                          | "head"
                                          | "heels"
                                          | "hintsAndTips"
                                          | "historyOfTheBlacktoothEmpire"
                                          | "hooter"
                                          | "hushPuppies"
                                          | "installNative"
                                          | "installPwa"
                                          | "penitentiary"
                                          | "reincarnationFish"
                                          | "safari"
                                          | "springs"
                                          | "switches"
                                          | "swopKey"
                                          | "teleportBack"
                                          | "teleports"
                                          | "theEmperorsGuardian"
                                          | "theGame";
                                      }
                                    | {
                                        gives:
                                          | "bag"
                                          | "doughnuts"
                                          | "extra-life"
                                          | "fast"
                                          | "hooter"
                                          | "jumps"
                                          | "reincarnation"
                                          | "shield";
                                      };
                                }
                              | {
                                  type: "portableBlock";
                                  config: {
                                    style: "cube" | "drum" | "sticks";
                                  };
                                }
                              | {
                                  type: "portableTeleporter";
                                  config: {
                                    times?: {
                                      x?: number;
                                      y?: number;
                                      z?: number;
                                    };
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    activatedIfPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                    /**
                                     * an item in the destination room this teleporter should go to - the
                                     * player will be moved to atop this item
                                     *
                                     * If not given, will find the (only teleporter) in the destination room
                                     *
                                     * note: not RoomItemId because that is the ids of items in *this* room, but this
                                     * is pointing to another room
                                     */
                                    toItemId?: string;
                                    /**
                                     * note that if the other room contains exactly one teleporter, we need not
                                     * give the position or the item.
                                     */
                                    toRoom?: string;
                                  };
                                }
                              | {
                                  type: "pushableBlock";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "sceneryCrown";
                                  config: {
                                    planet:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                  };
                                }
                              | {
                                  type: "sceneryPlayer";
                                  config: {
                                    which: "head" | "headOverHeels" | "heels";
                                    startDirection:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "slidingBlock";
                                  config: {
                                    style: "book" | "puck";
                                  };
                                }
                              | {
                                  type: "slidingDeadly";
                                  config: {
                                    style: "spikyBall";
                                    startingPhase: 1 | 2;
                                  };
                                }
                              | {
                                  type: "spring";
                                  config: Record<string, any>;
                                };
                            /**
                             * relative chance of this recipe being chosen. Weights are relative to each
                             * other, so they need not add up to anything. 0 is allowed, but if every
                             * weight is 0 the recipes are chosen with equal probability.
                             * undefined is treated as 1
                             */
                            probabilityWeight?: number;
                          },
                          ...{
                            emits:
                              | {
                                  type: "ball";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    activated?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction?:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "floatingText";
                                  config: {
                                    /**
                                     * the lines of text to display, each rendered as a separate row
                                     */
                                    textLines: [string, ...string[]];
                                    /**
                                     * the room time when this floating text starts; used to calculate the rise animation age.
                                     * if not given, will start right away at time zero.
                                     * if given, will delay starting until this time
                                     */
                                    appearanceRoomTime?: number;
                                    /**
                                     * if true, lines oscillate horizontally as they rise
                                     */
                                    sway?: false | true;
                                  };
                                }
                              | {
                                  type: "monster";
                                  config:
                                    | {
                                        which: "bubbleRobot";
                                        movement: "patrol-randomly-xy8";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "computerBot";
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "cyberman";
                                        activated:
                                          | "after-player-near"
                                          | "off"
                                          | "on"
                                          | {
                                              type: "after-player-near";
                                              wakeIfNearRadius: number;
                                            };
                                        movement: "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      }
                                    | {
                                        which: "dalek";
                                        movement: "patrol-randomly-diagonal";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephant";
                                        movement: "patrol-randomly-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephantHead";
                                        movement: "turn-to-player";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperor";
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperorsGuardian";
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "helicopterBug";
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "homingBot";
                                        movement: "towards-tripped-on-axis-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "monkey";
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "skiHead";
                                        activated: "off" | "on";
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                      }
                                    | {
                                        which: "turtle";
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      };
                                }
                              | {
                                  type: "moveableDeadly";
                                  config: {
                                    style: "deadFish";
                                  };
                                }
                              | {
                                  type: "movingPlatform";
                                  config: {
                                    movement:
                                      | "back-forth"
                                      | "clockwise"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius: number;
                                        };
                                    activated: "off" | "on-stand" | "on";
                                    startDirection:
                                      "away" | "left" | "right" | "towards";
                                  };
                                }
                              | {
                                  type: "pickup";
                                  config:
                                    | {
                                        gives: "crown";
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "inline";
                                        markdown:
                                          [string, ...string[]] | string;
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "manual";
                                        page:
                                          | "bag"
                                          | "blacktooth"
                                          | "bookWorld"
                                          | "conveyorBelts"
                                          | "credits"
                                          | "crowns"
                                          | "cuddlyStuffedWhiteRabbits"
                                          | "doughnuts"
                                          | "egyptus"
                                          | "head"
                                          | "heels"
                                          | "hintsAndTips"
                                          | "historyOfTheBlacktoothEmpire"
                                          | "hooter"
                                          | "hushPuppies"
                                          | "installNative"
                                          | "installPwa"
                                          | "penitentiary"
                                          | "reincarnationFish"
                                          | "safari"
                                          | "springs"
                                          | "switches"
                                          | "swopKey"
                                          | "teleportBack"
                                          | "teleports"
                                          | "theEmperorsGuardian"
                                          | "theGame";
                                      }
                                    | {
                                        gives:
                                          | "bag"
                                          | "doughnuts"
                                          | "extra-life"
                                          | "fast"
                                          | "hooter"
                                          | "jumps"
                                          | "reincarnation"
                                          | "shield";
                                      };
                                }
                              | {
                                  type: "portableBlock";
                                  config: {
                                    style: "cube" | "drum" | "sticks";
                                  };
                                }
                              | {
                                  type: "portableTeleporter";
                                  config: {
                                    times?: {
                                      x?: number;
                                      y?: number;
                                      z?: number;
                                    };
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    activatedIfPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                    /**
                                     * an item in the destination room this teleporter should go to - the
                                     * player will be moved to atop this item
                                     *
                                     * If not given, will find the (only teleporter) in the destination room
                                     *
                                     * note: not RoomItemId because that is the ids of items in *this* room, but this
                                     * is pointing to another room
                                     */
                                    toItemId?: string;
                                    /**
                                     * note that if the other room contains exactly one teleporter, we need not
                                     * give the position or the item.
                                     */
                                    toRoom?: string;
                                  };
                                }
                              | {
                                  type: "pushableBlock";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "sceneryCrown";
                                  config: {
                                    planet:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                  };
                                }
                              | {
                                  type: "sceneryPlayer";
                                  config: {
                                    which: "head" | "headOverHeels" | "heels";
                                    startDirection:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "slidingBlock";
                                  config: {
                                    style: "book" | "puck";
                                  };
                                }
                              | {
                                  type: "slidingDeadly";
                                  config: {
                                    style: "spikyBall";
                                    startingPhase: 1 | 2;
                                  };
                                }
                              | {
                                  type: "spring";
                                  config: Record<string, any>;
                                };
                            /**
                             * relative chance of this recipe being chosen. Weights are relative to each
                             * other, so they need not add up to anything. 0 is allowed, but if every
                             * weight is 0 the recipes are chosen with equal probability.
                             * undefined is treated as 1
                             */
                            probabilityWeight?: number;
                          }[],
                        ];
                      }
                    | {
                        type: "pushableBlock";
                        config: Record<string, any>;
                      }
                    | {
                        type: "sceneryCrown";
                        config: {
                          planet:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                        };
                      }
                    | {
                        type: "sceneryPlayer";
                        config: {
                          which: "head" | "headOverHeels" | "heels";
                          startDirection:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "slidingBlock";
                        config: {
                          style: "book" | "puck";
                        };
                      }
                    | {
                        type: "slidingDeadly";
                        config: {
                          style: "spikyBall";
                          startingPhase: 1 | 2;
                        };
                      }
                    | {
                        type: "spring";
                        config: Record<string, any>;
                      };
                  /**
                   * how long between emissions?
                   */
                  period?: number;
                  /**
                   * how long to delay until the first emitting?
                   * after this time the first emit will happen, then all others will
                   * continue at the period interval.
                   * undefined is treated the same as 0
                   */
                  delay?: number;
                  /**
                   * how many total should this emitter emit? Null for no limit
                   */
                  maximum?: null | number;
                  /**
                   * How many items emitted from this emitter can be in the room at once?
                   * If undefined, no limit. If already this many items in the room, the
                   * items will have to be removed from the room before more can be emitted
                   * (for example, collecting an emitted pickup)
                   */
                  maximumAtOnce?: number;
                };
                rightState: {
                  lastEmittedAtRoomTime?: number;
                  quantityEmitted?: number;
                  playerInsideAtRoomTime?: number;
                  /**
                   * what does this emitter emit? Could be (potentially) any free item. Can
                   * also cycle through several recipes in order, or choose between them
                   * pseudo-randomly
                   */
                  emits?:
                    | {
                        type: "ball";
                        config: Record<string, any>;
                      }
                    | {
                        type: "charles";
                        config: {
                          activated?: false | true;
                        };
                      }
                    | {
                        type: "cyclic";
                        /**
                         * recipes emitted in order, starting again from the first after the last
                         */
                        cycle: [
                          (
                            | {
                                type: "ball";
                                config: Record<string, any>;
                              }
                            | {
                                type: "charles";
                                config: {
                                  activated?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction?:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "floatingText";
                                config: {
                                  /**
                                   * the lines of text to display, each rendered as a separate row
                                   */
                                  textLines: [string, ...string[]];
                                  /**
                                   * the room time when this floating text starts; used to calculate the rise animation age.
                                   * if not given, will start right away at time zero.
                                   * if given, will delay starting until this time
                                   */
                                  appearanceRoomTime?: number;
                                  /**
                                   * if true, lines oscillate horizontally as they rise
                                   */
                                  sway?: false | true;
                                };
                              }
                            | {
                                type: "monster";
                                config:
                                  | {
                                      which: "bubbleRobot";
                                      movement: "patrol-randomly-xy8";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "computerBot";
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "cyberman";
                                      activated:
                                        | "after-player-near"
                                        | "off"
                                        | "on"
                                        | {
                                            type: "after-player-near";
                                            wakeIfNearRadius: number;
                                          };
                                      movement: "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    }
                                  | {
                                      which: "dalek";
                                      movement: "patrol-randomly-diagonal";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephant";
                                      movement: "patrol-randomly-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephantHead";
                                      movement: "turn-to-player";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperor";
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperorsGuardian";
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "helicopterBug";
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "homingBot";
                                      movement: "towards-tripped-on-axis-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "monkey";
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "skiHead";
                                      activated: "off" | "on";
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                    }
                                  | {
                                      which: "turtle";
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    };
                              }
                            | {
                                type: "moveableDeadly";
                                config: {
                                  style: "deadFish";
                                };
                              }
                            | {
                                type: "movingPlatform";
                                config: {
                                  movement:
                                    | "back-forth"
                                    | "clockwise"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on-stand" | "on";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                };
                              }
                            | {
                                type: "pickup";
                                config:
                                  | {
                                      gives: "crown";
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "inline";
                                      markdown: [string, ...string[]] | string;
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "manual";
                                      page:
                                        | "bag"
                                        | "blacktooth"
                                        | "bookWorld"
                                        | "conveyorBelts"
                                        | "credits"
                                        | "crowns"
                                        | "cuddlyStuffedWhiteRabbits"
                                        | "doughnuts"
                                        | "egyptus"
                                        | "head"
                                        | "heels"
                                        | "hintsAndTips"
                                        | "historyOfTheBlacktoothEmpire"
                                        | "hooter"
                                        | "hushPuppies"
                                        | "installNative"
                                        | "installPwa"
                                        | "penitentiary"
                                        | "reincarnationFish"
                                        | "safari"
                                        | "springs"
                                        | "switches"
                                        | "swopKey"
                                        | "teleportBack"
                                        | "teleports"
                                        | "theEmperorsGuardian"
                                        | "theGame";
                                    }
                                  | {
                                      gives:
                                        | "bag"
                                        | "doughnuts"
                                        | "extra-life"
                                        | "fast"
                                        | "hooter"
                                        | "jumps"
                                        | "reincarnation"
                                        | "shield";
                                    };
                              }
                            | {
                                type: "portableBlock";
                                config: {
                                  style: "cube" | "drum" | "sticks";
                                };
                              }
                            | {
                                type: "portableTeleporter";
                                config: {
                                  times?: {
                                    x?: number;
                                    y?: number;
                                    z?: number;
                                  };
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  activatedIfPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                  /**
                                   * an item in the destination room this teleporter should go to - the
                                   * player will be moved to atop this item
                                   *
                                   * If not given, will find the (only teleporter) in the destination room
                                   *
                                   * note: not RoomItemId because that is the ids of items in *this* room, but this
                                   * is pointing to another room
                                   */
                                  toItemId?: string;
                                  /**
                                   * note that if the other room contains exactly one teleporter, we need not
                                   * give the position or the item.
                                   */
                                  toRoom?: string;
                                };
                              }
                            | {
                                type: "pushableBlock";
                                config: Record<string, any>;
                              }
                            | {
                                type: "sceneryCrown";
                                config: {
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                };
                              }
                            | {
                                type: "sceneryPlayer";
                                config: {
                                  which: "head" | "headOverHeels" | "heels";
                                  startDirection:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "slidingBlock";
                                config: {
                                  style: "book" | "puck";
                                };
                              }
                            | {
                                type: "slidingDeadly";
                                config: {
                                  style: "spikyBall";
                                  startingPhase: 1 | 2;
                                };
                              }
                            | {
                                type: "spring";
                                config: Record<string, any>;
                              }
                          ),
                          ...(
                            | {
                                type: "ball";
                                config: Record<string, any>;
                              }
                            | {
                                type: "charles";
                                config: {
                                  activated?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction?:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "floatingText";
                                config: {
                                  /**
                                   * the lines of text to display, each rendered as a separate row
                                   */
                                  textLines: [string, ...string[]];
                                  /**
                                   * the room time when this floating text starts; used to calculate the rise animation age.
                                   * if not given, will start right away at time zero.
                                   * if given, will delay starting until this time
                                   */
                                  appearanceRoomTime?: number;
                                  /**
                                   * if true, lines oscillate horizontally as they rise
                                   */
                                  sway?: false | true;
                                };
                              }
                            | {
                                type: "monster";
                                config:
                                  | {
                                      which: "bubbleRobot";
                                      movement: "patrol-randomly-xy8";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "computerBot";
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "cyberman";
                                      activated:
                                        | "after-player-near"
                                        | "off"
                                        | "on"
                                        | {
                                            type: "after-player-near";
                                            wakeIfNearRadius: number;
                                          };
                                      movement: "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                    }
                                  | {
                                      which: "dalek";
                                      movement: "patrol-randomly-diagonal";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephant";
                                      movement: "patrol-randomly-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "elephantHead";
                                      movement: "turn-to-player";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperor";
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "emperorsGuardian";
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "helicopterBug";
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius: number;
                                          };
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "homingBot";
                                      movement: "towards-tripped-on-axis-xy4";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "monkey";
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    }
                                  | {
                                      which: "skiHead";
                                      activated: "off" | "on";
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                    }
                                  | {
                                      which: "turtle";
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      startDirection:
                                        "away" | "left" | "right" | "towards";
                                      activated: "off" | "on";
                                    };
                              }
                            | {
                                type: "moveableDeadly";
                                config: {
                                  style: "deadFish";
                                };
                              }
                            | {
                                type: "movingPlatform";
                                config: {
                                  movement:
                                    | "back-forth"
                                    | "clockwise"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius: number;
                                      };
                                  activated: "off" | "on-stand" | "on";
                                  startDirection:
                                    "away" | "left" | "right" | "towards";
                                };
                              }
                            | {
                                type: "pickup";
                                config:
                                  | {
                                      gives: "crown";
                                      planet:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "inline";
                                      markdown: [string, ...string[]] | string;
                                    }
                                  | {
                                      gives: "scroll";
                                      source: "manual";
                                      page:
                                        | "bag"
                                        | "blacktooth"
                                        | "bookWorld"
                                        | "conveyorBelts"
                                        | "credits"
                                        | "crowns"
                                        | "cuddlyStuffedWhiteRabbits"
                                        | "doughnuts"
                                        | "egyptus"
                                        | "head"
                                        | "heels"
                                        | "hintsAndTips"
                                        | "historyOfTheBlacktoothEmpire"
                                        | "hooter"
                                        | "hushPuppies"
                                        | "installNative"
                                        | "installPwa"
                                        | "penitentiary"
                                        | "reincarnationFish"
                                        | "safari"
                                        | "springs"
                                        | "switches"
                                        | "swopKey"
                                        | "teleportBack"
                                        | "teleports"
                                        | "theEmperorsGuardian"
                                        | "theGame";
                                    }
                                  | {
                                      gives:
                                        | "bag"
                                        | "doughnuts"
                                        | "extra-life"
                                        | "fast"
                                        | "hooter"
                                        | "jumps"
                                        | "reincarnation"
                                        | "shield";
                                    };
                              }
                            | {
                                type: "portableBlock";
                                config: {
                                  style: "cube" | "drum" | "sticks";
                                };
                              }
                            | {
                                type: "portableTeleporter";
                                config: {
                                  times?: {
                                    x?: number;
                                    y?: number;
                                    z?: number;
                                  };
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  activatedIfPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                  /**
                                   * an item in the destination room this teleporter should go to - the
                                   * player will be moved to atop this item
                                   *
                                   * If not given, will find the (only teleporter) in the destination room
                                   *
                                   * note: not RoomItemId because that is the ids of items in *this* room, but this
                                   * is pointing to another room
                                   */
                                  toItemId?: string;
                                  /**
                                   * note that if the other room contains exactly one teleporter, we need not
                                   * give the position or the item.
                                   */
                                  toRoom?: string;
                                };
                              }
                            | {
                                type: "pushableBlock";
                                config: Record<string, any>;
                              }
                            | {
                                type: "sceneryCrown";
                                config: {
                                  planet:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
                                };
                              }
                            | {
                                type: "sceneryPlayer";
                                config: {
                                  which: "head" | "headOverHeels" | "heels";
                                  startDirection:
                                    | "away"
                                    | "awayLeft"
                                    | "awayRight"
                                    | "left"
                                    | "right"
                                    | "towards"
                                    | "towardsLeft"
                                    | "towardsRight";
                                };
                              }
                            | {
                                type: "slidingBlock";
                                config: {
                                  style: "book" | "puck";
                                };
                              }
                            | {
                                type: "slidingDeadly";
                                config: {
                                  style: "spikyBall";
                                  startingPhase: 1 | 2;
                                };
                              }
                            | {
                                type: "spring";
                                config: Record<string, any>;
                              }
                          )[],
                        ];
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction?:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "floatingText";
                        config: {
                          /**
                           * the lines of text to display, each rendered as a separate row
                           */
                          textLines: [string, ...string[]];
                          /**
                           * the room time when this floating text starts; used to calculate the rise animation age.
                           * if not given, will start right away at time zero.
                           * if given, will delay starting until this time
                           */
                          appearanceRoomTime?: number;
                          /**
                           * if true, lines oscillate horizontally as they rise
                           */
                          sway?: false | true;
                        };
                      }
                    | {
                        type: "monster";
                        config:
                          | {
                              which: "bubbleRobot";
                              movement: "patrol-randomly-xy8";
                              activated: "off" | "on";
                            }
                          | {
                              which: "computerBot";
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "cyberman";
                              activated:
                                | "after-player-near"
                                | "off"
                                | "on"
                                | {
                                    type: "after-player-near";
                                    wakeIfNearRadius: number;
                                  };
                              movement: "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                            }
                          | {
                              which: "dalek";
                              movement: "patrol-randomly-diagonal";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephant";
                              movement: "patrol-randomly-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "elephantHead";
                              movement: "turn-to-player";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperor";
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "emperorsGuardian";
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "helicopterBug";
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius: number;
                                  };
                              activated: "off" | "on";
                            }
                          | {
                              which: "homingBot";
                              movement: "towards-tripped-on-axis-xy4";
                              activated: "off" | "on";
                            }
                          | {
                              which: "monkey";
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            }
                          | {
                              which: "skiHead";
                              activated: "off" | "on";
                              movement: "back-forth" | "clockwise" | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                            }
                          | {
                              which: "turtle";
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              startDirection:
                                "away" | "left" | "right" | "towards";
                              activated: "off" | "on";
                            };
                      }
                    | {
                        type: "moveableDeadly";
                        config: {
                          style: "deadFish";
                        };
                      }
                    | {
                        type: "movingPlatform";
                        config: {
                          movement:
                            | "back-forth"
                            | "clockwise"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius: number;
                              };
                          activated: "off" | "on-stand" | "on";
                          startDirection: "away" | "left" | "right" | "towards";
                        };
                      }
                    | {
                        type: "pickup";
                        config:
                          | {
                              gives: "crown";
                              planet:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
                            }
                          | {
                              gives: "scroll";
                              source: "inline";
                              markdown: [string, ...string[]] | string;
                            }
                          | {
                              gives: "scroll";
                              source: "manual";
                              page:
                                | "bag"
                                | "blacktooth"
                                | "bookWorld"
                                | "conveyorBelts"
                                | "credits"
                                | "crowns"
                                | "cuddlyStuffedWhiteRabbits"
                                | "doughnuts"
                                | "egyptus"
                                | "head"
                                | "heels"
                                | "hintsAndTips"
                                | "historyOfTheBlacktoothEmpire"
                                | "hooter"
                                | "hushPuppies"
                                | "installNative"
                                | "installPwa"
                                | "penitentiary"
                                | "reincarnationFish"
                                | "safari"
                                | "springs"
                                | "switches"
                                | "swopKey"
                                | "teleportBack"
                                | "teleports"
                                | "theEmperorsGuardian"
                                | "theGame";
                            }
                          | {
                              gives:
                                | "bag"
                                | "doughnuts"
                                | "extra-life"
                                | "fast"
                                | "hooter"
                                | "jumps"
                                | "reincarnation"
                                | "shield";
                            };
                      }
                    | {
                        type: "portableBlock";
                        config: {
                          style: "cube" | "drum" | "sticks";
                        };
                      }
                    | {
                        type: "portableTeleporter";
                        config: {
                          times?: {
                            x?: number;
                            y?: number;
                            z?: number;
                          };
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          activatedIfPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                          /**
                           * an item in the destination room this teleporter should go to - the
                           * player will be moved to atop this item
                           *
                           * If not given, will find the (only teleporter) in the destination room
                           *
                           * note: not RoomItemId because that is the ids of items in *this* room, but this
                           * is pointing to another room
                           */
                          toItemId?: string;
                          /**
                           * note that if the other room contains exactly one teleporter, we need not
                           * give the position or the item.
                           */
                          toRoom?: string;
                        };
                      }
                    | {
                        type: "probabilistic";
                        /**
                         * one of these is chosen at random for each emission, pseudo-randomly from
                         * the emitter's hash and the room time, so the same emission at the same
                         * time in the same room always chooses the same recipe
                         */
                        choices: [
                          {
                            emits:
                              | {
                                  type: "ball";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    activated?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction?:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "floatingText";
                                  config: {
                                    /**
                                     * the lines of text to display, each rendered as a separate row
                                     */
                                    textLines: [string, ...string[]];
                                    /**
                                     * the room time when this floating text starts; used to calculate the rise animation age.
                                     * if not given, will start right away at time zero.
                                     * if given, will delay starting until this time
                                     */
                                    appearanceRoomTime?: number;
                                    /**
                                     * if true, lines oscillate horizontally as they rise
                                     */
                                    sway?: false | true;
                                  };
                                }
                              | {
                                  type: "monster";
                                  config:
                                    | {
                                        which: "bubbleRobot";
                                        movement: "patrol-randomly-xy8";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "computerBot";
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "cyberman";
                                        activated:
                                          | "after-player-near"
                                          | "off"
                                          | "on"
                                          | {
                                              type: "after-player-near";
                                              wakeIfNearRadius: number;
                                            };
                                        movement: "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      }
                                    | {
                                        which: "dalek";
                                        movement: "patrol-randomly-diagonal";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephant";
                                        movement: "patrol-randomly-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephantHead";
                                        movement: "turn-to-player";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperor";
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperorsGuardian";
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "helicopterBug";
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "homingBot";
                                        movement: "towards-tripped-on-axis-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "monkey";
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "skiHead";
                                        activated: "off" | "on";
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                      }
                                    | {
                                        which: "turtle";
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      };
                                }
                              | {
                                  type: "moveableDeadly";
                                  config: {
                                    style: "deadFish";
                                  };
                                }
                              | {
                                  type: "movingPlatform";
                                  config: {
                                    movement:
                                      | "back-forth"
                                      | "clockwise"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius: number;
                                        };
                                    activated: "off" | "on-stand" | "on";
                                    startDirection:
                                      "away" | "left" | "right" | "towards";
                                  };
                                }
                              | {
                                  type: "pickup";
                                  config:
                                    | {
                                        gives: "crown";
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "inline";
                                        markdown:
                                          [string, ...string[]] | string;
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "manual";
                                        page:
                                          | "bag"
                                          | "blacktooth"
                                          | "bookWorld"
                                          | "conveyorBelts"
                                          | "credits"
                                          | "crowns"
                                          | "cuddlyStuffedWhiteRabbits"
                                          | "doughnuts"
                                          | "egyptus"
                                          | "head"
                                          | "heels"
                                          | "hintsAndTips"
                                          | "historyOfTheBlacktoothEmpire"
                                          | "hooter"
                                          | "hushPuppies"
                                          | "installNative"
                                          | "installPwa"
                                          | "penitentiary"
                                          | "reincarnationFish"
                                          | "safari"
                                          | "springs"
                                          | "switches"
                                          | "swopKey"
                                          | "teleportBack"
                                          | "teleports"
                                          | "theEmperorsGuardian"
                                          | "theGame";
                                      }
                                    | {
                                        gives:
                                          | "bag"
                                          | "doughnuts"
                                          | "extra-life"
                                          | "fast"
                                          | "hooter"
                                          | "jumps"
                                          | "reincarnation"
                                          | "shield";
                                      };
                                }
                              | {
                                  type: "portableBlock";
                                  config: {
                                    style: "cube" | "drum" | "sticks";
                                  };
                                }
                              | {
                                  type: "portableTeleporter";
                                  config: {
                                    times?: {
                                      x?: number;
                                      y?: number;
                                      z?: number;
                                    };
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    activatedIfPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                    /**
                                     * an item in the destination room this teleporter should go to - the
                                     * player will be moved to atop this item
                                     *
                                     * If not given, will find the (only teleporter) in the destination room
                                     *
                                     * note: not RoomItemId because that is the ids of items in *this* room, but this
                                     * is pointing to another room
                                     */
                                    toItemId?: string;
                                    /**
                                     * note that if the other room contains exactly one teleporter, we need not
                                     * give the position or the item.
                                     */
                                    toRoom?: string;
                                  };
                                }
                              | {
                                  type: "pushableBlock";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "sceneryCrown";
                                  config: {
                                    planet:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                  };
                                }
                              | {
                                  type: "sceneryPlayer";
                                  config: {
                                    which: "head" | "headOverHeels" | "heels";
                                    startDirection:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "slidingBlock";
                                  config: {
                                    style: "book" | "puck";
                                  };
                                }
                              | {
                                  type: "slidingDeadly";
                                  config: {
                                    style: "spikyBall";
                                    startingPhase: 1 | 2;
                                  };
                                }
                              | {
                                  type: "spring";
                                  config: Record<string, any>;
                                };
                            /**
                             * relative chance of this recipe being chosen. Weights are relative to each
                             * other, so they need not add up to anything. 0 is allowed, but if every
                             * weight is 0 the recipes are chosen with equal probability.
                             * undefined is treated as 1
                             */
                            probabilityWeight?: number;
                          },
                          ...{
                            emits:
                              | {
                                  type: "ball";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    activated?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction?:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "floatingText";
                                  config: {
                                    /**
                                     * the lines of text to display, each rendered as a separate row
                                     */
                                    textLines: [string, ...string[]];
                                    /**
                                     * the room time when this floating text starts; used to calculate the rise animation age.
                                     * if not given, will start right away at time zero.
                                     * if given, will delay starting until this time
                                     */
                                    appearanceRoomTime?: number;
                                    /**
                                     * if true, lines oscillate horizontally as they rise
                                     */
                                    sway?: false | true;
                                  };
                                }
                              | {
                                  type: "monster";
                                  config:
                                    | {
                                        which: "bubbleRobot";
                                        movement: "patrol-randomly-xy8";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "computerBot";
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "cyberman";
                                        activated:
                                          | "after-player-near"
                                          | "off"
                                          | "on"
                                          | {
                                              type: "after-player-near";
                                              wakeIfNearRadius: number;
                                            };
                                        movement: "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                      }
                                    | {
                                        which: "dalek";
                                        movement: "patrol-randomly-diagonal";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephant";
                                        movement: "patrol-randomly-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "elephantHead";
                                        movement: "turn-to-player";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperor";
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "emperorsGuardian";
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "helicopterBug";
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius: number;
                                            };
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "homingBot";
                                        movement: "towards-tripped-on-axis-xy4";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "monkey";
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      }
                                    | {
                                        which: "skiHead";
                                        activated: "off" | "on";
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                      }
                                    | {
                                        which: "turtle";
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        startDirection:
                                          "away" | "left" | "right" | "towards";
                                        activated: "off" | "on";
                                      };
                                }
                              | {
                                  type: "moveableDeadly";
                                  config: {
                                    style: "deadFish";
                                  };
                                }
                              | {
                                  type: "movingPlatform";
                                  config: {
                                    movement:
                                      | "back-forth"
                                      | "clockwise"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius: number;
                                        };
                                    activated: "off" | "on-stand" | "on";
                                    startDirection:
                                      "away" | "left" | "right" | "towards";
                                  };
                                }
                              | {
                                  type: "pickup";
                                  config:
                                    | {
                                        gives: "crown";
                                        planet:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "inline";
                                        markdown:
                                          [string, ...string[]] | string;
                                      }
                                    | {
                                        gives: "scroll";
                                        source: "manual";
                                        page:
                                          | "bag"
                                          | "blacktooth"
                                          | "bookWorld"
                                          | "conveyorBelts"
                                          | "credits"
                                          | "crowns"
                                          | "cuddlyStuffedWhiteRabbits"
                                          | "doughnuts"
                                          | "egyptus"
                                          | "head"
                                          | "heels"
                                          | "hintsAndTips"
                                          | "historyOfTheBlacktoothEmpire"
                                          | "hooter"
                                          | "hushPuppies"
                                          | "installNative"
                                          | "installPwa"
                                          | "penitentiary"
                                          | "reincarnationFish"
                                          | "safari"
                                          | "springs"
                                          | "switches"
                                          | "swopKey"
                                          | "teleportBack"
                                          | "teleports"
                                          | "theEmperorsGuardian"
                                          | "theGame";
                                      }
                                    | {
                                        gives:
                                          | "bag"
                                          | "doughnuts"
                                          | "extra-life"
                                          | "fast"
                                          | "hooter"
                                          | "jumps"
                                          | "reincarnation"
                                          | "shield";
                                      };
                                }
                              | {
                                  type: "portableBlock";
                                  config: {
                                    style: "cube" | "drum" | "sticks";
                                  };
                                }
                              | {
                                  type: "portableTeleporter";
                                  config: {
                                    times?: {
                                      x?: number;
                                      y?: number;
                                      z?: number;
                                    };
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    activatedIfPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                    /**
                                     * an item in the destination room this teleporter should go to - the
                                     * player will be moved to atop this item
                                     *
                                     * If not given, will find the (only teleporter) in the destination room
                                     *
                                     * note: not RoomItemId because that is the ids of items in *this* room, but this
                                     * is pointing to another room
                                     */
                                    toItemId?: string;
                                    /**
                                     * note that if the other room contains exactly one teleporter, we need not
                                     * give the position or the item.
                                     */
                                    toRoom?: string;
                                  };
                                }
                              | {
                                  type: "pushableBlock";
                                  config: Record<string, any>;
                                }
                              | {
                                  type: "sceneryCrown";
                                  config: {
                                    planet:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
                                  };
                                }
                              | {
                                  type: "sceneryPlayer";
                                  config: {
                                    which: "head" | "headOverHeels" | "heels";
                                    startDirection:
                                      | "away"
                                      | "awayLeft"
                                      | "awayRight"
                                      | "left"
                                      | "right"
                                      | "towards"
                                      | "towardsLeft"
                                      | "towardsRight";
                                  };
                                }
                              | {
                                  type: "slidingBlock";
                                  config: {
                                    style: "book" | "puck";
                                  };
                                }
                              | {
                                  type: "slidingDeadly";
                                  config: {
                                    style: "spikyBall";
                                    startingPhase: 1 | 2;
                                  };
                                }
                              | {
                                  type: "spring";
                                  config: Record<string, any>;
                                };
                            /**
                             * relative chance of this recipe being chosen. Weights are relative to each
                             * other, so they need not add up to anything. 0 is allowed, but if every
                             * weight is 0 the recipes are chosen with equal probability.
                             * undefined is treated as 1
                             */
                            probabilityWeight?: number;
                          }[],
                        ];
                      }
                    | {
                        type: "pushableBlock";
                        config: Record<string, any>;
                      }
                    | {
                        type: "sceneryCrown";
                        config: {
                          planet:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
                        };
                      }
                    | {
                        type: "sceneryPlayer";
                        config: {
                          which: "head" | "headOverHeels" | "heels";
                          startDirection:
                            | "away"
                            | "awayLeft"
                            | "awayRight"
                            | "left"
                            | "right"
                            | "towards"
                            | "towardsLeft"
                            | "towardsRight";
                        };
                      }
                    | {
                        type: "slidingBlock";
                        config: {
                          style: "book" | "puck";
                        };
                      }
                    | {
                        type: "slidingDeadly";
                        config: {
                          style: "spikyBall";
                          startingPhase: 1 | 2;
                        };
                      }
                    | {
                        type: "spring";
                        config: Record<string, any>;
                      };
                  /**
                   * how long between emissions?
                   */
                  period?: number;
                  /**
                   * how long to delay until the first emitting?
                   * after this time the first emit will happen, then all others will
                   * continue at the period interval.
                   * undefined is treated the same as 0
                   */
                  delay?: number;
                  /**
                   * how many total should this emitter emit? Null for no limit
                   */
                  maximum?: null | number;
                  /**
                   * How many items emitted from this emitter can be in the room at once?
                   * If undefined, no limit. If already this many items in the room, the
                   * items will have to be removed from the room before more can be emitted
                   * (for example, collecting an emitted pickup)
                   */
                  maximumAtOnce?: number;
                };
              }
            | {
                expectType: "joystick";
                targets?: string[];
                leftState: {
                  /**
                   * item ids of all the items (probably Charles) that this joystick controls.
                   * if omitted, the joystick controls every charles in its room — which is
                   * how the original game always behaved.
                   */
                  controls?: string[];
                };
                rightState: {
                  /**
                   * item ids of all the items (probably Charles) that this joystick controls.
                   * if omitted, the joystick controls every charles in its room — which is
                   * how the original game always behaved.
                   */
                  controls?: string[];
                };
              }
            | {
                expectType: "lamp";
                targets?: string[];
                /**
                 * true is a shorthand for lamps that start activated (shining):
                 *   {leftState: {activated: true}, rightState: {activated: false}},
                 * false is shorthand for lamps that start deactivated:
                 *   {leftState: {activated: false}, rightState: {activated: true}},
                 */
                activates?: false | true;
                leftState?: {
                  /**
                   * if true, the lamp is shining (emitting its light beam)
                   */
                  activated?: false | true;
                };
                rightState?: {
                  /**
                   * if true, the lamp is shining (emitting its light beam)
                   */
                  activated?: false | true;
                };
              }
            | {
                expectType: "lift";
                targets?: string[];
                leftState: {
                  direction?: "down" | "up";
                  vels?: {
                    lift: {
                      x: number;
                      y: number;
                      z: number;
                    };
                  };
                  top?: number;
                  bottom?: number;
                };
                rightState: {
                  direction?: "down" | "up";
                  vels?: {
                    lift: {
                      x: number;
                      y: number;
                      z: number;
                    };
                  };
                  top?: number;
                  bottom?: number;
                };
              }
            | {
                expectType: "mirror";
                targets?: string[];
                /**
                 * the way the mirror turns (90°, to its other orientation) every time
                 * its controller changes setting
                 */
                rotates: "anticlockwise" | "clockwise";
              }
            | {
                expectType: "monster" | "movingPlatform";
                targets?: string[];
                /**
                 * true is a shorthand for monsters/platforms that are activated by default:
                 *   {leftState: {activated: true, everActivated:true}, rightState: {activated:false}},
                 * false is shorthand for monsters/platforms that are deactivated by default:
                 *   {leftState: {activated: false}, rightState: {activated: true, everActivated:true}},
                 */
                activates?: false | true;
                /**
                 * shortcut - gives this direction for left state and opposite direction for right state
                 */
                switchedDirection?: "away" | "left" | "right" | "towards";
                leftState?: {
                  /**
                   * if given, the item disappears after the specified interaction.
                   * This must be null (not undefined) so switches can tell the difference
                   * between having no setting, and having a setting to change to null
                   * when they make something not disappearing
                   */
                  disappearing?: {
                    on: "stand" | "touch";
                    /**
                     * if given, the item will disappear only if stood/touched by items of this type.
                     * Eg, set to ['head', 'heels', 'headOverHeels'] to make only when touched by the player
                     * or ['head'] eg for doughnuts that only head can collect
                     */
                    byType?: [
                      (
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "conveyor"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "emitter"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monster"
                        | "moveableDeadly"
                        | "movingPlatform"
                        | "outOfBounds"
                        | "particle"
                        | "pickup"
                        | "portableBlock"
                        | "portableTeleporter"
                        | "portal"
                        | "pushableBlock"
                        | "sceneryCrown"
                        | "sceneryPlayer"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "wall"
                      ),
                      ...(
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "conveyor"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "emitter"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monster"
                        | "moveableDeadly"
                        | "movingPlatform"
                        | "outOfBounds"
                        | "particle"
                        | "pickup"
                        | "portableBlock"
                        | "portableTeleporter"
                        | "portal"
                        | "pushableBlock"
                        | "sceneryCrown"
                        | "sceneryPlayer"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "wall"
                      )[],
                    ];
                  } | null;
                  /**
                   * activated for us is a boolean, not the many-states from the json config, ie it is stateful
                   * on if the item is currently activated (so they can render differently)
                   */
                  activated?: false | true;
                  /**
                   * if this item has ever been activated, in the lifetime of the room. Charging cybermen will
                   * have this flag as false so long as they are charging
                   */
                  everActivated?: false | true;
                  /**
                   * The item will be removed from the room after the room it is in has more than this roomTime.
                   * To guarantee removal on the next frame (effectively immediately)
                   * set to -1. Otherwise, can set to the current roomTime + duration of an animation
                   * that needs to play
                   *
                   * If null, the item is not scheduled for removal (the normal case)
                   */
                  expires?: null | number;
                };
                rightState?: {
                  /**
                   * if given, the item disappears after the specified interaction.
                   * This must be null (not undefined) so switches can tell the difference
                   * between having no setting, and having a setting to change to null
                   * when they make something not disappearing
                   */
                  disappearing?: {
                    on: "stand" | "touch";
                    /**
                     * if given, the item will disappear only if stood/touched by items of this type.
                     * Eg, set to ['head', 'heels', 'headOverHeels'] to make only when touched by the player
                     * or ['head'] eg for doughnuts that only head can collect
                     */
                    byType?: [
                      (
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "conveyor"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "emitter"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monster"
                        | "moveableDeadly"
                        | "movingPlatform"
                        | "outOfBounds"
                        | "particle"
                        | "pickup"
                        | "portableBlock"
                        | "portableTeleporter"
                        | "portal"
                        | "pushableBlock"
                        | "sceneryCrown"
                        | "sceneryPlayer"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "wall"
                      ),
                      ...(
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "conveyor"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "emitter"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monster"
                        | "moveableDeadly"
                        | "movingPlatform"
                        | "outOfBounds"
                        | "particle"
                        | "pickup"
                        | "portableBlock"
                        | "portableTeleporter"
                        | "portal"
                        | "pushableBlock"
                        | "sceneryCrown"
                        | "sceneryPlayer"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "wall"
                      )[],
                    ];
                  } | null;
                  /**
                   * activated for us is a boolean, not the many-states from the json config, ie it is stateful
                   * on if the item is currently activated (so they can render differently)
                   */
                  activated?: false | true;
                  /**
                   * if this item has ever been activated, in the lifetime of the room. Charging cybermen will
                   * have this flag as false so long as they are charging
                   */
                  everActivated?: false | true;
                  /**
                   * The item will be removed from the room after the room it is in has more than this roomTime.
                   * To guarantee removal on the next frame (effectively immediately)
                   * set to -1. Otherwise, can set to the current roomTime + duration of an animation
                   * that needs to play
                   *
                   * If null, the item is not scheduled for removal (the normal case)
                   */
                  expires?: null | number;
                };
              }
            | {
                expectType: "switch";
                targets?: string[];
                /**
                 * this switch will flip the other switch when it is flipped
                 */
                flip: true;
              }
            | {
                expectType: "teleporter";
                targets?: string[];
                leftState: {
                  toRoom: string;
                  toItem: string;
                };
                rightState: {
                  toRoom: string;
                  toItem: string;
                };
              }
          )[];
        };
      }
    | {
        type: "wall";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          direction: "away" | "left" | "right" | "towards";
          /**
           * the tiles to show - the length of this array also determines the size of the wall
           */
          tiles: [any, ...any[]];
        };
      }
  >;
  meta?: {
    /**
     * subRooms are used for the map for rooms which were modelled as multiple rooms
     * in the original game, or for the whole room in some cases to preserve same-shame between
     * big and small rooms
     */
    subRooms?:
      | {
          "*": {
            above?: {
              room: string;
              subRoom?: string;
            };
            below?: {
              room: string;
              subRoom?: string;
            };
            nonContiguousRelationship?: {
              with: {
                room: string;
                subRoom?: string;
              };
              gridOffset: {
                x: number;
                y: number;
                z: number;
              };
            };
          };
        }
      | Record<
          string,
          {
            above?: {
              room: string;
              subRoom?: string;
            };
            below?: {
              room: string;
              subRoom?: string;
            };
            nonContiguousRelationship?: {
              with: {
                room: string;
                subRoom?: string;
              };
              gridOffset: {
                x: number;
                y: number;
                z: number;
              };
            };
            /**
             * the grid position (on the map) of this sub-room
             */
            gridPosition: {
              x: number;
              y: number;
            };
            /**
             * where the sub-room actually starts and ends once loaded (so we
             * can work out which sub-room items are in while the game is in-play)
             */
            physicalPosition: {
              from: {
                x: number;
                y: number;
              };
              to: {
                x: number;
                y: number;
              };
            };
          }
        >;
    label?: {
      direction: "away" | "left" | "right" | "towards";
      text: string;
    };
    /**
     * a decorative set piece to draw into this room on the map
     */
    roomDecoration?: "arrowLeft" | "crossover" | "divideAlongY";
  };
};
