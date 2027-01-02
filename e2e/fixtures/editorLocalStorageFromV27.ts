/**
 * what the editor in v27 (released August 2026) kept in local storage, captured
 * from it after adding a room to the untitled campaign it starts with. A dalek
 * was added to room_0, the room the editor opens, afterwards
 */
export const editorLocalStorageFromV27 = {
  "persist:hohol/levelEditor": {
    campaignInProgress: {
      meta: { published: false },
      locator: { userId: "anon", version: 0 },
      rooms: {
        room_0: {
          planet: "blacktooth",
          color: { hue: "cyan", shade: "basic" },
          items: {
            dalek: {
              type: "monster",
              config: {
                which: "dalek",
                movement: "patrol-randomly-diagonal",
                activated: "on",
              },
              position: { x: 3, y: 3, z: 0 },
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
            wA: {
              type: "wall",
              config: {
                direction: "away",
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
              position: { x: 0, y: 8, z: 0 },
            },
            wL: {
              type: "wall",
              config: {
                direction: "left",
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
              position: { x: 8, y: 0, z: 0 },
            },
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
          },
          id: "room_0",
        },
        room_1: {
          id: "room_1",
          planet: "blacktooth",
          color: { hue: "white", shade: "dimmed" },
          items: {
            f: {
              type: "floor",
              config: {
                floorType: "standable",
                scenery: "blacktooth",
                times: { x: 8, y: 8 },
              },
              position: { x: 0, y: 0, z: 0 },
            },
            w2: {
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
            w3: {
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
            w: {
              type: "wall",
              config: {
                direction: "away",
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
              position: { x: 0, y: 8, z: 0 },
            },
            w1: {
              type: "wall",
              config: {
                direction: "left",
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
              position: { x: 8, y: 0, z: 0 },
            },
          },
        },
      },
    },
    selectedRoomIds: ["room_1"],
    cursorRoom: { roomId: "room_1", subRoomId: "*" },
    tool: { type: "pointer" },
    gridResolution: 1,
    cameraAngle: { x: 1, y: 0 },
    autoCoalesce: true,
    wallsFloorsLocked: true,
    history: {},
    _persist: { version: 23, rehydrated: true },
  },
};
