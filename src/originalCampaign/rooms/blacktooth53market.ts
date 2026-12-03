import { inferRoomJson, type RoomJson } from "../../model/RoomJson.ts";
import type { OriginalCampaignRoomId } from "../OriginalCampaignRoomId.ts";

export const room = inferRoomJson({
  color: {
    hue: "white",
    shade: "dimmed",
  },
  items: {
    f: {
      config: {
        floorType: "standable",
        scenery: "market",
        times: {
          x: 6,
          y: 9,
        },
      },
      position: {
        x: 0,
        y: 0,
        z: 0,
      },
      type: "floor",
    },
    w: {
      config: {
        direction: "right",
        tiles: [
          "passage",
          "more-fruits",
          "fruits",
          "more-fruits",
          "fruits",
          "passage",
          "more-fruits",
          "fruits",
          "more-fruits",
        ],
      },
      position: {
        x: 0,
        y: 0,
        z: 0,
      },
      type: "wall",
    },
    w1: {
      config: {
        direction: "towards",
        tiles: ["passage", "more-fruits"],
      },
      position: {
        x: 0,
        y: 0,
        z: 0,
      },
      type: "wall",
    },
    w2: {
      config: {
        direction: "away",
        tiles: ["more-fruits", "fruits"],
      },
      position: {
        x: 0,
        y: 9,
        z: 0,
      },
      type: "wall",
    },
    sk: {
      config: {},
      position: {
        x: 2,
        y: 1,
        z: 0,
      },
      type: "spikes",
    },
    sk1: {
      config: {},
      position: {
        x: 2,
        y: 7,
        z: 0,
      },
      type: "spikes",
    },
    w3: {
      config: {
        direction: "towards",
        tiles: ["fruits", "passage"],
      },
      position: {
        x: 4,
        y: 0,
        z: 0,
      },
      type: "wall",
    },
    w4: {
      config: {
        direction: "away",
        tiles: ["more-fruits", "fruits"],
      },
      position: {
        x: 4,
        y: 9,
        z: 0,
      },
      type: "wall",
    },
    sk2: {
      config: {
        times: {
          y: 3,
        },
      },
      position: {
        x: 5,
        y: 3,
        z: 0,
      },
      type: "spikes",
    },
    w5: {
      config: {
        direction: "left",
        tiles: [
          "more-fruits",
          "fruits",
          "passage",
          "more-fruits",
          "fruits",
          "passage",
          "more-fruits",
          "fruits",
          "more-fruits",
        ],
      },
      position: {
        x: 6,
        y: 0,
        z: 0,
      },
      type: "wall",
    },
    d: {
      config: {
        direction: "towards",
        toRoom: "blacktooth52market",
      },
      position: {
        x: 2,
        y: 0,
        z: 0,
      },
      type: "door",
    },
    d1: {
      config: {
        direction: "away",
        toRoom: "blacktooth54",
      },
      position: {
        x: 2,
        y: 9,
        z: 0,
      },
      type: "door",
    },
    m: {
      config: {
        activated: "on",
        movement: "towards-analogue",
        which: "helicopterBug",
      },
      position: {
        x: 2.5,
        y: 4,
        z: 0,
      },
      type: "monster",
    },
  },
  planet: "market",
}) satisfies RoomJson<OriginalCampaignRoomId, string, "market">;
