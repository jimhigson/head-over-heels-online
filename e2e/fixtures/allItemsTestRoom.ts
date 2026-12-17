import {
  type Campaign,
  campaignFormatVersion,
} from "../../src/model/modelTypes";
import { inferRoomJson, type RoomJson } from "../../src/model/RoomJson";

/**
 * a purpose-built 16×16 moonbase room for the full-circle camera sweep: as
 * many visually distinct item types as possible, each directional type at
 * every direction and each styled type in every style. Sized to fit fully on
 * screen at the highest emulated resolution.
 *
 * every item sits on the floor (z=0), laid out on a grid across the room so
 * each stands apart and stays readable at every camera angle.
 */
export const allItemsTestRoom = inferRoomJson({
  color: { hue: "cyan", shade: "basic" },
  planet: "moonbase",
  items: {
    floor: {
      config: {
        floorType: "standable",
        scenery: "moonbase",
        times: { x: 16, y: 16 },
      },
      position: { x: 0, y: 0, z: 0 },
      type: "floor",
    },

    // away wall split around a door; every moonbase tile type appears:
    wallAway1: {
      config: {
        direction: "away",
        tiles: [
          "coil",
          "window1",
          "window2",
          "window3",
          "window-clear",
          "coil",
          "window1",
        ],
      },
      position: { x: 0, y: 16, z: 0 },
      type: "wall",
    },
    doorAway: {
      config: { direction: "away", toRoom: "allItemsTestRoom" },
      position: { x: 7, y: 16, z: 0 },
      type: "door",
    },
    wallAway2: {
      config: {
        direction: "away",
        tiles: [
          "window2",
          "window3",
          "coil",
          "window-clear",
          "window1",
          "window2",
          "window3",
        ],
      },
      position: { x: 9, y: 16, z: 0 },
      type: "wall",
    },
    // left wall split around a door:
    wallLeft1: {
      config: {
        direction: "left",
        tiles: [
          "window2",
          "coil",
          "window-clear",
          "window1",
          "window3",
          "window2",
          "coil",
        ],
      },
      position: { x: 16, y: 0, z: 0 },
      type: "wall",
    },
    doorLeft: {
      config: { direction: "left", toRoom: "allItemsTestRoom" },
      position: { x: 16, y: 7, z: 0 },
      type: "door",
    },
    wallLeft2: {
      config: {
        direction: "left",
        tiles: [
          "window3",
          "window1",
          "coil",
          "window2",
          "window-clear",
          "window1",
          "coil",
        ],
      },
      position: { x: 16, y: 9, z: 0 },
      type: "wall",
    },
    // towards/right walls too (hidden at the base angle, but they render
    // once the camera rotates them to the far side), split around doors:
    wallTowards1: {
      config: {
        direction: "towards",
        tiles: [
          "window1",
          "coil",
          "window2",
          "window-clear",
          "window3",
          "coil",
          "window1",
          "window2",
          "window3",
          "coil",
          "window-clear",
          "window1",
        ],
      },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    wallTowards2: {
      config: { direction: "towards", tiles: ["window2", "coil"] },
      position: { x: 14, y: 0, z: 0 },
      type: "wall",
    },
    wallRight1: {
      config: {
        direction: "right",
        tiles: [
          "window3",
          "window2",
          "coil",
          "window1",
          "window-clear",
          "window2",
          "coil",
          "window3",
          "window1",
          "coil",
          "window2",
          "window-clear",
        ],
      },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    wallRight2: {
      config: { direction: "right", tiles: ["window1", "window3"] },
      position: { x: 0, y: 14, z: 0 },
      type: "wall",
    },
    // doors in the hidden walls too:
    doorTowards: {
      config: { direction: "towards", toRoom: "allItemsTestRoom" },
      position: { x: 12, y: 0, z: 0 },
      type: "door",
    },
    doorRight: {
      config: { direction: "right", toRoom: "allItemsTestRoom" },
      position: { x: 0, y: 12, z: 0 },
      type: "door",
    },

    // both playable characters (head is the starting player):
    head: {
      config: { which: "head" },
      position: { x: 0, y: 0, z: 0 },
      type: "player",
    },
    heels: {
      config: { which: "heels" },
      position: { x: 2, y: 0, z: 0 },
      type: "player",
    },

    // one of every simple pickup:
    fish: {
      config: { gives: "reincarnation" },
      position: { x: 3, y: 0, z: 0 },
      type: "pickup",
    },
    doughnuts: {
      config: { gives: "doughnuts" },
      position: { x: 5, y: 0, z: 0 },
      type: "pickup",
    },
    bag: {
      config: { gives: "bag" },
      position: { x: 6, y: 0, z: 0 },
      type: "pickup",
    },
    hooter: {
      config: { gives: "hooter" },
      position: { x: 8, y: 0, z: 0 },
      type: "pickup",
    },
    jumps: {
      config: { gives: "jumps" },
      position: { x: 9, y: 0, z: 0 },
      type: "pickup",
    },
    shield: {
      config: { gives: "shield" },
      position: { x: 11, y: 0, z: 0 },
      type: "pickup",
    },
    extraLife: {
      config: { gives: "extra-life" },
      position: { x: 14, y: 0, z: 0 },
      type: "pickup",
    },
    fast: {
      config: { gives: "fast" },
      position: { x: 15, y: 0, z: 0 },
      type: "pickup",
    },
    crown: {
      config: { gives: "crown", planet: "egyptus" },
      position: { x: 0, y: 2, z: 0 },
      type: "pickup",
    },
    scroll: {
      config: {
        gives: "scroll",
        source: "inline",
        markdown: "sweep allItemsTestRoom",
      },
      position: { x: 2, y: 2, z: 0 },
      type: "pickup",
    },
    sceneryCrown: {
      config: { planet: "safari" },
      position: { x: 3, y: 2, z: 0 },
      type: "sceneryCrown",
    },
    teleporter: {
      config: {},
      position: { x: 5, y: 2, z: 0 },
      type: "teleporter",
    },

    // sliding/moveable things, both spiky ball phases:
    spikyBallPhase1: {
      config: { style: "spikyBall", startingPhase: 1 },
      position: { x: 6, y: 2, z: 0 },
      type: "slidingDeadly",
    },
    spikyBallPhase2: {
      config: { style: "spikyBall", startingPhase: 2 },
      position: { x: 8, y: 2, z: 0 },
      type: "slidingDeadly",
    },
    deadFish: {
      config: { style: "deadFish" },
      position: { x: 9, y: 2, z: 0 },
      type: "moveableDeadly",
    },
    puck: {
      config: { style: "puck" },
      position: { x: 11, y: 2, z: 0 },
      type: "slidingBlock",
    },
    slidingBook: {
      config: { style: "book" },
      position: { x: 12, y: 2, z: 0 },
      type: "slidingBlock",
    },
    spikes: {
      config: {},
      position: { x: 14, y: 2, z: 0 },
      type: "spikes",
    },
    spikesRow: {
      config: { times: { x: 2 } },
      position: { x: 0, y: 3, z: 0 },
      type: "spikes",
    },

    // barriers on both axes, with times:
    barrierTall: {
      config: { axis: "x", times: { x: 3, z: 10 } },
      position: { x: 2, y: 3, z: 0 },
      type: "barrier",
    },
    barrierY: {
      config: { axis: "y", times: { y: 3 } },
      position: { x: 15, y: 2, z: 0 },
      type: "barrier",
    },

    // portable blocks, every style:
    portableCube: {
      config: { style: "cube" },
      position: { x: 5, y: 3, z: 0 },
      type: "portableBlock",
    },
    portableDrum: {
      config: { style: "drum" },
      position: { x: 6, y: 3, z: 0 },
      type: "portableBlock",
    },
    portableSticks: {
      config: { style: "sticks" },
      position: { x: 8, y: 3, z: 0 },
      type: "portableBlock",
    },

    // deadly blocks, both styles, single and multiplied:
    deadlyBlockTall: {
      config: { style: "toaster", times: { z: 10 } },
      position: { x: 9, y: 3, z: 0 },
      type: "deadlyBlock",
    },
    deadlyVolcano: {
      config: { style: "volcano" },
      position: { x: 11, y: 3, z: 0 },
      type: "deadlyBlock",
    },
    deadlyToasterRow: {
      config: { style: "toaster", times: { x: 2 } },
      position: { x: 12, y: 3, z: 0 },
      type: "deadlyBlock",
    },
    hushPuppy: {
      config: {},
      position: { x: 14, y: 3, z: 0 },
      type: "hushPuppy",
    },

    // scenery players: both characters at every legal (8-way) direction:
    sceneryHeadAway: {
      config: { which: "head", direction: "away" },
      position: { x: 0, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadAwayRight: {
      config: { which: "head", direction: "awayRight" },
      position: { x: 2, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadRight: {
      config: { which: "head", direction: "right" },
      position: { x: 3, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadTowardsRight: {
      config: { which: "head", direction: "towardsRight" },
      position: { x: 5, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadTowards: {
      config: { which: "head", direction: "towards" },
      position: { x: 6, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadTowardsLeft: {
      config: { which: "head", direction: "towardsLeft" },
      position: { x: 8, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadLeft: {
      config: { which: "head", direction: "left" },
      position: { x: 9, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeadAwayLeft: {
      config: { which: "head", direction: "awayLeft" },
      position: { x: 11, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsAway: {
      config: { which: "heels", direction: "away" },
      position: { x: 12, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsAwayRight: {
      config: { which: "heels", direction: "awayRight" },
      position: { x: 14, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsRight: {
      config: { which: "heels", direction: "right" },
      position: { x: 15, y: 5, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsTowardsRight: {
      config: { which: "heels", direction: "towardsRight" },
      position: { x: 0, y: 6, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsTowards: {
      config: { which: "heels", direction: "towards" },
      position: { x: 2, y: 6, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsTowardsLeft: {
      config: { which: "heels", direction: "towardsLeft" },
      position: { x: 3, y: 6, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsLeft: {
      config: { which: "heels", direction: "left" },
      position: { x: 5, y: 6, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHeelsAwayLeft: {
      config: { which: "heels", direction: "awayLeft" },
      position: { x: 6, y: 6, z: 0 },
      type: "sceneryPlayer",
    },

    // blocks: every style, single/multiplied, and towers of assorted heights
    // (blockTower1/2 and the 10-high towerTall):
    blockTall: {
      config: { style: "artificial", times: { z: 10 } },
      position: { x: 8, y: 6, z: 0 },
      type: "block",
    },
    blockArtificialRow: {
      config: { style: "artificial", times: { x: 2 } },
      position: { x: 9, y: 6, z: 0 },
      type: "block",
    },
    blockOrganic: {
      config: { style: "organic" },
      position: { x: 11, y: 6, z: 0 },
      type: "block",
    },
    blockOrganicColumn: {
      config: { style: "organic", times: { y: 2 } },
      position: { x: 12, y: 6, z: 0 },
      type: "block",
    },
    blockBook: {
      config: { style: "book" },
      position: { x: 14, y: 6, z: 0 },
      type: "block",
    },
    blockTower1: {
      config: { style: "tower" },
      position: { x: 15, y: 6, z: 0 },
      type: "block",
    },
    blockTower2: {
      config: { style: "tower", times: { z: 2 } },
      position: { x: 0, y: 8, z: 0 },
      type: "block",
    },
    towerTall: {
      config: { style: "tower", times: { z: 10 } },
      position: { x: 2, y: 8, z: 0 },
      type: "block",
    },

    // lamps at every direction, shining and dark, stacked and single:
    lampAway: {
      config: { direction: "away", disabled: false },
      position: { x: 3, y: 8, z: 0 },
      type: "lamp",
    },
    lampTowards: {
      config: { direction: "towards", disabled: true },
      position: { x: 5, y: 8, z: 0 },
      type: "lamp",
    },
    lampLeft: {
      config: { direction: "left", disabled: false, times: { z: 2 } },
      position: { x: 6, y: 8, z: 0 },
      type: "lamp",
    },
    lampRight: {
      config: { direction: "right", disabled: true },
      position: { x: 8, y: 8, z: 0 },
      type: "lamp",
    },

    // conveyors at every direction plus a multiplied run:
    convAway: {
      config: { direction: "away", disabled: true },
      position: { x: 9, y: 8, z: 0 },
      type: "conveyor",
    },
    convTowards: {
      config: { direction: "towards", disabled: true },
      position: { x: 11, y: 8, z: 0 },
      type: "conveyor",
    },
    convLeft: {
      config: { direction: "left", disabled: true },
      position: { x: 12, y: 8, z: 0 },
      type: "conveyor",
    },
    convRight: {
      config: { direction: "right", disabled: true },
      position: { x: 14, y: 8, z: 0 },
      type: "conveyor",
    },
    convRun: {
      config: { direction: "left", disabled: true, times: { x: 2 } },
      position: { x: 0, y: 9, z: 0 },
      type: "conveyor",
    },

    // mirrors: both orientations, single and stacked:
    mirrorAwayRight: {
      config: { orientation: "awayRight" },
      position: { x: 15, y: 8, z: 0 },
      type: "mirror",
    },
    mirrorTall: {
      config: { orientation: "awayRight", times: { z: 10 } },
      position: { x: 2, y: 9, z: 0 },
      type: "mirror",
    },
    mirrorAwayLeft: {
      config: { orientation: "awayLeft" },
      position: { x: 3, y: 9, z: 0 },
      type: "mirror",
    },
    mirrorAwayLeftStacked: {
      config: { orientation: "awayLeft", times: { z: 2 } },
      position: { x: 5, y: 9, z: 0 },
      type: "mirror",
    },

    charles: {
      config: { disabled: true },
      position: { x: 6, y: 9, z: 0 },
      type: "charles",
    },
    joystick: {
      config: {},
      position: { x: 8, y: 9, z: 0 },
      type: "joystick",
    },
    movingPlatform: {
      config: {
        locomotion: "back-forth",
        disabled: true,
        direction: "away",
      },
      position: { x: 9, y: 9, z: 0 },
      type: "movingPlatform",
    },
    portableTeleporter: {
      config: {},
      position: { x: 11, y: 9, z: 0 },
      type: "portableTeleporter",
    },

    // two further mirrors, one tall:
    mirrorBeamAway: {
      config: { orientation: "awayRight" },
      position: { x: 12, y: 9, z: 0 },
      type: "mirror",
    },
    mirrorBeamLeft: {
      config: { orientation: "awayLeft", times: { z: 2 } },
      position: { x: 14, y: 9, z: 0 },
      type: "mirror",
    },
    // every monster type at every direction, enabled so its enabled-state
    // sprite shows:
    turtleAwayOn: {
      config: {
        direction: "away",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 15, y: 9, z: 0 },
      type: "turtle",
    },
    turtleTowardsOn: {
      config: {
        direction: "towards",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 0, y: 11, z: 0 },
      type: "turtle",
    },
    turtleLeftOn: {
      config: {
        direction: "left",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 2, y: 11, z: 0 },
      type: "turtle",
    },
    turtleRightOn: {
      config: {
        direction: "right",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 3, y: 11, z: 0 },
      type: "turtle",
    },
    cybermanAwayOn: {
      config: {
        direction: "away",
        locomotion: "towards-on-shortest-axis-xy4",
        disabled: false,
      },
      position: { x: 5, y: 11, z: 0 },
      type: "cyberman",
    },
    cybermanTowardsOn: {
      config: {
        direction: "towards",
        locomotion: "towards-on-shortest-axis-xy4",
        disabled: false,
      },
      position: { x: 6, y: 11, z: 0 },
      type: "cyberman",
    },
    cybermanLeftOn: {
      config: {
        direction: "left",
        locomotion: "towards-on-shortest-axis-xy4",
        disabled: false,
      },
      position: { x: 8, y: 11, z: 0 },
      type: "cyberman",
    },
    cybermanRightOn: {
      config: {
        direction: "right",
        locomotion: "towards-on-shortest-axis-xy4",
        disabled: false,
      },
      position: { x: 9, y: 11, z: 0 },
      type: "cyberman",
    },
    helicopterBugOn: {
      config: {
        locomotion: "patrol-randomly-xy8",
        disabled: false,
      },
      position: { x: 11, y: 11, z: 0 },
      type: "helicopterBug",
    },
    bubbleRobotOn: {
      config: {
        locomotion: "patrol-randomly-xy8",
        disabled: false,
      },
      position: { x: 12, y: 11, z: 0 },
      type: "bubbleRobot",
    },
    homingBotOn: {
      config: {
        locomotion: "towards-tripped-on-axis-xy4",
        disabled: false,
      },
      position: { x: 14, y: 11, z: 0 },
      type: "homingBot",
    },
    dalekOn: {
      config: {
        locomotion: "patrol-randomly-diagonal",
        disabled: false,
      },
      position: { x: 15, y: 11, z: 0 },
      type: "dalek",
    },
    elephantOn: {
      config: {
        locomotion: "patrol-randomly-xy4",
        disabled: false,
      },
      position: { x: 2, y: 12, z: 0 },
      type: "elephant",
    },
    emperorOn: {
      config: {
        locomotion: "towards-analogue",
        disabled: false,
      },
      position: { x: 3, y: 12, z: 0 },
      type: "emperor",
    },
    emperorsGuardianOn: {
      config: {
        locomotion: "towards-analogue-unless-planet-crowns",
        disabled: false,
      },
      position: { x: 5, y: 12, z: 0 },
      type: "emperorsGuardian",
    },
    computerBotAwayOn: {
      config: {
        direction: "away",
        locomotion: "patrol-randomly-xy4-and-reverse",
        disabled: false,
      },
      position: { x: 6, y: 12, z: 0 },
      type: "computerBot",
    },
    computerBotTowardsOn: {
      config: {
        direction: "towards",
        locomotion: "patrol-randomly-xy4-and-reverse",
        disabled: false,
      },
      position: { x: 8, y: 12, z: 0 },
      type: "computerBot",
    },
    computerBotLeftOn: {
      config: {
        direction: "left",
        locomotion: "patrol-randomly-xy4-and-reverse",
        disabled: false,
      },
      position: { x: 9, y: 12, z: 0 },
      type: "computerBot",
    },
    computerBotRightOn: {
      config: {
        direction: "right",
        locomotion: "patrol-randomly-xy4-and-reverse",
        disabled: false,
      },
      position: { x: 11, y: 12, z: 0 },
      type: "computerBot",
    },
    monkeyAwayOn: {
      config: {
        direction: "away",
        locomotion: "patrol-randomly-xy4",
        disabled: false,
      },
      position: { x: 12, y: 12, z: 0 },
      type: "monkey",
    },
    monkeyTowardsOn: {
      config: {
        direction: "towards",
        locomotion: "patrol-randomly-xy4",
        disabled: false,
      },
      position: { x: 14, y: 12, z: 0 },
      type: "monkey",
    },
    monkeyLeftOn: {
      config: {
        direction: "left",
        locomotion: "patrol-randomly-xy4",
        disabled: false,
      },
      position: { x: 15, y: 12, z: 0 },
      type: "monkey",
    },
    monkeyRightOn: {
      config: {
        direction: "right",
        locomotion: "patrol-randomly-xy4",
        disabled: false,
      },
      position: { x: 0, y: 14, z: 0 },
      type: "monkey",
    },
    skiHeadGpAwayOn: {
      config: {
        style: "greenAndPink",
        direction: "away",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 2, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadGpTowardsOn: {
      config: {
        style: "greenAndPink",
        direction: "towards",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 3, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadGpLeftOn: {
      config: {
        style: "greenAndPink",
        direction: "left",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 5, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadGpRightOn: {
      config: {
        style: "greenAndPink",
        direction: "right",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 6, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadSsAwayOn: {
      config: {
        style: "starsAndStripes",
        direction: "away",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 8, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadSsTowardsOn: {
      config: {
        style: "starsAndStripes",
        direction: "towards",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 9, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadSsLeftOn: {
      config: {
        style: "starsAndStripes",
        direction: "left",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 11, y: 14, z: 0 },
      type: "skiHead",
    },
    skiHeadSsRightOn: {
      config: {
        style: "starsAndStripes",
        direction: "right",
        locomotion: "back-forth",
        disabled: false,
      },
      position: { x: 12, y: 14, z: 0 },
      type: "skiHead",
    },
    elephantHeadAwayOn: {
      config: {
        direction: "away",
        locomotion: "turn-to-player",
        disabled: false,
      },
      position: { x: 14, y: 14, z: 0 },
      type: "elephantHead",
    },
    elephantHeadTowardsOn: {
      config: {
        direction: "towards",
        locomotion: "turn-to-player",
        disabled: false,
      },
      position: { x: 15, y: 14, z: 0 },
      type: "elephantHead",
    },
    elephantHeadLeftOn: {
      config: {
        direction: "left",
        locomotion: "turn-to-player",
        disabled: false,
      },
      position: { x: 0, y: 15, z: 0 },
      type: "elephantHead",
    },
    elephantHeadRightOn: {
      config: {
        direction: "right",
        locomotion: "turn-to-player",
        disabled: false,
      },
      position: { x: 2, y: 15, z: 0 },
      type: "elephantHead",
    },
    // a row of deactivated monsters, one of every type, floating at z=4 above
    // the back edge: they render from the deactivated spritesheet variant,
    // which none of the "on" monsters above ever sample:
    bubbleRobotOff: {
      config: {
        locomotion: "patrol-randomly-xy8",
        disabled: true,
      },
      position: { x: 0, y: 15, z: 4 },
      type: "bubbleRobot",
    },
    computerBotOff: {
      config: {
        direction: "towards",
        locomotion: "patrol-randomly-xy4-and-reverse",
        disabled: true,
      },
      position: { x: 1, y: 15, z: 4 },
      type: "computerBot",
    },
    cybermanOff: {
      config: {
        direction: "towards",
        locomotion: "towards-on-shortest-axis-xy4",
        disabled: true,
      },
      position: { x: 2, y: 15, z: 4 },
      type: "cyberman",
    },
    elephantOff: {
      config: {
        locomotion: "patrol-randomly-xy4",
        disabled: true,
      },
      position: { x: 4, y: 15, z: 4 },
      type: "elephant",
    },
    elephantHeadOff: {
      config: {
        direction: "towards",
        locomotion: "turn-to-player",
        disabled: true,
      },
      position: { x: 5, y: 15, z: 4 },
      type: "elephantHead",
    },
    emperorOff: {
      config: {
        locomotion: "towards-analogue",
        disabled: true,
      },
      position: { x: 6, y: 15, z: 4 },
      type: "emperor",
    },
    emperorsGuardianOff: {
      config: {
        locomotion: "towards-analogue-unless-planet-crowns",
        disabled: true,
      },
      position: { x: 8, y: 15, z: 4 },
      type: "emperorsGuardian",
    },
    helicopterBugOff: {
      config: {
        locomotion: "patrol-randomly-xy8",
        disabled: true,
      },
      position: { x: 9, y: 15, z: 4 },
      type: "helicopterBug",
    },
    homingBotOff: {
      config: {
        locomotion: "towards-tripped-on-axis-xy4",
        disabled: true,
      },
      position: { x: 10, y: 15, z: 4 },
      type: "homingBot",
    },
    monkeyOff: {
      config: {
        direction: "towards",
        locomotion: "patrol-randomly-xy4",
        disabled: true,
      },
      position: { x: 12, y: 15, z: 4 },
      type: "monkey",
    },
    skiHeadOff: {
      config: {
        style: "greenAndPink",
        direction: "towards",
        locomotion: "back-forth",
        disabled: true,
      },
      position: { x: 13, y: 15, z: 4 },
      type: "skiHead",
    },
    turtleOff: {
      config: {
        direction: "towards",
        locomotion: "back-forth",
        disabled: true,
      },
      position: { x: 14, y: 15, z: 4 },
      type: "turtle",
    },
    dalekOff: {
      config: {
        locomotion: "patrol-randomly-diagonal",
        disabled: true,
      },
      position: { x: 15, y: 15, z: 4 },
      type: "dalek",
    },

    // headOverHeels (symbiosis) scenery players at every legal direction:
    sceneryHohAway: {
      config: { which: "headOverHeels", direction: "away" },
      position: { x: 3, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohAwayRight: {
      config: { which: "headOverHeels", direction: "awayRight" },
      position: { x: 5, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohRight: {
      config: { which: "headOverHeels", direction: "right" },
      position: { x: 6, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohTowardsRight: {
      config: { which: "headOverHeels", direction: "towardsRight" },
      position: { x: 8, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohTowards: {
      config: { which: "headOverHeels", direction: "towards" },
      position: { x: 9, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohTowardsLeft: {
      config: { which: "headOverHeels", direction: "towardsLeft" },
      position: { x: 11, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohLeft: {
      config: { which: "headOverHeels", direction: "left" },
      position: { x: 12, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
    sceneryHohAwayLeft: {
      config: { which: "headOverHeels", direction: "awayLeft" },
      position: { x: 14, y: 15, z: 0 },
      type: "sceneryPlayer",
    },
  },
}) satisfies RoomJson<"allItemsTestRoom", string, "moonbase">;

/**
 * a single-room campaign wrapping the allItemsTestRoom, for encoding into a
 * playtest-style `data:` campaign URL
 */
export const allItemsTestRoomCampaign: Campaign<"allItemsTestRoom"> = {
  formatVersion: campaignFormatVersion,
  locator: { campaignName: "all-items-test-room", userId: "e2e", version: -1 },
  rooms: { allItemsTestRoom },
};
