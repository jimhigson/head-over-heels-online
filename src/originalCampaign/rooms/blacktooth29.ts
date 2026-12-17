import { inferRoomJson, type RoomJson } from "../../model/RoomJson.ts";
import type { OriginalCampaignRoomId } from "../OriginalCampaignRoomId.ts";

export const room = inferRoomJson({
  color: { hue: "white", shade: "dimmed" },
  items: {
    d: {
      config: { direction: "towards", toRoom: "blacktooth27fish" },
      position: { x: 2, y: 0, z: 0 },
      type: "door",
    },
    f: {
      config: {
        floorType: "standable",
        scenery: "blacktooth",
        times: { x: 6, y: 8 },
      },
      position: { x: 0, y: 0, z: 0 },
      type: "floor",
    },
    l: {
      config: { bottom: 0, direction: "up", top: 11 },
      position: { x: 0, y: 7, z: 7 },
      type: "lift",
    },
    m: {
      config: {
        locomotion: "towards-on-shortest-axis-xy4",
        direction: "towards",
      },
      position: { x: 5, y: 6, z: 0 },
      type: "cyberman",
    },
    w: {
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
      type: "wall",
    },
    w1: {
      config: { direction: "towards", tiles: ["plain", "plain"] },
      position: { x: 0, y: 0, z: 0 },
      type: "wall",
    },
    w2: {
      config: {
        direction: "away",
        tiles: ["plain", "armour", "shield", "shield", "armour", "plain"],
      },
      position: { x: 0, y: 8, z: 0 },
      type: "wall",
    },
    w3: {
      config: { direction: "towards", tiles: ["shield", "armour"] },
      position: { x: 4, y: 0, z: 0 },
      type: "wall",
    },
    w4: {
      config: {
        direction: "left",
        tiles: [
          "plain",
          "armour",
          "plain",
          "shield",
          "shield",
          "plain",
          "armour",
          "plain",
        ],
      },
      position: { x: 6, y: 0, z: 0 },
      type: "wall",
    },
  },
  meta: { subRooms: { "*": { up: { room: "blacktooth30" } } } },
  planet: "blacktooth",
}) satisfies RoomJson<OriginalCampaignRoomId, string, "blacktooth">;
