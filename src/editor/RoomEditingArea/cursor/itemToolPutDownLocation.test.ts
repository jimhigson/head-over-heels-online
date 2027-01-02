import { expect, test } from "vitest";

import type { EditorRoomItemId } from "../../editorTypes";
import type { ItemTool, Tool } from "../interactivity/Tool";
import { ItemToolHandler } from "../interactivity/toolHandlers/ItemToolHandler";
import {
  blockPositionBlocks,
  blockRoom,
  projectFaceCentre,
  visibleSideFaces,
} from "./__test__/blockRoom";
import { setupRenderRoom } from "./__test__/setupRenderRoom";
import { findPointerPointingAt } from "./findPointerPointingAt";
import { itemToolPutDownLocation } from "./itemToolPutDownLocation";

const renderRoom = await setupRenderRoom();

const monkey: ItemTool = {
  type: "monkey",
  config: {
    disabled: true,
    direction: "towards",
    locomotion: "patrol-randomly-xy4",
  },
};
const monkeyTool: Tool = {
  type: "item",
  items: [{ ...monkey }],
};

test.for(
  visibleSideFaces.flatMap(({ cameraAngle, apparentRight, apparentTowards }) =>
    [apparentRight, apparentTowards].map((face) => ({ cameraAngle, face })),
  ),
)(
  "pointing at a side face puts the item down beside that face, not a block away (camera angle $cameraAngle.x,$cameraAngle.y, face $face.x,$face.y)",
  ({ cameraAngle, face }) => {
    const { room, block } = blockRoom();
    const pointingAt = findPointerPointingAt({
      scrXy: projectFaceCentre(block, face, cameraAngle),
      room,
      tool: monkeyTool,
      toolHandler: new ItemToolHandler(),
      gridResolution: 1,
      cameraAngle,
      roomRenderer: renderRoom(room, cameraAngle),
      previewOnlyJsonItemIds: new Set<EditorRoomItemId>(),
    });
    if (pointingAt.world === undefined) {
      throw new Error("the block's side face wasn't pointed at");
    }

    const axis = face.x !== 0 ? "x" : "y";
    // the block is one block wide, so the item beside it is one block along:
    expect<number | undefined>(
      itemToolPutDownLocation(
        { ...pointingAt, world: pointingAt.world },
        block,
        monkey,
        room.roomJson,
      )?.[axis],
    ).toBe(blockPositionBlocks[axis] + face[axis]);
  },
);
