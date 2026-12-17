import { inferRoomJson, type RoomJson } from "../../model/RoomJson.ts";
import type { OriginalCampaignRoomId } from "../OriginalCampaignRoomId.ts";

export const room = inferRoomJson({
  color: { hue: "cyan", shade: "basic" },
  items: {
    d: {
      config: { direction: "towards", toRoom: "moonbase23" },
      position: { x: 3, y: 0, z: 0 },
      type: "door",
    },
    db: {
      config: { style: "toaster", times: { x: 3 } },
      position: { x: 0, y: 0, z: 0 },
      type: "deadlyBlock",
    },
    db1: {
      config: { style: "toaster", times: { x: 2 } },
      position: { x: 0, y: 7, z: 0 },
      type: "deadlyBlock",
    },
    db1_2: {
      config: { style: "toaster" },
      position: { x: 2, y: 7, z: 0 },
      type: "deadlyBlock",
    },
    db2: {
      config: { style: "toaster", times: { x: 3 } },
      position: { x: 5, y: 0, z: 0 },
      type: "deadlyBlock",
    },
    db3: {
      config: { style: "toaster", times: { x: 3 } },
      position: { x: 5, y: 7, z: 0 },
      type: "deadlyBlock",
    },
    f: {
      config: {
        floorType: "standable",
        scenery: "moonbase",
        times: { x: 8, y: 8 },
      },
      position: { x: 0, y: 0, z: 0 },
      type: "floor",
    },
    m: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "away",
      },
      position: { x: 0, y: 0, z: 1 },
      type: "cyberman",
    },
    m1: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 0, y: 7, z: 1 },
      type: "cyberman",
    },
    m10: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "away",
      },
      position: { x: 7, y: 0, z: 1 },
      type: "cyberman",
    },
    m11: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 7, y: 7, z: 1 },
      type: "cyberman",
    },
    m2: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "away",
      },
      position: { x: 1, y: 0, z: 1 },
      type: "cyberman",
    },
    m3: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 1, y: 7, z: 1 },
      type: "cyberman",
    },
    m4: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "away",
      },
      position: { x: 2, y: 0, z: 1 },
      type: "cyberman",
    },
    m5: {
      config: {
        disabled: true,
        wakesOn: "player-near",
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 2, y: 7, z: 1 },
      type: "cyberman",
    },
    m6: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "away",
      },
      position: { x: 5, y: 0, z: 1 },
      type: "cyberman",
    },
    m7: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 5, y: 7, z: 1 },
      type: "cyberman",
    },
    m8: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "away",
      },
      position: { x: 6, y: 0, z: 1 },
      type: "cyberman",
    },
    m9: {
      config: {
        disabled: true,
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 6, y: 7, z: 1 },
      type: "cyberman",
    },
    pi: {
      config: { gives: "scroll", page: "egyptus", source: "manual" },
      position: { x: 2, y: 3, z: 0 },
      type: "pickup",
    },
    t: {
      config: { times: { x: 2, y: 2 }, toRoom: "egyptus1" },
      position: { x: 3, y: 3, z: 0 },
      type: "teleporter",
    },
    w: {
      config: {
        direction: "right",
        tiles: [
          "coil",
          "window1",
          "window2",
          "window3",
          "coil",
          "window1",
          "window2",
          "window3",
        ],
      },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w1: {
      config: { direction: "towards", tiles: ["coil", "window1", "window2"] },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w2: {
      config: {
        direction: "away",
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
      position: { x: 0, y: 8, z: 0 },
      type: "wall",
    },
    w3: {
      config: {
        direction: "towards",
        tiles: ["window1", "window2", "window3"],
      },
      position: { x: 5, y: 0, z: 0 },
      type: "wall",
    },
    w4: {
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
      position: { x: 8, y: 0, z: 0 },
      type: "wall",
    },
  },
  meta: { label: { direction: "away", text: "Egyptus" } },
  planet: "moonbase",
}) satisfies RoomJson<OriginalCampaignRoomId, string, "moonbase">;
