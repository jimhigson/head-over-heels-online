import { inferRoomJson, type RoomJson } from "../../model/RoomJson.ts";
import type { OriginalCampaignRoomId } from "../OriginalCampaignRoomId.ts";

export const room = inferRoomJson({
  color: { hue: "white", shade: "dimmed" },
  items: {
    d: {
      config: { direction: "right", toRoom: "safari10" },
      position: { x: 0, y: 2, z: 0 },
      type: "door",
    },
    d1: {
      config: { direction: "left", toRoom: "safari12" },
      position: { x: 6, y: 2, z: 0 },
      type: "door",
    },
    f: {
      config: {
        floorType: "standable",
        scenery: "safari",
        times: { x: 6, y: 6 },
      },
      position: { x: 0, y: 0, z: 0 },
      type: "floor",
    },
    m: {
      config: {
        locomotion: "patrol-randomly-xy4",
      },
      position: { x: 0, y: 0, z: 0 },
      type: "elephant",
    },
    m1: {
      config: {
        locomotion: "turn-to-player",
        direction: "right",
      },
      position: { x: 2, y: 3, z: 0 },
      type: "elephantHead",
    },
    m2: {
      config: {
        locomotion: "turn-to-player",
        direction: "right",
      },
      position: { x: 3, y: 1, z: 0 },
      type: "elephantHead",
    },
    m3: {
      config: {
        locomotion: "turn-to-player",
        direction: "right",
      },
      position: { x: 3, y: 5, z: 0 },
      type: "elephantHead",
    },
    w: {
      config: { direction: "right", tiles: ["wall", "shield"] },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w1: {
      config: {
        direction: "towards",
        tiles: ["wall", "shield", "wall", "window", "window", "wall"],
      },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w2: {
      config: { direction: "right", tiles: ["window", "wall"] },
      position: { x: 0, y: 4, z: 0 },
      type: "wall",
    },
    w3: {
      config: {
        direction: "away",
        tiles: ["shield", "wall", "window", "window", "wall", "shield"],
      },
      position: { x: 0, y: 6, z: 0 },
      type: "wall",
    },
    w4: {
      config: { direction: "left", tiles: ["wall", "shield"] },
      position: { x: 6, y: 0, z: 0 },
      type: "wall",
    },
    w5: {
      config: { direction: "left", tiles: ["shield", "wall"] },
      position: { x: 6, y: 4, z: 0 },
      type: "wall",
    },
  },
  planet: "safari",
}) satisfies RoomJson<OriginalCampaignRoomId, string, "safari">;
