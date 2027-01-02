import { inferRoomJson, type RoomJson } from "../../src/model/RoomJson";

/**
 * doors above other doors in the same wall, both in line with each other and
 * overlapping by half, at different heights above the floor and each other
 */
export const stackedDoorsRoom = inferRoomJson({
  planet: "blacktooth",
  color: { hue: "cyan", shade: "basic" },
  items: {
    wT: {
      type: "wall",
      config: {
        direction: "towards",
        tiles: [
          "plain",
          "plain",
          "armour",
          "shield",
          "shield",
          "armour",
          "plain",
          "plain",
        ],
      },
      position: { x: 0, y: 0, z: 0 },
    },
    wR: {
      type: "wall",
      config: {
        direction: "right",
        tiles: [
          "plain",
          "plain",
          "armour",
          "shield",
          "shield",
          "armour",
          "plain",
          "plain",
        ],
      },
      position: { x: 0, y: 0, z: 0 },
    },
    "w/beforeDoor": {
      type: "wall",
      config: { direction: "away", tiles: ["shield", "shield"] },
      position: { x: 3, y: 8, z: 0 },
    },
    "w/afterDoor": {
      type: "wall",
      config: { direction: "away", tiles: ["plain"] },
      position: { x: 7, y: 8, z: 0 },
    },
    "wL/beforeDoor": {
      type: "wall",
      config: { direction: "left", tiles: ["plain"] },
      position: { x: 8, y: 0, z: 0 },
    },
    "wL/afterDoor": {
      type: "wall",
      config: { direction: "left", tiles: ["plain"] },
      position: { x: 8, y: 7, z: 0 },
    },
    floor: {
      type: "floor",
      config: {
        floorType: "standable",
        scenery: "blacktooth",
        times: { x: 8, y: 8 },
      },
      position: { x: 0, y: 0, z: 0 },
    },
    head: {
      type: "player",
      config: { which: "head" },
      position: { x: 5, y: 4, z: 0 },
    },
    heels: {
      type: "player",
      config: { which: "heels" },
      position: { x: 3, y: 4, z: 0 },
    },
    d2: {
      type: "door",
      config: { direction: "away", toRoom: "stackedDoorsRoom" },
      position: { x: 0, y: 8, z: 1 },
    },
    t: {
      type: "teleporter",
      config: {},
      position: { x: 5, y: 1, z: 0 },
    },
    d: {
      type: "door",
      config: { direction: "away", toRoom: "stackedDoorsRoom" },
      position: { x: 1, y: 8, z: 7 },
    },
    d1: {
      type: "door",
      config: { direction: "away", toRoom: "stackedDoorsRoom" },
      position: { x: 5, y: 8, z: 2 },
    },
    d3: {
      type: "door",
      config: { direction: "away", toRoom: "stackedDoorsRoom" },
      position: { x: 5, y: 8, z: 8 },
    },
    d4: {
      type: "door",
      config: { direction: "left", toRoom: "stackedDoorsRoom" },
      position: { x: 8, y: 4, z: 1 },
    },
    d5: {
      type: "door",
      config: { direction: "left", toRoom: "stackedDoorsRoom" },
      position: { x: 8, y: 5, z: 6 },
    },
    d6: {
      type: "door",
      config: { direction: "left", toRoom: "stackedDoorsRoom" },
      position: { x: 8, y: 3, z: 6 },
    },
    d7: {
      type: "door",
      config: { direction: "left", toRoom: "stackedDoorsRoom" },
      position: { x: 8, y: 2, z: 1 },
    },
    d8: {
      type: "door",
      config: { direction: "left", toRoom: "stackedDoorsRoom" },
      position: { x: 8, y: 1, z: 7 },
    },
  },
}) satisfies RoomJson<"stackedDoorsRoom", string, "blacktooth">;
