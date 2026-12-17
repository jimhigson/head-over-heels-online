import { inferRoomJson, type RoomJson } from "../../model/RoomJson.ts";
import type { OriginalCampaignRoomId } from "../OriginalCampaignRoomId.ts";

export const room = inferRoomJson({
  color: { hue: "white", shade: "basic" },
  items: {
    d: {
      config: { direction: "right", toRoom: "moonbase15" },
      position: { x: 0, y: 3, z: 0 },
      type: "door",
    },
    d1: {
      config: { direction: "towards", toRoom: "moonbase13" },
      position: { x: 2, y: 0, z: 0 },
      type: "door",
    },
    db: {
      config: { style: "toaster" },
      position: { x: 5, y: 2, z: 0 },
      type: "deadlyBlock",
    },
    db_1: {
      config: { style: "toaster", times: { y: 3 } },
      position: { x: 5, y: 3, z: 0 },
      type: "deadlyBlock",
    },
    f: {
      config: {
        floorType: "standable",
        scenery: "moonbase",
        times: { x: 6, y: 8 },
      },
      position: { x: 0, y: 0, z: 0 },
      type: "floor",
    },
    m: {
      config: {
        locomotion: "towards-tripped-on-axis-xy4",
      },
      position: { x: 2, y: 7, z: 0 },
      type: "homingBot",
    },
    m1: {
      config: {
        disabled: true,
        wakesOn: "player-near",
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "right",
      },
      position: { x: 5, y: 2, z: 1 },
      type: "cyberman",
    },
    m2: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "right",
      },
      position: { x: 5, y: 3, z: 1 },
      type: "cyberman",
    },
    m3: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "right",
      },
      position: { x: 5, y: 4, z: 1 },
      type: "cyberman",
    },
    m4: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "right",
      },
      position: { x: 5, y: 5, z: 1 },
      type: "cyberman",
    },
    w: {
      config: { direction: "right", tiles: ["coil", "window1", "window2"] },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w1: {
      config: { direction: "towards", tiles: ["coil", "window1"] },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w2: {
      config: { direction: "right", tiles: ["window1", "window2", "window3"] },
      position: { x: 0, y: 5, z: 0 },
      type: "wall",
    },
    w3: {
      config: {
        direction: "away",
        tiles: ["window1", "coil", "window2", "window3", "coil", "window1"],
      },
      position: { x: 0, y: 8, z: 0 },
      type: "wall",
    },
    w4: {
      config: { direction: "towards", tiles: ["coil", "window1"] },
      position: { x: 4, y: 0, z: 0 },
      type: "wall",
    },
    w5: {
      config: {
        direction: "left",
        tiles: [
          "window3",
          "window1",
          "coil",
          "window2",
          "window3",
          "coil",
          "window3",
          "window1",
        ],
      },
      position: { x: 6, y: 0, z: 0 },
      type: "wall",
    },
  },
  planet: "moonbase",
}) satisfies RoomJson<OriginalCampaignRoomId, string, "moonbase">;
