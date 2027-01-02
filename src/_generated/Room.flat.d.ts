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
        type: "bubbleRobot";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "patrol-randomly-xy8";
          disabled?: false | true;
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
              controls: (
                | {
                    expectType: "block";
                    itemIds?: string[];
                    /**
                     * if true, equivalent to the on state not disappearing, the off state disappearing on stand
                     * if false, equivalent to the on state disappearing on stand, the off state not disappearing
                     */
                    makesStable: boolean;
                  }
                | {
                    expectType: "block";
                    itemIds?: string[];
                    trueState: {
                      disappearing?: {
                        on: "stand";
                      };
                    };
                    falseState: {
                      disappearing?: null;
                    };
                  }
                | {
                    expectType: "button" | "switch" | "timer";
                    itemIds?: string[];
                    /**
                     * shorthand for the controllers disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "charles";
                    itemIds?: string[];
                    /**
                     * shorthand for charles bots disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "conveyor";
                    itemIds?: string[];
                    /**
                     * shorthand for conveyors disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    /**
                     * true means the on setting reverses the conveyor (opposite of config direction),
                     * false means the off setting reverses it.
                     * "reverse" = set direction to the opposite of the item's config.direction.
                     */
                    reverses?: false | true;
                    trueState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    falseState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                  }
                | {
                    expectType: "deadlyBlock";
                    itemIds?: string[];
                    /**
                     * shorthand for deadly blocks disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "emitter";
                    itemIds?: string[];
                    /**
                     * shorthand for emitters disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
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
                            config: Record<string, never>;
                          }
                        | {
                            type: "bubbleRobot";
                            config: {
                              movement: "patrol-randomly-xy8";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "charles";
                            config: {
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "computerBot";
                            config: {
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "cyberman";
                            config: {
                              movement: "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?:
                                | "until-player-near"
                                | {
                                    type: "until-player-near";
                                    wakeIfNearRadius?: number;
                                  }
                                | false
                                | true;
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
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "dalek";
                            config: {
                              movement: "patrol-randomly-diagonal";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephant";
                            config: {
                              movement: "patrol-randomly-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephantHead";
                            config: {
                              movement: "turn-to-player";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperor";
                            config: {
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperorsGuardian";
                            config: {
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction:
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
                            type: "helicopterBug";
                            config: {
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "homingBot";
                            config: {
                              movement: "towards-tripped-on-axis-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "monkey";
                            config: {
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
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
                                    walkTowardsRadius?: number;
                                  };
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: "until-stand" | false | true;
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
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              disabledUntilPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                              direction:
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
                            type: "skiHead";
                            config: {
                              movement: "back-forth" | "clockwise" | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                              disabled?: false | true;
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
                          }
                        | {
                            type: "turtle";
                            config: {
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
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
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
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
                            config: Record<string, never>;
                          }
                        | {
                            type: "bubbleRobot";
                            config: {
                              movement: "patrol-randomly-xy8";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "charles";
                            config: {
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "computerBot";
                            config: {
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "cyberman";
                            config: {
                              movement: "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?:
                                | "until-player-near"
                                | {
                                    type: "until-player-near";
                                    wakeIfNearRadius?: number;
                                  }
                                | false
                                | true;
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
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "dalek";
                            config: {
                              movement: "patrol-randomly-diagonal";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephant";
                            config: {
                              movement: "patrol-randomly-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephantHead";
                            config: {
                              movement: "turn-to-player";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperor";
                            config: {
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperorsGuardian";
                            config: {
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction:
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
                            type: "helicopterBug";
                            config: {
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "homingBot";
                            config: {
                              movement: "towards-tripped-on-axis-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "monkey";
                            config: {
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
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
                                    walkTowardsRadius?: number;
                                  };
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: "until-stand" | false | true;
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
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              disabledUntilPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                              direction:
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
                            type: "skiHead";
                            config: {
                              movement: "back-forth" | "clockwise" | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                              disabled?: false | true;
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
                          }
                        | {
                            type: "turtle";
                            config: {
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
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
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "joystick";
                    itemIds?: string[];
                    /**
                     * shorthand for joysticks disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      /**
                       * disabled joysticks don't control anything until a controller enables them
                       */
                      disabled?: false | true;
                      /**
                       * item ids of all the items (probably Charles) that this joystick controls.
                       * if omitted, the joystick controls every charles in its room — which is
                       * how the original game always behaved.
                       */
                      controls?: string[];
                    };
                    falseState?: {
                      /**
                       * disabled joysticks don't control anything until a controller enables them
                       */
                      disabled?: false | true;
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
                    itemIds?: string[];
                    /**
                     * shorthand for lamps disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      /**
                       * if true, the lamp is not shining (emitting its light beam)
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * if true, the lamp is not shining (emitting its light beam)
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "lift";
                    itemIds?: string[];
                    /**
                     * shorthand for lifts disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * which way the lift starts going
                       */
                      direction?: "down" | "up";
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * which way the lift starts going
                       */
                      direction?: "down" | "up";
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "mirror";
                    itemIds?: string[];
                    /**
                     * the way the mirror turns (90°, to its other orientation) every time
                     * its controller changes setting
                     */
                    rotates: "anticlockwise" | "clockwise";
                  }
                | {
                    expectType: "switch";
                    itemIds?: string[];
                    /**
                     * this switch will flip the other switch when it is flipped
                     */
                    flip: true;
                  }
                | {
                    expectType: "teleporter";
                    itemIds?: string[];
                    trueState: {
                      toRoom: string;
                      toItem: string;
                    };
                    falseState: {
                      toRoom: string;
                      toItem: string;
                    };
                  }
                | {
                    expectType:
                      | "bubbleRobot"
                      | "dalek"
                      | "elephant"
                      | "emperor"
                      | "emperorsGuardian"
                      | "helicopterBug"
                      | "homingBot";
                    itemIds?: string[];
                    /**
                     * shorthand for monsters/platforms disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
                     *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    falseState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    expectType:
                      | "computerBot"
                      | "cyberman"
                      | "elephantHead"
                      | "monkey"
                      | "movingPlatform"
                      | "skiHead"
                      | "turtle";
                    itemIds?: string[];
                    /**
                     * shorthand for monsters/platforms disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
                     *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    falseState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    /**
                     * shorthand for facing this direction in the on setting and the opposite
                     * direction in the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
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
          disabled?: false | true;
        };
      }
    | {
        type: "computerBot";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement:
            "patrol-randomly-xy4-and-reverse" | "towards-on-shortest-axis-xy4";
          direction: "away" | "left" | "right" | "towards";
          disabled?: false | true;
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
        type: "cyberman";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "towards-on-shortest-axis-xy4";
          direction: "away" | "left" | "right" | "towards";
          disabled?:
            | "until-player-near"
            | {
                type: "until-player-near";
                wakeIfNearRadius?: number;
              }
            | false
            | true;
        };
      }
    | {
        type: "dalek";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "patrol-randomly-diagonal";
          disabled?: false | true;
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
          toItemId?: string;
          meta?: {
            toSubRoom?: string;
          };
          direction: "away" | "left" | "right" | "towards";
        };
      }
    | {
        type: "elephant";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "patrol-randomly-xy4";
          disabled?: false | true;
        };
      }
    | {
        type: "elephantHead";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "turn-to-player";
          direction: "away" | "left" | "right" | "towards";
          disabled?: false | true;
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
                config: Record<string, never>;
              }
            | {
                type: "bubbleRobot";
                config: {
                  movement: "patrol-randomly-xy8";
                  disabled?: false | true;
                };
              }
            | {
                type: "charles";
                config: {
                  disabled?: false | true;
                };
              }
            | {
                type: "computerBot";
                config: {
                  movement:
                    | "patrol-randomly-xy4-and-reverse"
                    | "towards-on-shortest-axis-xy4";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                };
              }
            | {
                type: "cyberman";
                config: {
                  movement: "towards-on-shortest-axis-xy4";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?:
                    | "until-player-near"
                    | {
                        type: "until-player-near";
                        wakeIfNearRadius?: number;
                      }
                    | false
                    | true;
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
                        config: Record<string, never>;
                      }
                    | {
                        type: "bubbleRobot";
                        config: {
                          movement: "patrol-randomly-xy8";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "charles";
                        config: {
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "computerBot";
                        config: {
                          movement:
                            | "patrol-randomly-xy4-and-reverse"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "cyberman";
                        config: {
                          movement: "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?:
                            | "until-player-near"
                            | {
                                type: "until-player-near";
                                wakeIfNearRadius?: number;
                              }
                            | false
                            | true;
                        };
                      }
                    | {
                        type: "dalek";
                        config: {
                          movement: "patrol-randomly-diagonal";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephant";
                        config: {
                          movement: "patrol-randomly-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephantHead";
                        config: {
                          movement: "turn-to-player";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperor";
                        config: {
                          movement:
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperorsGuardian";
                        config: {
                          movement:
                            | "towards-analogue-unless-planet-crowns"
                            | {
                                type: "towards-analogue-unless-planet-crowns";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction:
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
                        type: "helicopterBug";
                        config: {
                          movement:
                            | "patrol-randomly-xy8"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "homingBot";
                        config: {
                          movement: "towards-tripped-on-axis-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "monkey";
                        config: {
                          movement:
                            | "patrol-randomly-xy4"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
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
                                walkTowardsRadius?: number;
                              };
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: "until-stand" | false | true;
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
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          disabledUntilPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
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
                          direction:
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
                        type: "skiHead";
                        config: {
                          movement: "back-forth" | "clockwise" | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          style: "greenAndPink" | "starsAndStripes";
                          disabled?: false | true;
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
                      }
                    | {
                        type: "turtle";
                        config: {
                          movement:
                            | "anticlockwise"
                            | "back-forth"
                            | "clockwise"
                            | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                  ),
                  ...(
                    | {
                        type: "ball";
                        config: Record<string, never>;
                      }
                    | {
                        type: "bubbleRobot";
                        config: {
                          movement: "patrol-randomly-xy8";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "charles";
                        config: {
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "computerBot";
                        config: {
                          movement:
                            | "patrol-randomly-xy4-and-reverse"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "cyberman";
                        config: {
                          movement: "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?:
                            | "until-player-near"
                            | {
                                type: "until-player-near";
                                wakeIfNearRadius?: number;
                              }
                            | false
                            | true;
                        };
                      }
                    | {
                        type: "dalek";
                        config: {
                          movement: "patrol-randomly-diagonal";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephant";
                        config: {
                          movement: "patrol-randomly-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephantHead";
                        config: {
                          movement: "turn-to-player";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperor";
                        config: {
                          movement:
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperorsGuardian";
                        config: {
                          movement:
                            | "towards-analogue-unless-planet-crowns"
                            | {
                                type: "towards-analogue-unless-planet-crowns";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction:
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
                        type: "helicopterBug";
                        config: {
                          movement:
                            | "patrol-randomly-xy8"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "homingBot";
                        config: {
                          movement: "towards-tripped-on-axis-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "monkey";
                        config: {
                          movement:
                            | "patrol-randomly-xy4"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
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
                                walkTowardsRadius?: number;
                              };
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: "until-stand" | false | true;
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
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          disabledUntilPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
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
                          direction:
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
                        type: "skiHead";
                        config: {
                          movement: "back-forth" | "clockwise" | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          style: "greenAndPink" | "starsAndStripes";
                          disabled?: false | true;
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
                      }
                    | {
                        type: "turtle";
                        config: {
                          movement:
                            | "anticlockwise"
                            | "back-forth"
                            | "clockwise"
                            | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                  )[],
                ];
              }
            | {
                type: "dalek";
                config: {
                  movement: "patrol-randomly-diagonal";
                  disabled?: false | true;
                };
              }
            | {
                type: "elephant";
                config: {
                  movement: "patrol-randomly-xy4";
                  disabled?: false | true;
                };
              }
            | {
                type: "elephantHead";
                config: {
                  movement: "turn-to-player";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                };
              }
            | {
                type: "emperor";
                config: {
                  movement:
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  disabled?: false | true;
                };
              }
            | {
                type: "emperorsGuardian";
                config: {
                  movement:
                    | "towards-analogue-unless-planet-crowns"
                    | {
                        type: "towards-analogue-unless-planet-crowns";
                        walkTowardsRadius?: number;
                      };
                  disabled?: false | true;
                };
              }
            | {
                type: "firedDoughnut";
                config: {
                  direction:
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
                type: "helicopterBug";
                config: {
                  movement:
                    | "patrol-randomly-xy8"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  disabled?: false | true;
                };
              }
            | {
                type: "homingBot";
                config: {
                  movement: "towards-tripped-on-axis-xy4";
                  disabled?: false | true;
                };
              }
            | {
                type: "monkey";
                config: {
                  movement:
                    "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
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
                        walkTowardsRadius?: number;
                      };
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: "until-stand" | false | true;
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
                  /**
                   * the teleporter only works once this planet has been liberated (its crown
                   * collected); always works when not given
                   */
                  disabledUntilPlanetLiberated?:
                    | "blacktooth"
                    | "bookworld"
                    | "egyptus"
                    | "penitentiary"
                    | "safari";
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
                          type: "bubbleRobot";
                          config: {
                            movement: "patrol-randomly-xy8";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "charles";
                          config: {
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "computerBot";
                          config: {
                            movement:
                              | "patrol-randomly-xy4-and-reverse"
                              | "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "cyberman";
                          config: {
                            movement: "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?:
                              | "until-player-near"
                              | {
                                  type: "until-player-near";
                                  wakeIfNearRadius?: number;
                                }
                              | false
                              | true;
                          };
                        }
                      | {
                          type: "dalek";
                          config: {
                            movement: "patrol-randomly-diagonal";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephant";
                          config: {
                            movement: "patrol-randomly-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephantHead";
                          config: {
                            movement: "turn-to-player";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "emperor";
                          config: {
                            movement:
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius?: number;
                                };
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "emperorsGuardian";
                          config: {
                            movement:
                              | "towards-analogue-unless-planet-crowns"
                              | {
                                  type: "towards-analogue-unless-planet-crowns";
                                  walkTowardsRadius?: number;
                                };
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "firedDoughnut";
                          config: {
                            direction:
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
                          type: "helicopterBug";
                          config: {
                            movement:
                              | "patrol-randomly-xy8"
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius?: number;
                                };
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "homingBot";
                          config: {
                            movement: "towards-tripped-on-axis-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "monkey";
                          config: {
                            movement:
                              | "patrol-randomly-xy4"
                              | "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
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
                                  walkTowardsRadius?: number;
                                };
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: "until-stand" | false | true;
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
                            /**
                             * the teleporter only works once this planet has been liberated (its crown
                             * collected); always works when not given
                             */
                            disabledUntilPlanetLiberated?:
                              | "blacktooth"
                              | "bookworld"
                              | "egyptus"
                              | "penitentiary"
                              | "safari";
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
                            direction:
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
                          type: "skiHead";
                          config: {
                            movement: "back-forth" | "clockwise" | "forwards";
                            direction: "away" | "left" | "right" | "towards";
                            style: "greenAndPink" | "starsAndStripes";
                            disabled?: false | true;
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
                        }
                      | {
                          type: "turtle";
                          config: {
                            movement:
                              | "anticlockwise"
                              | "back-forth"
                              | "clockwise"
                              | "forwards";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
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
                          type: "bubbleRobot";
                          config: {
                            movement: "patrol-randomly-xy8";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "charles";
                          config: {
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "computerBot";
                          config: {
                            movement:
                              | "patrol-randomly-xy4-and-reverse"
                              | "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "cyberman";
                          config: {
                            movement: "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?:
                              | "until-player-near"
                              | {
                                  type: "until-player-near";
                                  wakeIfNearRadius?: number;
                                }
                              | false
                              | true;
                          };
                        }
                      | {
                          type: "dalek";
                          config: {
                            movement: "patrol-randomly-diagonal";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephant";
                          config: {
                            movement: "patrol-randomly-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephantHead";
                          config: {
                            movement: "turn-to-player";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "emperor";
                          config: {
                            movement:
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius?: number;
                                };
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "emperorsGuardian";
                          config: {
                            movement:
                              | "towards-analogue-unless-planet-crowns"
                              | {
                                  type: "towards-analogue-unless-planet-crowns";
                                  walkTowardsRadius?: number;
                                };
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "firedDoughnut";
                          config: {
                            direction:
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
                          type: "helicopterBug";
                          config: {
                            movement:
                              | "patrol-randomly-xy8"
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius?: number;
                                };
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "homingBot";
                          config: {
                            movement: "towards-tripped-on-axis-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "monkey";
                          config: {
                            movement:
                              | "patrol-randomly-xy4"
                              | "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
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
                                  walkTowardsRadius?: number;
                                };
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: "until-stand" | false | true;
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
                            /**
                             * the teleporter only works once this planet has been liberated (its crown
                             * collected); always works when not given
                             */
                            disabledUntilPlanetLiberated?:
                              | "blacktooth"
                              | "bookworld"
                              | "egyptus"
                              | "penitentiary"
                              | "safari";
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
                            direction:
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
                          type: "skiHead";
                          config: {
                            movement: "back-forth" | "clockwise" | "forwards";
                            direction: "away" | "left" | "right" | "towards";
                            style: "greenAndPink" | "starsAndStripes";
                            disabled?: false | true;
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
                        }
                      | {
                          type: "turtle";
                          config: {
                            movement:
                              | "anticlockwise"
                              | "back-forth"
                              | "clockwise"
                              | "forwards";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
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
                  direction:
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
                type: "skiHead";
                config: {
                  movement: "back-forth" | "clockwise" | "forwards";
                  direction: "away" | "left" | "right" | "towards";
                  style: "greenAndPink" | "starsAndStripes";
                  disabled?: false | true;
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
              }
            | {
                type: "turtle";
                config: {
                  movement:
                    "anticlockwise" | "back-forth" | "clockwise" | "forwards";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                };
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
           * offset in blocks applied to the emission position
           */
          offset?: {
            x?: number;
            y?: number;
            z?: number;
          };
          /**
           * if true, only emits while the currently selected player overlaps the emitter's bounds; timing resets on each entry
           */
          whenPlayerInside?: false | true;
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
          /**
           * disabled emitters don't emit until a controller enables them
           */
          disabled?: false | true;
        };
      }
    | {
        type: "emperor";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement:
            | "towards-analogue"
            | {
                type: "towards-analogue";
                walkTowardsRadius?: number;
              };
          disabled?: false | true;
        };
      }
    | {
        type: "emperorsGuardian";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement:
            | "towards-analogue-unless-planet-crowns"
            | {
                type: "towards-analogue-unless-planet-crowns";
                walkTowardsRadius?: number;
              };
          disabled?: false | true;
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
          direction:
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
        type: "helicopterBug";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement:
            | "patrol-randomly-xy8"
            | "towards-analogue"
            | {
                type: "towards-analogue";
                walkTowardsRadius?: number;
              };
          disabled?: false | true;
        };
      }
    | {
        type: "homingBot";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "towards-tripped-on-axis-xy4";
          disabled?: false | true;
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
          /**
           * disabled joysticks don't control anything until a controller enables them
           */
          disabled?: false | true;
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
           * the direction the lamp shines its light beam in, when not disabled
           */
          direction: "away" | "left" | "right" | "towards";
          /**
           * if the lamp starts disabled (not shining) when the room loads.
           * undefined is treated as false
           */
          disabled?: false | true;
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
           * which way the lift starts going
           */
          direction: "down" | "up";
          /**
           * disabled lifts don't move until a controller enables them
           */
          disabled?: false | true;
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
        type: "monkey";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
          direction: "away" | "left" | "right" | "towards";
          disabled?: false | true;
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
                walkTowardsRadius?: number;
              };
          direction: "away" | "left" | "right" | "towards";
          disabled?: "until-stand" | false | true;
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
          which: "head" | "heels";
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
          /**
           * the teleporter only works once this planet has been liberated (its crown
           * collected); always works when not given
           */
          disabledUntilPlanetLiberated?:
            "blacktooth" | "bookworld" | "egyptus" | "penitentiary" | "safari";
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
          direction:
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
        type: "skiHead";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "back-forth" | "clockwise" | "forwards";
          direction: "away" | "left" | "right" | "towards";
          style: "greenAndPink" | "starsAndStripes";
          disabled?: false | true;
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
              initiallyOn: boolean;
              /**
               * disabled switches can't be toggled until a controller enables them
               */
              disabled?: false | true;
              /**
               * this switch targets items in the room. This is the default, so
               * also used if undefined
               */
              type?: "in-room";
              controls: (
                | {
                    expectType: "block";
                    itemIds?: string[];
                    /**
                     * if true, equivalent to the on state not disappearing, the off state disappearing on stand
                     * if false, equivalent to the on state disappearing on stand, the off state not disappearing
                     */
                    makesStable: boolean;
                  }
                | {
                    expectType: "block";
                    itemIds?: string[];
                    trueState: {
                      disappearing?: {
                        on: "stand";
                      };
                    };
                    falseState: {
                      disappearing?: null;
                    };
                  }
                | {
                    expectType: "button" | "switch" | "timer";
                    itemIds?: string[];
                    /**
                     * shorthand for the controllers disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "charles";
                    itemIds?: string[];
                    /**
                     * shorthand for charles bots disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "conveyor";
                    itemIds?: string[];
                    /**
                     * shorthand for conveyors disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    /**
                     * true means the on setting reverses the conveyor (opposite of config direction),
                     * false means the off setting reverses it.
                     * "reverse" = set direction to the opposite of the item's config.direction.
                     */
                    reverses?: false | true;
                    trueState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    falseState?: {
                      disabled?: false | true;
                      direction?: "away" | "left" | "right" | "towards";
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                  }
                | {
                    expectType: "deadlyBlock";
                    itemIds?: string[];
                    /**
                     * shorthand for deadly blocks disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "emitter";
                    itemIds?: string[];
                    /**
                     * shorthand for emitters disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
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
                            config: Record<string, never>;
                          }
                        | {
                            type: "bubbleRobot";
                            config: {
                              movement: "patrol-randomly-xy8";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "charles";
                            config: {
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "computerBot";
                            config: {
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "cyberman";
                            config: {
                              movement: "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?:
                                | "until-player-near"
                                | {
                                    type: "until-player-near";
                                    wakeIfNearRadius?: number;
                                  }
                                | false
                                | true;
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
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "dalek";
                            config: {
                              movement: "patrol-randomly-diagonal";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephant";
                            config: {
                              movement: "patrol-randomly-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephantHead";
                            config: {
                              movement: "turn-to-player";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperor";
                            config: {
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperorsGuardian";
                            config: {
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction:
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
                            type: "helicopterBug";
                            config: {
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "homingBot";
                            config: {
                              movement: "towards-tripped-on-axis-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "monkey";
                            config: {
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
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
                                    walkTowardsRadius?: number;
                                  };
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: "until-stand" | false | true;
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
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              disabledUntilPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                              direction:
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
                            type: "skiHead";
                            config: {
                              movement: "back-forth" | "clockwise" | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                              disabled?: false | true;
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
                          }
                        | {
                            type: "turtle";
                            config: {
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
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
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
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
                            config: Record<string, never>;
                          }
                        | {
                            type: "bubbleRobot";
                            config: {
                              movement: "patrol-randomly-xy8";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "charles";
                            config: {
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "computerBot";
                            config: {
                              movement:
                                | "patrol-randomly-xy4-and-reverse"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "cyberman";
                            config: {
                              movement: "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?:
                                | "until-player-near"
                                | {
                                    type: "until-player-near";
                                    wakeIfNearRadius?: number;
                                  }
                                | false
                                | true;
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
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              ),
                              ...(
                                | {
                                    type: "ball";
                                    config: Record<string, never>;
                                  }
                                | {
                                    type: "bubbleRobot";
                                    config: {
                                      movement: "patrol-randomly-xy8";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "charles";
                                    config: {
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "computerBot";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4-and-reverse"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "cyberman";
                                    config: {
                                      movement: "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?:
                                        | "until-player-near"
                                        | {
                                            type: "until-player-near";
                                            wakeIfNearRadius?: number;
                                          }
                                        | false
                                        | true;
                                    };
                                  }
                                | {
                                    type: "dalek";
                                    config: {
                                      movement: "patrol-randomly-diagonal";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephant";
                                    config: {
                                      movement: "patrol-randomly-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "elephantHead";
                                    config: {
                                      movement: "turn-to-player";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperor";
                                    config: {
                                      movement:
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "emperorsGuardian";
                                    config: {
                                      movement:
                                        | "towards-analogue-unless-planet-crowns"
                                        | {
                                            type: "towards-analogue-unless-planet-crowns";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "firedDoughnut";
                                    config: {
                                      direction:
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
                                    type: "helicopterBug";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy8"
                                        | "towards-analogue"
                                        | {
                                            type: "towards-analogue";
                                            walkTowardsRadius?: number;
                                          };
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "homingBot";
                                    config: {
                                      movement: "towards-tripped-on-axis-xy4";
                                      disabled?: false | true;
                                    };
                                  }
                                | {
                                    type: "monkey";
                                    config: {
                                      movement:
                                        | "patrol-randomly-xy4"
                                        | "towards-on-shortest-axis-xy4";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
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
                                            walkTowardsRadius?: number;
                                          };
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: "until-stand" | false | true;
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
                                      /**
                                       * the teleporter only works once this planet has been liberated (its crown
                                       * collected); always works when not given
                                       */
                                      disabledUntilPlanetLiberated?:
                                        | "blacktooth"
                                        | "bookworld"
                                        | "egyptus"
                                        | "penitentiary"
                                        | "safari";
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
                                      direction:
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
                                    type: "skiHead";
                                    config: {
                                      movement:
                                        "back-forth" | "clockwise" | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      style: "greenAndPink" | "starsAndStripes";
                                      disabled?: false | true;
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
                                  }
                                | {
                                    type: "turtle";
                                    config: {
                                      movement:
                                        | "anticlockwise"
                                        | "back-forth"
                                        | "clockwise"
                                        | "forwards";
                                      direction:
                                        "away" | "left" | "right" | "towards";
                                      disabled?: false | true;
                                    };
                                  }
                              )[],
                            ];
                          }
                        | {
                            type: "dalek";
                            config: {
                              movement: "patrol-randomly-diagonal";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephant";
                            config: {
                              movement: "patrol-randomly-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "elephantHead";
                            config: {
                              movement: "turn-to-player";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperor";
                            config: {
                              movement:
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "emperorsGuardian";
                            config: {
                              movement:
                                | "towards-analogue-unless-planet-crowns"
                                | {
                                    type: "towards-analogue-unless-planet-crowns";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "firedDoughnut";
                            config: {
                              direction:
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
                            type: "helicopterBug";
                            config: {
                              movement:
                                | "patrol-randomly-xy8"
                                | "towards-analogue"
                                | {
                                    type: "towards-analogue";
                                    walkTowardsRadius?: number;
                                  };
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "homingBot";
                            config: {
                              movement: "towards-tripped-on-axis-xy4";
                              disabled?: false | true;
                            };
                          }
                        | {
                            type: "monkey";
                            config: {
                              movement:
                                | "patrol-randomly-xy4"
                                | "towards-on-shortest-axis-xy4";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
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
                                    walkTowardsRadius?: number;
                                  };
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: "until-stand" | false | true;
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
                              /**
                               * the teleporter only works once this planet has been liberated (its crown
                               * collected); always works when not given
                               */
                              disabledUntilPlanetLiberated?:
                                | "blacktooth"
                                | "bookworld"
                                | "egyptus"
                                | "penitentiary"
                                | "safari";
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                                      type: "bubbleRobot";
                                      config: {
                                        movement: "patrol-randomly-xy8";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "charles";
                                      config: {
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "computerBot";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4-and-reverse"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "cyberman";
                                      config: {
                                        movement: "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?:
                                          | "until-player-near"
                                          | {
                                              type: "until-player-near";
                                              wakeIfNearRadius?: number;
                                            }
                                          | false
                                          | true;
                                      };
                                    }
                                  | {
                                      type: "dalek";
                                      config: {
                                        movement: "patrol-randomly-diagonal";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephant";
                                      config: {
                                        movement: "patrol-randomly-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "elephantHead";
                                      config: {
                                        movement: "turn-to-player";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperor";
                                      config: {
                                        movement:
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "emperorsGuardian";
                                      config: {
                                        movement:
                                          | "towards-analogue-unless-planet-crowns"
                                          | {
                                              type: "towards-analogue-unless-planet-crowns";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "firedDoughnut";
                                      config: {
                                        direction:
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
                                      type: "helicopterBug";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy8"
                                          | "towards-analogue"
                                          | {
                                              type: "towards-analogue";
                                              walkTowardsRadius?: number;
                                            };
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "homingBot";
                                      config: {
                                        movement: "towards-tripped-on-axis-xy4";
                                        disabled?: false | true;
                                      };
                                    }
                                  | {
                                      type: "monkey";
                                      config: {
                                        movement:
                                          | "patrol-randomly-xy4"
                                          | "towards-on-shortest-axis-xy4";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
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
                                              walkTowardsRadius?: number;
                                            };
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: "until-stand" | false | true;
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
                                        /**
                                         * the teleporter only works once this planet has been liberated (its crown
                                         * collected); always works when not given
                                         */
                                        disabledUntilPlanetLiberated?:
                                          | "blacktooth"
                                          | "bookworld"
                                          | "egyptus"
                                          | "penitentiary"
                                          | "safari";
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
                                        which:
                                          "head" | "headOverHeels" | "heels";
                                        direction:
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
                                      type: "skiHead";
                                      config: {
                                        movement:
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        style:
                                          "greenAndPink" | "starsAndStripes";
                                        disabled?: false | true;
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
                                    }
                                  | {
                                      type: "turtle";
                                      config: {
                                        movement:
                                          | "anticlockwise"
                                          | "back-forth"
                                          | "clockwise"
                                          | "forwards";
                                        direction:
                                          "away" | "left" | "right" | "towards";
                                        disabled?: false | true;
                                      };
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
                              direction:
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
                            type: "skiHead";
                            config: {
                              movement: "back-forth" | "clockwise" | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              style: "greenAndPink" | "starsAndStripes";
                              disabled?: false | true;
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
                          }
                        | {
                            type: "turtle";
                            config: {
                              movement:
                                | "anticlockwise"
                                | "back-forth"
                                | "clockwise"
                                | "forwards";
                              direction: "away" | "left" | "right" | "towards";
                              disabled?: false | true;
                            };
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
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "joystick";
                    itemIds?: string[];
                    /**
                     * shorthand for joysticks disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      /**
                       * disabled joysticks don't control anything until a controller enables them
                       */
                      disabled?: false | true;
                      /**
                       * item ids of all the items (probably Charles) that this joystick controls.
                       * if omitted, the joystick controls every charles in its room — which is
                       * how the original game always behaved.
                       */
                      controls?: string[];
                    };
                    falseState?: {
                      /**
                       * disabled joysticks don't control anything until a controller enables them
                       */
                      disabled?: false | true;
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
                    itemIds?: string[];
                    /**
                     * shorthand for lamps disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      /**
                       * if true, the lamp is not shining (emitting its light beam)
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * if true, the lamp is not shining (emitting its light beam)
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "lift";
                    itemIds?: string[];
                    /**
                     * shorthand for lifts disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * which way the lift starts going
                       */
                      direction?: "down" | "up";
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * which way the lift starts going
                       */
                      direction?: "down" | "up";
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                    };
                  }
                | {
                    expectType: "mirror";
                    itemIds?: string[];
                    /**
                     * the way the mirror turns (90°, to its other orientation) every time
                     * its controller changes setting
                     */
                    rotates: "anticlockwise" | "clockwise";
                  }
                | {
                    expectType: "switch";
                    itemIds?: string[];
                    /**
                     * this switch will flip the other switch when it is flipped
                     */
                    flip: true;
                  }
                | {
                    expectType: "teleporter";
                    itemIds?: string[];
                    trueState: {
                      toRoom: string;
                      toItem: string;
                    };
                    falseState: {
                      toRoom: string;
                      toItem: string;
                    };
                  }
                | {
                    expectType:
                      | "bubbleRobot"
                      | "dalek"
                      | "elephant"
                      | "emperor"
                      | "emperorsGuardian"
                      | "helicopterBug"
                      | "homingBot";
                    itemIds?: string[];
                    /**
                     * shorthand for monsters/platforms disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
                     *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    falseState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    expectType:
                      | "computerBot"
                      | "cyberman"
                      | "elephantHead"
                      | "monkey"
                      | "movingPlatform"
                      | "skiHead"
                      | "turtle";
                    itemIds?: string[];
                    /**
                     * shorthand for monsters/platforms disabled in the on setting and enabled in the off
                     * setting, or the reverse:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
                     *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                    trueState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    falseState?: {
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
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          ),
                          ...(
                            | "ball"
                            | "barrier"
                            | "block"
                            | "blocker"
                            | "bubbleRobot"
                            | "bubbles"
                            | "button"
                            | "charles"
                            | "computerBot"
                            | "conveyor"
                            | "cyberman"
                            | "dalek"
                            | "deadlyBlock"
                            | "doorFrame"
                            | "doorLegs"
                            | "editorGhost"
                            | "elephant"
                            | "elephantHead"
                            | "emitter"
                            | "emperor"
                            | "emperorsGuardian"
                            | "firedDoughnut"
                            | "floatingText"
                            | "floor"
                            | "head"
                            | "headOverHeels"
                            | "heels"
                            | "helicopterBug"
                            | "homingBot"
                            | "hushPuppy"
                            | "joystick"
                            | "lamp"
                            | "lift"
                            | "lightBeam"
                            | "mirror"
                            | "monkey"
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
                            | "skiHead"
                            | "slidingBlock"
                            | "slidingDeadly"
                            | "soundEffect"
                            | "spikes"
                            | "spring"
                            | "stopAutowalk"
                            | "switch"
                            | "teleporter"
                            | "timer"
                            | "turtle"
                            | "wall"
                          )[],
                        ];
                      } | null;
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      /**
                       * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                       * have this flag as false so long as they are charging
                       */
                      everEnabled?: false | true;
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
                    /**
                     * shorthand for facing this direction in the on setting and the opposite
                     * direction in the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                  }
              )[];
            }
          | {
              initiallyOn: boolean;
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
          /**
           * the teleporter only works once this planet has been liberated (its crown
           * collected); always works when not given
           */
          disabledUntilPlanetLiberated?:
            "blacktooth" | "bookworld" | "egyptus" | "penitentiary" | "safari";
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
          initiallyOn: boolean;
          /**
           * If true, the timer will start disabled until a controller enables it.
           * Default is false (enabled on load)
           */
          disabled?: false | true;
          period: number;
          delay?: number;
          controls: (
            | {
                expectType: "block";
                itemIds?: string[];
                /**
                 * if true, equivalent to the on state not disappearing, the off state disappearing on stand
                 * if false, equivalent to the on state disappearing on stand, the off state not disappearing
                 */
                makesStable: boolean;
              }
            | {
                expectType: "block";
                itemIds?: string[];
                trueState: {
                  disappearing?: {
                    on: "stand";
                  };
                };
                falseState: {
                  disappearing?: null;
                };
              }
            | {
                expectType: "button" | "switch" | "timer";
                itemIds?: string[];
                /**
                 * shorthand for the controllers disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
                  /**
                   * disabled switches can't be toggled
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * disabled switches can't be toggled
                   */
                  disabled?: false | true;
                };
              }
            | {
                expectType: "charles";
                itemIds?: string[];
                /**
                 * shorthand for charles bots disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
                  disabled?: false | true;
                };
                falseState?: {
                  disabled?: false | true;
                };
              }
            | {
                expectType: "conveyor";
                itemIds?: string[];
                /**
                 * shorthand for conveyors disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                /**
                 * true means the on setting reverses the conveyor (opposite of config direction),
                 * false means the off setting reverses it.
                 * "reverse" = set direction to the opposite of the item's config.direction.
                 */
                reverses?: false | true;
                trueState?: {
                  disabled?: false | true;
                  direction?: "away" | "left" | "right" | "towards";
                  disappearing?: {
                    on: "stand";
                  } | null;
                };
                falseState?: {
                  disabled?: false | true;
                  direction?: "away" | "left" | "right" | "towards";
                  disappearing?: {
                    on: "stand";
                  } | null;
                };
              }
            | {
                expectType: "deadlyBlock";
                itemIds?: string[];
                /**
                 * shorthand for deadly blocks disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
                  disabled?: false | true;
                };
                falseState?: {
                  disabled?: false | true;
                };
              }
            | {
                expectType: "emitter";
                itemIds?: string[];
                /**
                 * shorthand for emitters disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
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
                        config: Record<string, never>;
                      }
                    | {
                        type: "bubbleRobot";
                        config: {
                          movement: "patrol-randomly-xy8";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "charles";
                        config: {
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "computerBot";
                        config: {
                          movement:
                            | "patrol-randomly-xy4-and-reverse"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "cyberman";
                        config: {
                          movement: "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?:
                            | "until-player-near"
                            | {
                                type: "until-player-near";
                                wakeIfNearRadius?: number;
                              }
                            | false
                            | true;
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
                                config: Record<string, never>;
                              }
                            | {
                                type: "bubbleRobot";
                                config: {
                                  movement: "patrol-randomly-xy8";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "charles";
                                config: {
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "computerBot";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "cyberman";
                                config: {
                                  movement: "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?:
                                    | "until-player-near"
                                    | {
                                        type: "until-player-near";
                                        wakeIfNearRadius?: number;
                                      }
                                    | false
                                    | true;
                                };
                              }
                            | {
                                type: "dalek";
                                config: {
                                  movement: "patrol-randomly-diagonal";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephant";
                                config: {
                                  movement: "patrol-randomly-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephantHead";
                                config: {
                                  movement: "turn-to-player";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperor";
                                config: {
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperorsGuardian";
                                config: {
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction:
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
                                type: "helicopterBug";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "homingBot";
                                config: {
                                  movement: "towards-tripped-on-axis-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "monkey";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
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
                                        walkTowardsRadius?: number;
                                      };
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: "until-stand" | false | true;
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
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  disabledUntilPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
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
                                  direction:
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
                                type: "skiHead";
                                config: {
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                  disabled?: false | true;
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
                              }
                            | {
                                type: "turtle";
                                config: {
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                          ),
                          ...(
                            | {
                                type: "ball";
                                config: Record<string, never>;
                              }
                            | {
                                type: "bubbleRobot";
                                config: {
                                  movement: "patrol-randomly-xy8";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "charles";
                                config: {
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "computerBot";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "cyberman";
                                config: {
                                  movement: "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?:
                                    | "until-player-near"
                                    | {
                                        type: "until-player-near";
                                        wakeIfNearRadius?: number;
                                      }
                                    | false
                                    | true;
                                };
                              }
                            | {
                                type: "dalek";
                                config: {
                                  movement: "patrol-randomly-diagonal";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephant";
                                config: {
                                  movement: "patrol-randomly-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephantHead";
                                config: {
                                  movement: "turn-to-player";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperor";
                                config: {
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperorsGuardian";
                                config: {
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction:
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
                                type: "helicopterBug";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "homingBot";
                                config: {
                                  movement: "towards-tripped-on-axis-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "monkey";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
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
                                        walkTowardsRadius?: number;
                                      };
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: "until-stand" | false | true;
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
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  disabledUntilPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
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
                                  direction:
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
                                type: "skiHead";
                                config: {
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                  disabled?: false | true;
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
                              }
                            | {
                                type: "turtle";
                                config: {
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                          )[],
                        ];
                      }
                    | {
                        type: "dalek";
                        config: {
                          movement: "patrol-randomly-diagonal";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephant";
                        config: {
                          movement: "patrol-randomly-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephantHead";
                        config: {
                          movement: "turn-to-player";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperor";
                        config: {
                          movement:
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperorsGuardian";
                        config: {
                          movement:
                            | "towards-analogue-unless-planet-crowns"
                            | {
                                type: "towards-analogue-unless-planet-crowns";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction:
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
                        type: "helicopterBug";
                        config: {
                          movement:
                            | "patrol-randomly-xy8"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "homingBot";
                        config: {
                          movement: "towards-tripped-on-axis-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "monkey";
                        config: {
                          movement:
                            | "patrol-randomly-xy4"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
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
                                walkTowardsRadius?: number;
                              };
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: "until-stand" | false | true;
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
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          disabledUntilPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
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
                                  type: "bubbleRobot";
                                  config: {
                                    movement: "patrol-randomly-xy8";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "computerBot";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4-and-reverse"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "cyberman";
                                  config: {
                                    movement: "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?:
                                      | "until-player-near"
                                      | {
                                          type: "until-player-near";
                                          wakeIfNearRadius?: number;
                                        }
                                      | false
                                      | true;
                                  };
                                }
                              | {
                                  type: "dalek";
                                  config: {
                                    movement: "patrol-randomly-diagonal";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephant";
                                  config: {
                                    movement: "patrol-randomly-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephantHead";
                                  config: {
                                    movement: "turn-to-player";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperor";
                                  config: {
                                    movement:
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperorsGuardian";
                                  config: {
                                    movement:
                                      | "towards-analogue-unless-planet-crowns"
                                      | {
                                          type: "towards-analogue-unless-planet-crowns";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction:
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
                                  type: "helicopterBug";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy8"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "homingBot";
                                  config: {
                                    movement: "towards-tripped-on-axis-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "monkey";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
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
                                          walkTowardsRadius?: number;
                                        };
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: "until-stand" | false | true;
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
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    disabledUntilPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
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
                                    direction:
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
                                  type: "skiHead";
                                  config: {
                                    movement:
                                      "back-forth" | "clockwise" | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    style: "greenAndPink" | "starsAndStripes";
                                    disabled?: false | true;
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
                                }
                              | {
                                  type: "turtle";
                                  config: {
                                    movement:
                                      | "anticlockwise"
                                      | "back-forth"
                                      | "clockwise"
                                      | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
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
                                  type: "bubbleRobot";
                                  config: {
                                    movement: "patrol-randomly-xy8";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "computerBot";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4-and-reverse"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "cyberman";
                                  config: {
                                    movement: "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?:
                                      | "until-player-near"
                                      | {
                                          type: "until-player-near";
                                          wakeIfNearRadius?: number;
                                        }
                                      | false
                                      | true;
                                  };
                                }
                              | {
                                  type: "dalek";
                                  config: {
                                    movement: "patrol-randomly-diagonal";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephant";
                                  config: {
                                    movement: "patrol-randomly-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephantHead";
                                  config: {
                                    movement: "turn-to-player";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperor";
                                  config: {
                                    movement:
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperorsGuardian";
                                  config: {
                                    movement:
                                      | "towards-analogue-unless-planet-crowns"
                                      | {
                                          type: "towards-analogue-unless-planet-crowns";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction:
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
                                  type: "helicopterBug";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy8"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "homingBot";
                                  config: {
                                    movement: "towards-tripped-on-axis-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "monkey";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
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
                                          walkTowardsRadius?: number;
                                        };
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: "until-stand" | false | true;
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
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    disabledUntilPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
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
                                    direction:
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
                                  type: "skiHead";
                                  config: {
                                    movement:
                                      "back-forth" | "clockwise" | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    style: "greenAndPink" | "starsAndStripes";
                                    disabled?: false | true;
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
                                }
                              | {
                                  type: "turtle";
                                  config: {
                                    movement:
                                      | "anticlockwise"
                                      | "back-forth"
                                      | "clockwise"
                                      | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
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
                          direction:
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
                        type: "skiHead";
                        config: {
                          movement: "back-forth" | "clockwise" | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          style: "greenAndPink" | "starsAndStripes";
                          disabled?: false | true;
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
                      }
                    | {
                        type: "turtle";
                        config: {
                          movement:
                            | "anticlockwise"
                            | "back-forth"
                            | "clockwise"
                            | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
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
                  /**
                   * disabled emitters don't emit until a controller enables them
                   */
                  disabled?: false | true;
                };
                falseState?: {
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
                        config: Record<string, never>;
                      }
                    | {
                        type: "bubbleRobot";
                        config: {
                          movement: "patrol-randomly-xy8";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "charles";
                        config: {
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "computerBot";
                        config: {
                          movement:
                            | "patrol-randomly-xy4-and-reverse"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "cyberman";
                        config: {
                          movement: "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?:
                            | "until-player-near"
                            | {
                                type: "until-player-near";
                                wakeIfNearRadius?: number;
                              }
                            | false
                            | true;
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
                                config: Record<string, never>;
                              }
                            | {
                                type: "bubbleRobot";
                                config: {
                                  movement: "patrol-randomly-xy8";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "charles";
                                config: {
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "computerBot";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "cyberman";
                                config: {
                                  movement: "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?:
                                    | "until-player-near"
                                    | {
                                        type: "until-player-near";
                                        wakeIfNearRadius?: number;
                                      }
                                    | false
                                    | true;
                                };
                              }
                            | {
                                type: "dalek";
                                config: {
                                  movement: "patrol-randomly-diagonal";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephant";
                                config: {
                                  movement: "patrol-randomly-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephantHead";
                                config: {
                                  movement: "turn-to-player";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperor";
                                config: {
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperorsGuardian";
                                config: {
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction:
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
                                type: "helicopterBug";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "homingBot";
                                config: {
                                  movement: "towards-tripped-on-axis-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "monkey";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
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
                                        walkTowardsRadius?: number;
                                      };
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: "until-stand" | false | true;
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
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  disabledUntilPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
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
                                  direction:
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
                                type: "skiHead";
                                config: {
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                  disabled?: false | true;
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
                              }
                            | {
                                type: "turtle";
                                config: {
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                          ),
                          ...(
                            | {
                                type: "ball";
                                config: Record<string, never>;
                              }
                            | {
                                type: "bubbleRobot";
                                config: {
                                  movement: "patrol-randomly-xy8";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "charles";
                                config: {
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "computerBot";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4-and-reverse"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "cyberman";
                                config: {
                                  movement: "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?:
                                    | "until-player-near"
                                    | {
                                        type: "until-player-near";
                                        wakeIfNearRadius?: number;
                                      }
                                    | false
                                    | true;
                                };
                              }
                            | {
                                type: "dalek";
                                config: {
                                  movement: "patrol-randomly-diagonal";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephant";
                                config: {
                                  movement: "patrol-randomly-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "elephantHead";
                                config: {
                                  movement: "turn-to-player";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperor";
                                config: {
                                  movement:
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "emperorsGuardian";
                                config: {
                                  movement:
                                    | "towards-analogue-unless-planet-crowns"
                                    | {
                                        type: "towards-analogue-unless-planet-crowns";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "firedDoughnut";
                                config: {
                                  direction:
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
                                type: "helicopterBug";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy8"
                                    | "towards-analogue"
                                    | {
                                        type: "towards-analogue";
                                        walkTowardsRadius?: number;
                                      };
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "homingBot";
                                config: {
                                  movement: "towards-tripped-on-axis-xy4";
                                  disabled?: false | true;
                                };
                              }
                            | {
                                type: "monkey";
                                config: {
                                  movement:
                                    | "patrol-randomly-xy4"
                                    | "towards-on-shortest-axis-xy4";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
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
                                        walkTowardsRadius?: number;
                                      };
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: "until-stand" | false | true;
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
                                  /**
                                   * the teleporter only works once this planet has been liberated (its crown
                                   * collected); always works when not given
                                   */
                                  disabledUntilPlanetLiberated?:
                                    | "blacktooth"
                                    | "bookworld"
                                    | "egyptus"
                                    | "penitentiary"
                                    | "safari";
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
                                  direction:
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
                                type: "skiHead";
                                config: {
                                  movement:
                                    "back-forth" | "clockwise" | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  style: "greenAndPink" | "starsAndStripes";
                                  disabled?: false | true;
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
                              }
                            | {
                                type: "turtle";
                                config: {
                                  movement:
                                    | "anticlockwise"
                                    | "back-forth"
                                    | "clockwise"
                                    | "forwards";
                                  direction:
                                    "away" | "left" | "right" | "towards";
                                  disabled?: false | true;
                                };
                              }
                          )[],
                        ];
                      }
                    | {
                        type: "dalek";
                        config: {
                          movement: "patrol-randomly-diagonal";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephant";
                        config: {
                          movement: "patrol-randomly-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephantHead";
                        config: {
                          movement: "turn-to-player";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperor";
                        config: {
                          movement:
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperorsGuardian";
                        config: {
                          movement:
                            | "towards-analogue-unless-planet-crowns"
                            | {
                                type: "towards-analogue-unless-planet-crowns";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "firedDoughnut";
                        config: {
                          direction:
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
                        type: "helicopterBug";
                        config: {
                          movement:
                            | "patrol-randomly-xy8"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "homingBot";
                        config: {
                          movement: "towards-tripped-on-axis-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "monkey";
                        config: {
                          movement:
                            | "patrol-randomly-xy4"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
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
                                walkTowardsRadius?: number;
                              };
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: "until-stand" | false | true;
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
                          /**
                           * the teleporter only works once this planet has been liberated (its crown
                           * collected); always works when not given
                           */
                          disabledUntilPlanetLiberated?:
                            | "blacktooth"
                            | "bookworld"
                            | "egyptus"
                            | "penitentiary"
                            | "safari";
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
                                  type: "bubbleRobot";
                                  config: {
                                    movement: "patrol-randomly-xy8";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "computerBot";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4-and-reverse"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "cyberman";
                                  config: {
                                    movement: "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?:
                                      | "until-player-near"
                                      | {
                                          type: "until-player-near";
                                          wakeIfNearRadius?: number;
                                        }
                                      | false
                                      | true;
                                  };
                                }
                              | {
                                  type: "dalek";
                                  config: {
                                    movement: "patrol-randomly-diagonal";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephant";
                                  config: {
                                    movement: "patrol-randomly-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephantHead";
                                  config: {
                                    movement: "turn-to-player";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperor";
                                  config: {
                                    movement:
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperorsGuardian";
                                  config: {
                                    movement:
                                      | "towards-analogue-unless-planet-crowns"
                                      | {
                                          type: "towards-analogue-unless-planet-crowns";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction:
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
                                  type: "helicopterBug";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy8"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "homingBot";
                                  config: {
                                    movement: "towards-tripped-on-axis-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "monkey";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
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
                                          walkTowardsRadius?: number;
                                        };
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: "until-stand" | false | true;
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
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    disabledUntilPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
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
                                    direction:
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
                                  type: "skiHead";
                                  config: {
                                    movement:
                                      "back-forth" | "clockwise" | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    style: "greenAndPink" | "starsAndStripes";
                                    disabled?: false | true;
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
                                }
                              | {
                                  type: "turtle";
                                  config: {
                                    movement:
                                      | "anticlockwise"
                                      | "back-forth"
                                      | "clockwise"
                                      | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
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
                                  type: "bubbleRobot";
                                  config: {
                                    movement: "patrol-randomly-xy8";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "charles";
                                  config: {
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "computerBot";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4-and-reverse"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "cyberman";
                                  config: {
                                    movement: "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?:
                                      | "until-player-near"
                                      | {
                                          type: "until-player-near";
                                          wakeIfNearRadius?: number;
                                        }
                                      | false
                                      | true;
                                  };
                                }
                              | {
                                  type: "dalek";
                                  config: {
                                    movement: "patrol-randomly-diagonal";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephant";
                                  config: {
                                    movement: "patrol-randomly-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "elephantHead";
                                  config: {
                                    movement: "turn-to-player";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperor";
                                  config: {
                                    movement:
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "emperorsGuardian";
                                  config: {
                                    movement:
                                      | "towards-analogue-unless-planet-crowns"
                                      | {
                                          type: "towards-analogue-unless-planet-crowns";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "firedDoughnut";
                                  config: {
                                    direction:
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
                                  type: "helicopterBug";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy8"
                                      | "towards-analogue"
                                      | {
                                          type: "towards-analogue";
                                          walkTowardsRadius?: number;
                                        };
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "homingBot";
                                  config: {
                                    movement: "towards-tripped-on-axis-xy4";
                                    disabled?: false | true;
                                  };
                                }
                              | {
                                  type: "monkey";
                                  config: {
                                    movement:
                                      | "patrol-randomly-xy4"
                                      | "towards-on-shortest-axis-xy4";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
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
                                          walkTowardsRadius?: number;
                                        };
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: "until-stand" | false | true;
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
                                    /**
                                     * the teleporter only works once this planet has been liberated (its crown
                                     * collected); always works when not given
                                     */
                                    disabledUntilPlanetLiberated?:
                                      | "blacktooth"
                                      | "bookworld"
                                      | "egyptus"
                                      | "penitentiary"
                                      | "safari";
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
                                    direction:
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
                                  type: "skiHead";
                                  config: {
                                    movement:
                                      "back-forth" | "clockwise" | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    style: "greenAndPink" | "starsAndStripes";
                                    disabled?: false | true;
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
                                }
                              | {
                                  type: "turtle";
                                  config: {
                                    movement:
                                      | "anticlockwise"
                                      | "back-forth"
                                      | "clockwise"
                                      | "forwards";
                                    direction:
                                      "away" | "left" | "right" | "towards";
                                    disabled?: false | true;
                                  };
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
                          direction:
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
                        type: "skiHead";
                        config: {
                          movement: "back-forth" | "clockwise" | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          style: "greenAndPink" | "starsAndStripes";
                          disabled?: false | true;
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
                      }
                    | {
                        type: "turtle";
                        config: {
                          movement:
                            | "anticlockwise"
                            | "back-forth"
                            | "clockwise"
                            | "forwards";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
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
                  /**
                   * disabled emitters don't emit until a controller enables them
                   */
                  disabled?: false | true;
                };
              }
            | {
                expectType: "joystick";
                itemIds?: string[];
                /**
                 * shorthand for joysticks disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
                  /**
                   * disabled joysticks don't control anything until a controller enables them
                   */
                  disabled?: false | true;
                  /**
                   * item ids of all the items (probably Charles) that this joystick controls.
                   * if omitted, the joystick controls every charles in its room — which is
                   * how the original game always behaved.
                   */
                  controls?: string[];
                };
                falseState?: {
                  /**
                   * disabled joysticks don't control anything until a controller enables them
                   */
                  disabled?: false | true;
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
                itemIds?: string[];
                /**
                 * shorthand for lamps disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
                  /**
                   * if true, the lamp is not shining (emitting its light beam)
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * if true, the lamp is not shining (emitting its light beam)
                   */
                  disabled?: false | true;
                };
              }
            | {
                expectType: "lift";
                itemIds?: string[];
                /**
                 * shorthand for lifts disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
                  top?: number;
                  bottom?: number;
                  /**
                   * which way the lift starts going
                   */
                  direction?: "down" | "up";
                  /**
                   * disabled lifts don't move until a controller enables them
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  top?: number;
                  bottom?: number;
                  /**
                   * which way the lift starts going
                   */
                  direction?: "down" | "up";
                  /**
                   * disabled lifts don't move until a controller enables them
                   */
                  disabled?: false | true;
                };
              }
            | {
                expectType: "mirror";
                itemIds?: string[];
                /**
                 * the way the mirror turns (90°, to its other orientation) every time
                 * its controller changes setting
                 */
                rotates: "anticlockwise" | "clockwise";
              }
            | {
                expectType: "switch";
                itemIds?: string[];
                /**
                 * this switch will flip the other switch when it is flipped
                 */
                flip: true;
              }
            | {
                expectType: "teleporter";
                itemIds?: string[];
                trueState: {
                  toRoom: string;
                  toItem: string;
                };
                falseState: {
                  toRoom: string;
                  toItem: string;
                };
              }
            | {
                expectType:
                  | "bubbleRobot"
                  | "dalek"
                  | "elephant"
                  | "emperor"
                  | "emperorsGuardian"
                  | "helicopterBug"
                  | "homingBot";
                itemIds?: string[];
                /**
                 * shorthand for monsters/platforms disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
                 *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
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
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      ),
                      ...(
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      )[],
                    ];
                  } | null;
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  /**
                   * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                   * have this flag as false so long as they are charging
                   */
                  everEnabled?: false | true;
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
                falseState?: {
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
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      ),
                      ...(
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      )[],
                    ];
                  } | null;
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  /**
                   * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                   * have this flag as false so long as they are charging
                   */
                  everEnabled?: false | true;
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
                expectType:
                  | "computerBot"
                  | "cyberman"
                  | "elephantHead"
                  | "monkey"
                  | "movingPlatform"
                  | "skiHead"
                  | "turtle";
                itemIds?: string[];
                /**
                 * shorthand for monsters/platforms disabled in the on setting and enabled in the off
                 * setting, or the reverse:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false, everEnabled: true}},
                 *   false: {trueState: {disabled: false, everEnabled: true}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
                trueState?: {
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
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      ),
                      ...(
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      )[],
                    ];
                  } | null;
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  /**
                   * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                   * have this flag as false so long as they are charging
                   */
                  everEnabled?: false | true;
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
                falseState?: {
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
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      ),
                      ...(
                        | "ball"
                        | "barrier"
                        | "block"
                        | "blocker"
                        | "bubbleRobot"
                        | "bubbles"
                        | "button"
                        | "charles"
                        | "computerBot"
                        | "conveyor"
                        | "cyberman"
                        | "dalek"
                        | "deadlyBlock"
                        | "doorFrame"
                        | "doorLegs"
                        | "editorGhost"
                        | "elephant"
                        | "elephantHead"
                        | "emitter"
                        | "emperor"
                        | "emperorsGuardian"
                        | "firedDoughnut"
                        | "floatingText"
                        | "floor"
                        | "head"
                        | "headOverHeels"
                        | "heels"
                        | "helicopterBug"
                        | "homingBot"
                        | "hushPuppy"
                        | "joystick"
                        | "lamp"
                        | "lift"
                        | "lightBeam"
                        | "mirror"
                        | "monkey"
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
                        | "skiHead"
                        | "slidingBlock"
                        | "slidingDeadly"
                        | "soundEffect"
                        | "spikes"
                        | "spring"
                        | "stopAutowalk"
                        | "switch"
                        | "teleporter"
                        | "timer"
                        | "turtle"
                        | "wall"
                      )[],
                    ];
                  } | null;
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  /**
                   * if this item has ever been enabled, in the lifetime of the room. Charging cybermen will
                   * have this flag as false so long as they are charging
                   */
                  everEnabled?: false | true;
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
                /**
                 * shorthand for facing this direction in the on setting and the opposite
                 * direction in the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
              }
          )[];
        };
      }
    | {
        type: "turtle";
        position: {
          x: number;
          y: number;
          z: number;
        };
        config: {
          movement: "anticlockwise" | "back-forth" | "clockwise" | "forwards";
          direction: "away" | "left" | "right" | "towards";
          disabled?: false | true;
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
          tiles: [
            (
              | "armour"
              | "bars"
              | "book"
              | "coil"
              | "cowboy"
              | "fruits"
              | "hieroglyphics"
              | "loop"
              | "more-fruits"
              | "passage"
              | "plain"
              | "sarcophagus"
              | "shield"
              | "skeleton"
              | "wall"
              | "window-clear"
              | "window"
              | "window1"
              | "window2"
              | "window3"
            ),
            ...(
              | "armour"
              | "bars"
              | "book"
              | "coil"
              | "cowboy"
              | "fruits"
              | "hieroglyphics"
              | "loop"
              | "more-fruits"
              | "passage"
              | "plain"
              | "sarcophagus"
              | "shield"
              | "skeleton"
              | "wall"
              | "window-clear"
              | "window"
              | "window1"
              | "window2"
              | "window3"
            )[],
          ];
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
            up?: {
              room: string;
              subRoom?: string;
            };
            down?: {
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
            up?: {
              room: string;
              subRoom?: string;
            };
            down?: {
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
