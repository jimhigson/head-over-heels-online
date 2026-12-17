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
          locomotion: "patrol-randomly-xy8";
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
                    expectType: "barrier";
                    itemIds?: string[];
                    trueState?: {
                      disappearing?: {
                        on: "touch";
                      } | null;
                    };
                    falseState?: {
                      disappearing?: {
                        on: "touch";
                      } | null;
                    };
                    /**
                     * the targets' disappearing state for the on setting, and the other for
                     * the off setting:
                     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                     */
                    disappearing?: {
                      on: "touch";
                    } | null;
                  }
                | {
                    expectType: "block";
                    itemIds?: string[];
                    trueState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    falseState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    /**
                     * the targets' disappearing state for the on setting, and the other for
                     * the off setting:
                     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                     */
                    disappearing?: {
                      on: "stand";
                    } | null;
                  }
                | {
                    expectType: "bubbleRobot";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy8";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy8";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "button";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled buttons can't be pressed
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled buttons can't be pressed
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "charles";
                    itemIds?: string[];
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "computerBot";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy4-and-reverse"
                        | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy4-and-reverse"
                        | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "conveyor";
                    itemIds?: string[];
                    trueState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                      disabled?: false | true;
                      /**
                       * the direction the belt carries items, as a cardinal unit vector
                       */
                      direction?: "away" | "left" | "right" | "towards";
                    };
                    falseState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                      disabled?: false | true;
                      /**
                       * the direction the belt carries items, as a cardinal unit vector
                       */
                      direction?: "away" | "left" | "right" | "towards";
                    };
                    /**
                     * true means the on setting reverses the conveyor (opposite of config direction),
                     * false means the off setting reverses it.
                     * "reverse" = set direction to the opposite of the item's config.direction.
                     */
                    reverses?: false | true;
                    /**
                     * the targets' disappearing state for the on setting, and the other for
                     * the off setting:
                     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                     */
                    disappearing?: {
                      on: "stand";
                    } | null;
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "cyberman";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "dalek";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-diagonal";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-diagonal";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "deadlyBlock";
                    itemIds?: string[];
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "elephant";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "elephantHead";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "turn-to-player";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "turn-to-player";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "emitter";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                      quantityEmitted?: number;
                    };
                    falseState?: {
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                      quantityEmitted?: number;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "emperor";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "emperorsGuardian";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue-unless-planet-crowns"
                        | {
                            type: "towards-analogue-unless-planet-crowns";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue-unless-planet-crowns"
                        | {
                            type: "towards-analogue-unless-planet-crowns";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "helicopterBug";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy8"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy8"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "homingBot";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-tripped-on-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-tripped-on-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "joystick";
                    itemIds?: string[];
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
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "lamp";
                    itemIds?: string[];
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
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "lift";
                    itemIds?: string[];
                    trueState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                      /**
                       * the way the lift is going, as a unit vector straight up or down
                       * (not a DirectionZ string like in the config)
                       */
                      direction?: "down" | "up";
                    };
                    falseState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                      /**
                       * the way the lift is going, as a unit vector straight up or down
                       * (not a DirectionZ string like in the config)
                       */
                      direction?: "down" | "up";
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "mirror";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * which way (in screen terms) the mirror last turned - decided by which
                       * side of the pane's centre it was pushed on. The flip transition frame
                       * renders the pane mid-turn in this direction
                       */
                      flipDirection?: "anticlockwise" | "clockwise";
                    };
                    falseState?: {
                      /**
                       * which way (in screen terms) the mirror last turned - decided by which
                       * side of the pane's centre it was pushed on. The flip transition frame
                       * renders the pane mid-turn in this direction
                       */
                      flipDirection?: "anticlockwise" | "clockwise";
                    };
                    /**
                     * the way the mirror turns (90°, to its other orientation) every time
                     * its controller changes setting
                     */
                    rotates?: "anticlockwise" | "clockwise";
                  }
                | {
                    expectType: "monkey";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "movingPlatform";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "back-forth"
                        | "clockwise"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "back-forth"
                        | "clockwise"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "skiHead";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "back-forth" | "clockwise" | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "back-forth" | "clockwise" | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "switch";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                      isOn?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                      isOn?: false | true;
                    };
                    /**
                     * the targeted switches change to their other setting every time this switch
                     * does, whichever they are at, and switch their own targets in turn
                     */
                    flip?: true;
                    /**
                     * whether the targeted switches are on: as this switch is, or the
                     * opposite. They change every time this switch does, and switch their
                     * own targets in turn:
                     *   true: {trueState: {isOn: true}, falseState: {isOn: false}},
                     *   false: {trueState: {isOn: false}, falseState: {isOn: true}},
                     *
                     * for ganged switches - test on:
                     *  * original/#penitentiary3
                     *  * original/#moonbase13
                     *  * sequel/turtle_dance
                     */
                    gang?: false | true;
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "teleporter";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled teleporters don't teleport until a controller enables them
                       */
                      disabled?: false | true;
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
                    falseState?: {
                      /**
                       * disabled teleporters don't teleport until a controller enables them
                       */
                      disabled?: false | true;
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
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "timer";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled timers don't fire
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled timers don't fire
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "turtle";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "anticlockwise"
                        | "back-forth"
                        | "clockwise"
                        | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "anticlockwise"
                        | "back-forth"
                        | "clockwise"
                        | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the way round the targets go for the on setting, and the other way for
                     * the off setting:
                     *   "clockwise": {trueState: {locomotion: "clockwise"}, falseState: {locomotion: "anticlockwise"}},
                     *   "anticlockwise": {trueState: {locomotion: "anticlockwise"}, falseState: {locomotion: "clockwise"}},
                     */
                    sense?: "anticlockwise" | "clockwise";
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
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
          locomotion:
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
          locomotion: "towards-on-shortest-axis-xy4";
          direction: "away" | "left" | "right" | "towards";
          disabled?: false | true;
          wakesOn?:
            | "player-near"
            | {
                type: "player-near";
                radius?: number;
              };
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
          locomotion: "patrol-randomly-diagonal";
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
          locomotion: "patrol-randomly-xy4";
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
          locomotion: "turn-to-player";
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
                  locomotion: "patrol-randomly-xy8";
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
                  locomotion:
                    | "patrol-randomly-xy4-and-reverse"
                    | "towards-on-shortest-axis-xy4";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                };
              }
            | {
                type: "cyberman";
                config: {
                  locomotion: "towards-on-shortest-axis-xy4";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                  wakesOn?:
                    | "player-near"
                    | {
                        type: "player-near";
                        radius?: number;
                      };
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
                          locomotion: "patrol-randomly-xy8";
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
                          locomotion:
                            | "patrol-randomly-xy4-and-reverse"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "cyberman";
                        config: {
                          locomotion: "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                          wakesOn?:
                            | "player-near"
                            | {
                                type: "player-near";
                                radius?: number;
                              };
                        };
                      }
                    | {
                        type: "dalek";
                        config: {
                          locomotion: "patrol-randomly-diagonal";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephant";
                        config: {
                          locomotion: "patrol-randomly-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephantHead";
                        config: {
                          locomotion: "turn-to-player";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperor";
                        config: {
                          locomotion:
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
                          locomotion:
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
                          locomotion:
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
                          locomotion: "towards-tripped-on-axis-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "monkey";
                        config: {
                          locomotion:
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
                          locomotion:
                            | "back-forth"
                            | "clockwise"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                          wakesOn?: "stand";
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
                          /**
                           * disabled teleporters don't teleport until a controller enables them
                           */
                          disabled?: false | true;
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
                          locomotion: "back-forth" | "clockwise" | "forwards";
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
                          locomotion:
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
                          locomotion: "patrol-randomly-xy8";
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
                          locomotion:
                            | "patrol-randomly-xy4-and-reverse"
                            | "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "cyberman";
                        config: {
                          locomotion: "towards-on-shortest-axis-xy4";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                          wakesOn?:
                            | "player-near"
                            | {
                                type: "player-near";
                                radius?: number;
                              };
                        };
                      }
                    | {
                        type: "dalek";
                        config: {
                          locomotion: "patrol-randomly-diagonal";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephant";
                        config: {
                          locomotion: "patrol-randomly-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "elephantHead";
                        config: {
                          locomotion: "turn-to-player";
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "emperor";
                        config: {
                          locomotion:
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
                          locomotion:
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
                          locomotion:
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
                          locomotion: "towards-tripped-on-axis-xy4";
                          disabled?: false | true;
                        };
                      }
                    | {
                        type: "monkey";
                        config: {
                          locomotion:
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
                          locomotion:
                            | "back-forth"
                            | "clockwise"
                            | "towards-analogue"
                            | {
                                type: "towards-analogue";
                                walkTowardsRadius?: number;
                              };
                          direction: "away" | "left" | "right" | "towards";
                          disabled?: false | true;
                          wakesOn?: "stand";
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
                          /**
                           * disabled teleporters don't teleport until a controller enables them
                           */
                          disabled?: false | true;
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
                          locomotion: "back-forth" | "clockwise" | "forwards";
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
                          locomotion:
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
                  locomotion: "patrol-randomly-diagonal";
                  disabled?: false | true;
                };
              }
            | {
                type: "elephant";
                config: {
                  locomotion: "patrol-randomly-xy4";
                  disabled?: false | true;
                };
              }
            | {
                type: "elephantHead";
                config: {
                  locomotion: "turn-to-player";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                };
              }
            | {
                type: "emperor";
                config: {
                  locomotion:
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
                  locomotion:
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
                  locomotion:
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
                  locomotion: "towards-tripped-on-axis-xy4";
                  disabled?: false | true;
                };
              }
            | {
                type: "monkey";
                config: {
                  locomotion:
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
                  locomotion:
                    | "back-forth"
                    | "clockwise"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                  wakesOn?: "stand";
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
                  /**
                   * disabled teleporters don't teleport until a controller enables them
                   */
                  disabled?: false | true;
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
                            locomotion: "patrol-randomly-xy8";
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
                            locomotion:
                              | "patrol-randomly-xy4-and-reverse"
                              | "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "cyberman";
                          config: {
                            locomotion: "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                            wakesOn?:
                              | "player-near"
                              | {
                                  type: "player-near";
                                  radius?: number;
                                };
                          };
                        }
                      | {
                          type: "dalek";
                          config: {
                            locomotion: "patrol-randomly-diagonal";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephant";
                          config: {
                            locomotion: "patrol-randomly-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephantHead";
                          config: {
                            locomotion: "turn-to-player";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "emperor";
                          config: {
                            locomotion:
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
                            locomotion:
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
                            locomotion:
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
                            locomotion: "towards-tripped-on-axis-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "monkey";
                          config: {
                            locomotion:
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
                            locomotion:
                              | "back-forth"
                              | "clockwise"
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius?: number;
                                };
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                            wakesOn?: "stand";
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
                            /**
                             * disabled teleporters don't teleport until a controller enables them
                             */
                            disabled?: false | true;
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
                            locomotion: "back-forth" | "clockwise" | "forwards";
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
                            locomotion:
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
                            locomotion: "patrol-randomly-xy8";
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
                            locomotion:
                              | "patrol-randomly-xy4-and-reverse"
                              | "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "cyberman";
                          config: {
                            locomotion: "towards-on-shortest-axis-xy4";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                            wakesOn?:
                              | "player-near"
                              | {
                                  type: "player-near";
                                  radius?: number;
                                };
                          };
                        }
                      | {
                          type: "dalek";
                          config: {
                            locomotion: "patrol-randomly-diagonal";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephant";
                          config: {
                            locomotion: "patrol-randomly-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "elephantHead";
                          config: {
                            locomotion: "turn-to-player";
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "emperor";
                          config: {
                            locomotion:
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
                            locomotion:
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
                            locomotion:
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
                            locomotion: "towards-tripped-on-axis-xy4";
                            disabled?: false | true;
                          };
                        }
                      | {
                          type: "monkey";
                          config: {
                            locomotion:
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
                            locomotion:
                              | "back-forth"
                              | "clockwise"
                              | "towards-analogue"
                              | {
                                  type: "towards-analogue";
                                  walkTowardsRadius?: number;
                                };
                            direction: "away" | "left" | "right" | "towards";
                            disabled?: false | true;
                            wakesOn?: "stand";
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
                            /**
                             * disabled teleporters don't teleport until a controller enables them
                             */
                            disabled?: false | true;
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
                            locomotion: "back-forth" | "clockwise" | "forwards";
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
                            locomotion:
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
                  locomotion: "back-forth" | "clockwise" | "forwards";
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
                  locomotion:
                    "anticlockwise" | "back-forth" | "clockwise" | "forwards";
                  direction: "away" | "left" | "right" | "towards";
                  disabled?: false | true;
                };
              };
          /**
           * how long to delay until the first emitting?
           * after this time the first emit will happen, then all others will
           * continue at the period interval.
           * undefined is treated the same as 0
           */
          delay?: number;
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
           * how long between emissions?
           */
          period: number;
          /**
           * how many total should this emitter emit? Null for no limit
           */
          maximum: null | number;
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
          locomotion:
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
          locomotion:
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
          locomotion:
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
          locomotion: "towards-tripped-on-axis-xy4";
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
          /**
           * which way the lift starts going
           */
          direction: "down" | "up";
          top: number;
          bottom: number;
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
          locomotion: "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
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
          locomotion:
            | "back-forth"
            | "clockwise"
            | "towards-analogue"
            | {
                type: "towards-analogue";
                walkTowardsRadius?: number;
              };
          direction: "away" | "left" | "right" | "towards";
          disabled?: false | true;
          wakesOn?: "stand";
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
          /**
           * disabled teleporters don't teleport until a controller enables them
           */
          disabled?: false | true;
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
          locomotion: "back-forth" | "clockwise" | "forwards";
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
                    expectType: "barrier";
                    itemIds?: string[];
                    trueState?: {
                      disappearing?: {
                        on: "touch";
                      } | null;
                    };
                    falseState?: {
                      disappearing?: {
                        on: "touch";
                      } | null;
                    };
                    /**
                     * the targets' disappearing state for the on setting, and the other for
                     * the off setting:
                     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                     */
                    disappearing?: {
                      on: "touch";
                    } | null;
                  }
                | {
                    expectType: "block";
                    itemIds?: string[];
                    trueState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    falseState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                    };
                    /**
                     * the targets' disappearing state for the on setting, and the other for
                     * the off setting:
                     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                     */
                    disappearing?: {
                      on: "stand";
                    } | null;
                  }
                | {
                    expectType: "bubbleRobot";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy8";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy8";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "button";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled buttons can't be pressed
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled buttons can't be pressed
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "charles";
                    itemIds?: string[];
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "computerBot";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy4-and-reverse"
                        | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy4-and-reverse"
                        | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "conveyor";
                    itemIds?: string[];
                    trueState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                      disabled?: false | true;
                      /**
                       * the direction the belt carries items, as a cardinal unit vector
                       */
                      direction?: "away" | "left" | "right" | "towards";
                    };
                    falseState?: {
                      disappearing?: {
                        on: "stand";
                      } | null;
                      disabled?: false | true;
                      /**
                       * the direction the belt carries items, as a cardinal unit vector
                       */
                      direction?: "away" | "left" | "right" | "towards";
                    };
                    /**
                     * true means the on setting reverses the conveyor (opposite of config direction),
                     * false means the off setting reverses it.
                     * "reverse" = set direction to the opposite of the item's config.direction.
                     */
                    reverses?: false | true;
                    /**
                     * the targets' disappearing state for the on setting, and the other for
                     * the off setting:
                     *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                     *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                     */
                    disappearing?: {
                      on: "stand";
                    } | null;
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "cyberman";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "dalek";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-diagonal";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-diagonal";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "deadlyBlock";
                    itemIds?: string[];
                    trueState?: {
                      disabled?: false | true;
                    };
                    falseState?: {
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "elephant";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "patrol-randomly-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "elephantHead";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "turn-to-player";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "turn-to-player";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "emitter";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                      quantityEmitted?: number;
                    };
                    falseState?: {
                      /**
                       * how long between emissions?
                       */
                      period?: number;
                      /**
                       * how many total should this emitter emit? Null for no limit
                       */
                      maximum?: null | number;
                      /**
                       * disabled emitters don't emit until a controller enables them
                       */
                      disabled?: false | true;
                      quantityEmitted?: number;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "emperor";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "emperorsGuardian";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue-unless-planet-crowns"
                        | {
                            type: "towards-analogue-unless-planet-crowns";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "towards-analogue-unless-planet-crowns"
                        | {
                            type: "towards-analogue-unless-planet-crowns";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "helicopterBug";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy8"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "patrol-randomly-xy8"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "homingBot";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-tripped-on-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "towards-tripped-on-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "joystick";
                    itemIds?: string[];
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
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "lamp";
                    itemIds?: string[];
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
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "lift";
                    itemIds?: string[];
                    trueState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                      /**
                       * the way the lift is going, as a unit vector straight up or down
                       * (not a DirectionZ string like in the config)
                       */
                      direction?: "down" | "up";
                    };
                    falseState?: {
                      top?: number;
                      bottom?: number;
                      /**
                       * disabled lifts don't move until a controller enables them
                       */
                      disabled?: false | true;
                      /**
                       * the way the lift is going, as a unit vector straight up or down
                       * (not a DirectionZ string like in the config)
                       */
                      direction?: "down" | "up";
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "mirror";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * which way (in screen terms) the mirror last turned - decided by which
                       * side of the pane's centre it was pushed on. The flip transition frame
                       * renders the pane mid-turn in this direction
                       */
                      flipDirection?: "anticlockwise" | "clockwise";
                    };
                    falseState?: {
                      /**
                       * which way (in screen terms) the mirror last turned - decided by which
                       * side of the pane's centre it was pushed on. The flip transition frame
                       * renders the pane mid-turn in this direction
                       */
                      flipDirection?: "anticlockwise" | "clockwise";
                    };
                    /**
                     * the way the mirror turns (90°, to its other orientation) every time
                     * its controller changes setting
                     */
                    rotates?: "anticlockwise" | "clockwise";
                  }
                | {
                    expectType: "monkey";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "movingPlatform";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "back-forth"
                        | "clockwise"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "back-forth"
                        | "clockwise"
                        | "towards-analogue"
                        | {
                            type: "towards-analogue";
                            walkTowardsRadius?: number;
                          };
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "skiHead";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "back-forth" | "clockwise" | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?: "back-forth" | "clockwise" | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "switch";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                      isOn?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled switches can't be toggled
                       */
                      disabled?: false | true;
                      isOn?: false | true;
                    };
                    /**
                     * the targeted switches change to their other setting every time this switch
                     * does, whichever they are at, and switch their own targets in turn
                     */
                    flip?: true;
                    /**
                     * whether the targeted switches are on: as this switch is, or the
                     * opposite. They change every time this switch does, and switch their
                     * own targets in turn:
                     *   true: {trueState: {isOn: true}, falseState: {isOn: false}},
                     *   false: {trueState: {isOn: false}, falseState: {isOn: true}},
                     *
                     * for ganged switches - test on:
                     *  * original/#penitentiary3
                     *  * original/#moonbase13
                     *  * sequel/turtle_dance
                     */
                    gang?: false | true;
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "teleporter";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled teleporters don't teleport until a controller enables them
                       */
                      disabled?: false | true;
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
                    falseState?: {
                      /**
                       * disabled teleporters don't teleport until a controller enables them
                       */
                      disabled?: false | true;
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
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "timer";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * disabled timers don't fire
                       */
                      disabled?: false | true;
                    };
                    falseState?: {
                      /**
                       * disabled timers don't fire
                       */
                      disabled?: false | true;
                    };
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
                  }
                | {
                    expectType: "turtle";
                    itemIds?: string[];
                    trueState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "anticlockwise"
                        | "back-forth"
                        | "clockwise"
                        | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    falseState?: {
                      /**
                       * how the item moves itself. Starts as its config's, and controllers can
                       * change it
                       */
                      locomotion?:
                        | "anticlockwise"
                        | "back-forth"
                        | "clockwise"
                        | "forwards";
                      /**
                       * disabled in state is a simple boolean, not the multiple-options from the json config
                       * that describes when the item is on or off
                       */
                      disabled?: false | true;
                      facing?:
                        | "away"
                        | "awayLeft"
                        | "awayRight"
                        | "down"
                        | "left"
                        | "right"
                        | "towards"
                        | "towardsLeft"
                        | "towardsRight"
                        | "up";
                    };
                    /**
                     * the way round the targets go for the on setting, and the other way for
                     * the off setting:
                     *   "clockwise": {trueState: {locomotion: "clockwise"}, falseState: {locomotion: "anticlockwise"}},
                     *   "anticlockwise": {trueState: {locomotion: "anticlockwise"}, falseState: {locomotion: "clockwise"}},
                     */
                    sense?: "anticlockwise" | "clockwise";
                    /**
                     * the targets turn to face the opposite way every time their controller
                     * changes setting
                     */
                    opposite?: true;
                    /**
                     * the direction the targets face for the on setting; they face the opposite
                     * direction for the off setting
                     */
                    facing?: "away" | "left" | "right" | "towards";
                    /**
                     * the targets' disabled state for the on setting, and the opposite for the
                     * off setting:
                     *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                     *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                     */
                    disabled?: false | true;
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
          /**
           * disabled teleporters don't teleport until a controller enables them
           */
          disabled?: false | true;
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
                expectType: "barrier";
                itemIds?: string[];
                trueState?: {
                  disappearing?: {
                    on: "touch";
                  } | null;
                };
                falseState?: {
                  disappearing?: {
                    on: "touch";
                  } | null;
                };
                /**
                 * the targets' disappearing state for the on setting, and the other for
                 * the off setting:
                 *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                 *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                 */
                disappearing?: {
                  on: "touch";
                } | null;
              }
            | {
                expectType: "block";
                itemIds?: string[];
                trueState?: {
                  disappearing?: {
                    on: "stand";
                  } | null;
                };
                falseState?: {
                  disappearing?: {
                    on: "stand";
                  } | null;
                };
                /**
                 * the targets' disappearing state for the on setting, and the other for
                 * the off setting:
                 *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                 *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                 */
                disappearing?: {
                  on: "stand";
                } | null;
              }
            | {
                expectType: "bubbleRobot";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "patrol-randomly-xy8";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "patrol-randomly-xy8";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "button";
                itemIds?: string[];
                trueState?: {
                  /**
                   * disabled buttons can't be pressed
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * disabled buttons can't be pressed
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "charles";
                itemIds?: string[];
                trueState?: {
                  disabled?: false | true;
                };
                falseState?: {
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "computerBot";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "patrol-randomly-xy4-and-reverse"
                    | "towards-on-shortest-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "patrol-randomly-xy4-and-reverse"
                    | "towards-on-shortest-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "conveyor";
                itemIds?: string[];
                trueState?: {
                  disappearing?: {
                    on: "stand";
                  } | null;
                  disabled?: false | true;
                  /**
                   * the direction the belt carries items, as a cardinal unit vector
                   */
                  direction?: "away" | "left" | "right" | "towards";
                };
                falseState?: {
                  disappearing?: {
                    on: "stand";
                  } | null;
                  disabled?: false | true;
                  /**
                   * the direction the belt carries items, as a cardinal unit vector
                   */
                  direction?: "away" | "left" | "right" | "towards";
                };
                /**
                 * true means the on setting reverses the conveyor (opposite of config direction),
                 * false means the off setting reverses it.
                 * "reverse" = set direction to the opposite of the item's config.direction.
                 */
                reverses?: false | true;
                /**
                 * the targets' disappearing state for the on setting, and the other for
                 * the off setting:
                 *   null: {trueState: {disappearing: null}, falseState: {disappearing: {on: ...}}},
                 *   {on: ...}: {trueState: {disappearing: {on: ...}}, falseState: {disappearing: null}},
                 */
                disappearing?: {
                  on: "stand";
                } | null;
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "cyberman";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "towards-on-shortest-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "towards-on-shortest-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "dalek";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "patrol-randomly-diagonal";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "patrol-randomly-diagonal";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "deadlyBlock";
                itemIds?: string[];
                trueState?: {
                  disabled?: false | true;
                };
                falseState?: {
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "elephant";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "patrol-randomly-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "patrol-randomly-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "elephantHead";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "turn-to-player";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "turn-to-player";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "emitter";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how long between emissions?
                   */
                  period?: number;
                  /**
                   * how many total should this emitter emit? Null for no limit
                   */
                  maximum?: null | number;
                  /**
                   * disabled emitters don't emit until a controller enables them
                   */
                  disabled?: false | true;
                  quantityEmitted?: number;
                };
                falseState?: {
                  /**
                   * how long between emissions?
                   */
                  period?: number;
                  /**
                   * how many total should this emitter emit? Null for no limit
                   */
                  maximum?: null | number;
                  /**
                   * disabled emitters don't emit until a controller enables them
                   */
                  disabled?: false | true;
                  quantityEmitted?: number;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "emperor";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "emperorsGuardian";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "towards-analogue-unless-planet-crowns"
                    | {
                        type: "towards-analogue-unless-planet-crowns";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "towards-analogue-unless-planet-crowns"
                    | {
                        type: "towards-analogue-unless-planet-crowns";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "helicopterBug";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "patrol-randomly-xy8"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "patrol-randomly-xy8"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "homingBot";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "towards-tripped-on-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "towards-tripped-on-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "joystick";
                itemIds?: string[];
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
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "lamp";
                itemIds?: string[];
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
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "lift";
                itemIds?: string[];
                trueState?: {
                  top?: number;
                  bottom?: number;
                  /**
                   * disabled lifts don't move until a controller enables them
                   */
                  disabled?: false | true;
                  /**
                   * the way the lift is going, as a unit vector straight up or down
                   * (not a DirectionZ string like in the config)
                   */
                  direction?: "down" | "up";
                };
                falseState?: {
                  top?: number;
                  bottom?: number;
                  /**
                   * disabled lifts don't move until a controller enables them
                   */
                  disabled?: false | true;
                  /**
                   * the way the lift is going, as a unit vector straight up or down
                   * (not a DirectionZ string like in the config)
                   */
                  direction?: "down" | "up";
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "mirror";
                itemIds?: string[];
                trueState?: {
                  /**
                   * which way (in screen terms) the mirror last turned - decided by which
                   * side of the pane's centre it was pushed on. The flip transition frame
                   * renders the pane mid-turn in this direction
                   */
                  flipDirection?: "anticlockwise" | "clockwise";
                };
                falseState?: {
                  /**
                   * which way (in screen terms) the mirror last turned - decided by which
                   * side of the pane's centre it was pushed on. The flip transition frame
                   * renders the pane mid-turn in this direction
                   */
                  flipDirection?: "anticlockwise" | "clockwise";
                };
                /**
                 * the way the mirror turns (90°, to its other orientation) every time
                 * its controller changes setting
                 */
                rotates?: "anticlockwise" | "clockwise";
              }
            | {
                expectType: "monkey";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    "patrol-randomly-xy4" | "towards-on-shortest-axis-xy4";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "movingPlatform";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "back-forth"
                    | "clockwise"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    | "back-forth"
                    | "clockwise"
                    | "towards-analogue"
                    | {
                        type: "towards-analogue";
                        walkTowardsRadius?: number;
                      };
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "skiHead";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "back-forth" | "clockwise" | "forwards";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?: "back-forth" | "clockwise" | "forwards";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "switch";
                itemIds?: string[];
                trueState?: {
                  /**
                   * disabled switches can't be toggled
                   */
                  disabled?: false | true;
                  isOn?: false | true;
                };
                falseState?: {
                  /**
                   * disabled switches can't be toggled
                   */
                  disabled?: false | true;
                  isOn?: false | true;
                };
                /**
                 * the targeted switches change to their other setting every time this switch
                 * does, whichever they are at, and switch their own targets in turn
                 */
                flip?: true;
                /**
                 * whether the targeted switches are on: as this switch is, or the
                 * opposite. They change every time this switch does, and switch their
                 * own targets in turn:
                 *   true: {trueState: {isOn: true}, falseState: {isOn: false}},
                 *   false: {trueState: {isOn: false}, falseState: {isOn: true}},
                 *
                 * for ganged switches - test on:
                 *  * original/#penitentiary3
                 *  * original/#moonbase13
                 *  * sequel/turtle_dance
                 */
                gang?: false | true;
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "teleporter";
                itemIds?: string[];
                trueState?: {
                  /**
                   * disabled teleporters don't teleport until a controller enables them
                   */
                  disabled?: false | true;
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
                falseState?: {
                  /**
                   * disabled teleporters don't teleport until a controller enables them
                   */
                  disabled?: false | true;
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
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "timer";
                itemIds?: string[];
                trueState?: {
                  /**
                   * disabled timers don't fire
                   */
                  disabled?: false | true;
                };
                falseState?: {
                  /**
                   * disabled timers don't fire
                   */
                  disabled?: false | true;
                };
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
              }
            | {
                expectType: "turtle";
                itemIds?: string[];
                trueState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    "anticlockwise" | "back-forth" | "clockwise" | "forwards";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                falseState?: {
                  /**
                   * how the item moves itself. Starts as its config's, and controllers can
                   * change it
                   */
                  locomotion?:
                    "anticlockwise" | "back-forth" | "clockwise" | "forwards";
                  /**
                   * disabled in state is a simple boolean, not the multiple-options from the json config
                   * that describes when the item is on or off
                   */
                  disabled?: false | true;
                  facing?:
                    | "away"
                    | "awayLeft"
                    | "awayRight"
                    | "down"
                    | "left"
                    | "right"
                    | "towards"
                    | "towardsLeft"
                    | "towardsRight"
                    | "up";
                };
                /**
                 * the way round the targets go for the on setting, and the other way for
                 * the off setting:
                 *   "clockwise": {trueState: {locomotion: "clockwise"}, falseState: {locomotion: "anticlockwise"}},
                 *   "anticlockwise": {trueState: {locomotion: "anticlockwise"}, falseState: {locomotion: "clockwise"}},
                 */
                sense?: "anticlockwise" | "clockwise";
                /**
                 * the targets turn to face the opposite way every time their controller
                 * changes setting
                 */
                opposite?: true;
                /**
                 * the direction the targets face for the on setting; they face the opposite
                 * direction for the off setting
                 */
                facing?: "away" | "left" | "right" | "towards";
                /**
                 * the targets' disabled state for the on setting, and the opposite for the
                 * off setting:
                 *   true: {trueState: {disabled: true}, falseState: {disabled: false}},
                 *   false: {trueState: {disabled: false}, falseState: {disabled: true}},
                 */
                disabled?: false | true;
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
          locomotion: "anticlockwise" | "back-forth" | "clockwise" | "forwards";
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
