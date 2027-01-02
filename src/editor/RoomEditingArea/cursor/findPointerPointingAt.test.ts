import { describe, expect, test } from "vitest";

import { blockSizePx } from "../../../game/physics/mechanicsConstants";
import { projectWorldXyzToScreenXy } from "../../../game/render/projections";
import { omit } from "../../../utils/pick";
import { quarterCameraAngles } from "../../../utils/vectors/cameraAngleVectors";
import type { Xy, Xyz } from "../../../utils/vectors/vectors";
import type {
  EditorRoomItemId,
  EditorRoomState,
  EditorUnionOfAllItemInPlayTypes,
} from "../../editorTypes";
import type { Tool } from "../interactivity/Tool";
import { ItemToolHandler } from "../interactivity/toolHandlers/ItemToolHandler";
import { PointerToolHandler } from "../interactivity/toolHandlers/PointerToolHandler";
import {
  blockJsonItemId,
  blockPositionBlocks,
  blockRoom,
  pointerTool,
  projectFaceCentre,
  visibleSideFaces,
} from "./__test__/blockRoom";
import { setupRenderRoom } from "./__test__/setupRenderRoom";
import {
  inPlayItemForJsonItemId,
  rightWallsRoom,
  wallDrawnAtCameraAngle,
  wallHiddenAtCameraAngle,
} from "./__test__/wallRoom";
import { findPointerPointingAt } from "./findPointerPointingAt";

const renderRoom = await setupRenderRoom();

const cameraAngleBase = { x: 1, y: 0 };

/** these rooms have no uncommitted previews in them */
const noPreviewedItems = new Set<EditorRoomItemId>();

/** the world position expected when pointing at the centre of the block's top */
const topFacePosition: Xyz = {
  x: blockPositionBlocks.x * blockSizePx.x,
  y: blockPositionBlocks.y * blockSizePx.y,
  z: (blockPositionBlocks.z + 1) * blockSizePx.z,
};

describe("at the base camera angle", () => {
  const { room, block } = blockRoom();
  const roomRenderer = renderRoom(room, cameraAngleBase);

  test("pointing at the top face finds the block, up face, and world position", () => {
    expect(
      findPointerPointingAt({
        scrXy: projectFaceCentre(block, { x: 0, y: 0, z: 1 }, cameraAngleBase),
        room,
        tool: pointerTool,
        toolHandler: new PointerToolHandler(),
        gridResolution: 1,
        cameraAngle: cameraAngleBase,
        roomRenderer,
        previewOnlyJsonItemIds: noPreviewedItems,
      }).world,
    ).toMatchObject({
      itemId: blockJsonItemId,
      position: topFacePosition,
      onItem: { face: { x: 0, y: 0, z: 1 } },
    });
  });

  test("pointing at empty space finds nothing", () => {
    expect(
      findPointerPointingAt({
        scrXy: { x: 1_000, y: 1_000 },
        room,
        tool: pointerTool,
        toolHandler: new PointerToolHandler(),
        gridResolution: 1,
        cameraAngle: cameraAngleBase,
        roomRenderer,
        previewOnlyJsonItemIds: noPreviewedItems,
      }).world,
    ).toBeUndefined();
  });
});

describe("at every camera angle", () => {
  test.for(quarterCameraAngles)(
    "pointing at the top face gives the same physical result (camera angle $x,$y)",
    (cameraAngle) => {
      const { room, block } = blockRoom();

      expect(
        findPointerPointingAt({
          scrXy: projectFaceCentre(block, { x: 0, y: 0, z: 1 }, cameraAngle),
          room,
          tool: pointerTool,
          toolHandler: new PointerToolHandler(),
          gridResolution: 1,
          cameraAngle,
          roomRenderer: renderRoom(room, cameraAngle),
          previewOnlyJsonItemIds: noPreviewedItems,
        }).world,
      ).toMatchObject({
        itemId: blockJsonItemId,
        position: topFacePosition,
        onItem: { face: { x: 0, y: 0, z: 1 } },
      });
    },
  );

  test.for(visibleSideFaces)(
    "pointing at the visible side faces gives their physical faces (camera angle $cameraAngle.x,$cameraAngle.y)",
    ({ cameraAngle, apparentRight, apparentTowards }) => {
      const { room, block } = blockRoom();
      const roomRenderer = renderRoom(room, cameraAngle);

      for (const face of [apparentRight, apparentTowards]) {
        expect(
          findPointerPointingAt({
            scrXy: projectFaceCentre(block, face, cameraAngle),
            room,
            tool: pointerTool,
            toolHandler: new PointerToolHandler(),
            gridResolution: 1,
            cameraAngle,
            roomRenderer,
            previewOnlyJsonItemIds: noPreviewedItems,
          }).world,
        ).toMatchObject({
          itemId: blockJsonItemId,
          onItem: { face },
        });
      }
    },
  );

  test.for(quarterCameraAngles)(
    "pointing at empty space finds nothing (camera angle $x,$y)",
    (cameraAngle) => {
      const { room } = blockRoom();
      expect(
        findPointerPointingAt({
          scrXy: { x: 1_000, y: 1_000 },
          room,
          tool: pointerTool,
          toolHandler: new PointerToolHandler(),
          gridResolution: 1,
          cameraAngle,
          roomRenderer: renderRoom(room, cameraAngle),
          previewOnlyJsonItemIds: noPreviewedItems,
        }).world,
      ).toBeUndefined();
    },
  );
});

describe("with a preview overriding a committed wall", () => {
  const doorTool: Tool = {
    type: "item",
    items: [
      {
        type: "door",
        config: { direction: "away", toRoom: "+" },
      },
    ],
  };

  /** high above a wall, halfway along it - in its physical box, beyond its art */
  const highAboveWall = (
    wall: EditorUnionOfAllItemInPlayTypes,
    cameraAngle: Xy,
  ) =>
    projectWorldXyzToScreenXy(
      {
        x: wall.state.box.x + wall.state.box.xd / 2,
        y: wall.state.box.y + wall.state.box.yd / 2,
        z: 40 * blockSizePx.z,
      },
      cameraAngle,
    );

  test.for([
    { name: "hidden", cameraAngle: wallHiddenAtCameraAngle },
    { name: "drawn", cameraAngle: wallDrawnAtCameraAngle },
  ])(
    "which of two $name walls is pointed at isn't changed by overriding either",
    ({ cameraAngle }) => {
      const room = rightWallsRoom({ wallA: 4, wallB: 4 });
      const wallA = inPlayItemForJsonItemId(room, "wallA");
      const wallB = inPlayItemForJsonItemId(room, "wallB");
      const pointedAtItemId = (pointedAtRoom: EditorRoomState) =>
        findPointerPointingAt({
          scrXy: highAboveWall(wallA, cameraAngle),
          room: pointedAtRoom,
          tool: doorTool,
          toolHandler: new ItemToolHandler(),
          gridResolution: 1,
          cameraAngle,
          roomRenderer: renderRoom(pointedAtRoom, cameraAngle),
          previewOnlyJsonItemIds: noPreviewedItems,
        }).world?.itemId;
      const itemIdWithoutPreview = pointedAtItemId(room);

      for (const overridden of [wallA, wallB]) {
        expect(
          pointedAtItemId({
            ...room,
            items: omit(room.items, overridden.id) as EditorRoomState["items"],
            itemsOverriddenByPreview: { [overridden.id]: overridden },
          }),
        ).toBe(itemIdWithoutPreview);
      }
    },
  );

  describe("where the preview lengthens the wall", () => {
    /** the wall as previewed is longer than as committed */
    const lengthenedWall = () => {
      const room = rightWallsRoom({ wall: 6 });
      const committed = inPlayItemForJsonItemId(
        rightWallsRoom({ wall: 2 }),
        "wall",
      );
      const previewed = inPlayItemForJsonItemId(room, "wall");
      // over the part only the previewed wall reaches:
      const scrXy = projectWorldXyzToScreenXy(
        {
          x: previewed.state.box.x + previewed.state.box.xd / 2,
          y: previewed.state.box.y + 4.5 * blockSizePx.y,
          z: 40 * blockSizePx.z,
        },
        wallHiddenAtCameraAngle,
      );
      return { room, committed, scrXy };
    };

    test("pointing at the previewed wall's extension finds it, ordinarily", () => {
      const { room, scrXy } = lengthenedWall();

      expect(
        findPointerPointingAt({
          scrXy,
          room,
          tool: doorTool,
          toolHandler: new ItemToolHandler(),
          gridResolution: 1,
          cameraAngle: wallHiddenAtCameraAngle,
          roomRenderer: renderRoom(room, wallHiddenAtCameraAngle),
          previewOnlyJsonItemIds: noPreviewedItems,
        }).world,
      ).toBeDefined();
    });

    test("the previewed version of an overridden wall is not pointed at", () => {
      const { room, committed, scrXy } = lengthenedWall();
      room.itemsOverriddenByPreview[committed.id] = committed;

      expect(
        findPointerPointingAt({
          scrXy,
          room,
          tool: doorTool,
          toolHandler: new ItemToolHandler(),
          gridResolution: 1,
          cameraAngle: wallHiddenAtCameraAngle,
          roomRenderer: renderRoom(room, wallHiddenAtCameraAngle),
          previewOnlyJsonItemIds: noPreviewedItems,
        }).world,
      ).toBeUndefined();
    });
  });
});
