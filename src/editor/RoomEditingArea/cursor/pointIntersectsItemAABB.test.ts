import { describe, expect, test } from "vitest";

import { blockSizePx } from "../../../game/physics/mechanicsConstants";
import { projectWorldXyzToScreenXy } from "../../../game/render/projections";
import type { EditorThunk } from "../../../store/store";
import { noopFunction } from "../../../utils/empty";
import { quarterCameraAngles } from "../../../utils/vectors/cameraAngleVectors";
import { addXy, addXyz, type Xy } from "../../../utils/vectors/vectors";
import type { EditorUnionOfAllItemInPlayTypes } from "../../editorTypes";
import { PointerToolHandler } from "../interactivity/toolHandlers/PointerToolHandler";
import { ToolHandler } from "../interactivity/toolHandlers/ToolHandler";
import {
  apparentSilhouette,
  blockRoom,
  projectFaceCentre,
  visibleSideFaces,
} from "./__test__/blockRoom";
import { setupRenderRoom } from "./__test__/setupRenderRoom";
import {
  wallDrawnAtCameraAngle,
  wallHiddenAtCameraAngle,
  wallRoom,
} from "./__test__/wallRoom";
import { pointIntersectsItemAABB } from "./pointIntersectsItemAABB";

const renderRoom = await setupRenderRoom();

const cameraAngleBase = { x: 1, y: 0 };

/**
 * stands for no real tool: does nothing with the pointer, and points at no
 * item outside where it is drawn
 */
class MockToolHandler extends ToolHandler {
  override handleMouseMove(): EditorThunk {
    return noopFunction;
  }
  override handleMouseUp(): EditorThunk {
    return noopFunction;
  }
  override handleMouseDown(): EditorThunk {
    return noopFunction;
  }
  override handleMouseLeave(): EditorThunk {
    return noopFunction;
  }
  override claimsDrag(): boolean {
    return false;
  }
}

/**
 * points at every item outside where it is drawn
 */
class MockToolHandlerForAllItemsOutsideRendered extends MockToolHandler {
  override allowsPointingToItemOutsideRendered(): boolean {
    return true;
  }
}

/**
 * points at walls outside where they are drawn, but no other items
 */
class MockToolHandlerForWallsOutsideRendered extends MockToolHandler {
  override allowsPointingToItemOutsideRendered(
    item: EditorUnionOfAllItemInPlayTypes,
  ): boolean {
    return item.type === "wall";
  }
}

/**
 * points at blocks outside where they are drawn, but no other items
 */
class MockToolHandlerForBlocksOutsideRendered extends MockToolHandler {
  override allowsPointingToItemOutsideRendered(
    item: EditorUnionOfAllItemInPlayTypes,
  ): boolean {
    return item.type === "block";
  }
}

describe("at the base camera angle", () => {
  const { room, block } = blockRoom();
  const { renderBoxes } = renderRoom(room, cameraAngleBase);

  test("intersects at the centre of the top face", () => {
    expect(
      pointIntersectsItemAABB(
        projectFaceCentre(block, { x: 0, y: 0, z: 1 }, cameraAngleBase),
        new PointerToolHandler(),
        block,
        cameraAngleBase,
        renderBoxes,
      ),
    ).toBe("intersects-rendered");
  });

  test("intersects at the centre of the towards face", () => {
    expect(
      pointIntersectsItemAABB(
        projectFaceCentre(block, { x: 0, y: -1, z: 0 }, cameraAngleBase),
        new PointerToolHandler(),
        block,
        cameraAngleBase,
        renderBoxes,
      ),
    ).toBe("intersects-rendered");
  });

  test("intersects at the centre of the right face", () => {
    expect(
      pointIntersectsItemAABB(
        projectFaceCentre(block, { x: -1, y: 0, z: 0 }, cameraAngleBase),
        new PointerToolHandler(),
        block,
        cameraAngleBase,
        renderBoxes,
      ),
    ).toBe("intersects-rendered");
  });

  test("does not intersect left of the silhouette", () => {
    const { topLeft } = apparentSilhouette(block, cameraAngleBase);
    expect(
      pointIntersectsItemAABB(
        addXy(topLeft, { x: -8, y: 0 }),
        new PointerToolHandler(),
        block,
        cameraAngleBase,
        renderBoxes,
      ),
    ).toBe("non-intersecting");
  });

  test("does not intersect below the silhouette", () => {
    const { bottomCentre } = apparentSilhouette(block, cameraAngleBase);
    expect(
      pointIntersectsItemAABB(
        addXy(bottomCentre, { x: 0, y: 8 }),
        new PointerToolHandler(),
        block,
        cameraAngleBase,
        renderBoxes,
      ),
    ).toBe("non-intersecting");
  });

  test("a block drawn true to its physical box has no outside to point at, even for a tool pointing at every item outside where it is drawn", () => {
    const { bottomCentre } = apparentSilhouette(block, cameraAngleBase);
    expect(
      pointIntersectsItemAABB(
        addXy(bottomCentre, { x: 0, y: 8 }),
        new MockToolHandlerForAllItemsOutsideRendered(),
        block,
        cameraAngleBase,
        renderBoxes,
      ),
    ).toBe("non-intersecting");
  });
});

describe("at every camera angle", () => {
  test.for(visibleSideFaces)(
    "intersects at the visible physical face centres (camera angle $cameraAngle.x,$cameraAngle.y)",
    ({ cameraAngle, apparentRight, apparentTowards }) => {
      const { room, block } = blockRoom();
      const { renderBoxes } = renderRoom(room, cameraAngle);

      for (const face of [
        { x: 0, y: 0, z: 1 },
        apparentRight,
        apparentTowards,
      ]) {
        expect(
          pointIntersectsItemAABB(
            projectFaceCentre(block, face, cameraAngle),
            new PointerToolHandler(),
            block,
            cameraAngle,
            renderBoxes,
          ),
        ).toBe("intersects-rendered");
      }
    },
  );

  test.for(quarterCameraAngles)(
    "does not intersect just outside the silhouette (camera angle $x,$y)",
    (cameraAngle) => {
      const { room, block } = blockRoom();
      const { renderBoxes } = renderRoom(room, cameraAngle);
      const { topLeft, topRight, bottomCentre, topCorner } = apparentSilhouette(
        block,
        cameraAngle,
      );

      for (const outside of [
        addXy(topLeft, { x: -8, y: 0 }),
        addXy(topRight, { x: 8, y: 0 }),
        addXy(bottomCentre, { x: 0, y: 8 }),
        addXy(topCorner.scr, { x: 0, y: -8 }),
      ]) {
        expect(
          pointIntersectsItemAABB(
            outside,
            new PointerToolHandler(),
            block,
            cameraAngle,
            renderBoxes,
          ),
        ).toBe("non-intersecting");
      }
    },
  );
});

describe("given only one face to consider", () => {
  test.for(visibleSideFaces)(
    "intersects on that face, and not on the others (camera angle $cameraAngle.x,$cameraAngle.y)",
    ({ cameraAngle, apparentRight, apparentTowards }) => {
      const { room, block } = blockRoom();
      const { renderBoxes } = renderRoom(room, cameraAngle);
      const faces = [{ x: 0, y: 0, z: 1 }, apparentRight, apparentTowards];

      for (const pointedAtFace of faces) {
        for (const face of faces) {
          expect(
            pointIntersectsItemAABB(
              projectFaceCentre(block, pointedAtFace, cameraAngle),
              new PointerToolHandler(),
              block,
              cameraAngle,
              renderBoxes,
              face,
            ),
          ).toBe(
            face === pointedAtFace ? "intersects-rendered" : "non-intersecting",
          );
        }
      }
    },
  );
});

describe("walls, which are physically unbounded upwards", () => {
  /** high above the wall's base - inside its physical aabb, far outside its art */
  const wellAboveTheWall = (
    wall: EditorUnionOfAllItemInPlayTypes,
    cameraAngle: Xy,
  ) =>
    projectWorldXyzToScreenXy(
      addXyz(wall.state.box, { x: 0, y: 0, z: 40 * blockSizePx.z }),
      cameraAngle,
    );

  test("a hidden wall is not pointed at, since it draws nothing", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        wellAboveTheWall(wall, wallHiddenAtCameraAngle),
        new PointerToolHandler(),
        wall,
        wallHiddenAtCameraAngle,
        renderRoom(room, wallHiddenAtCameraAngle).renderBoxes,
      ),
    ).toBe("non-intersecting");
  });

  test("a drawn wall is not pointed at above the height it draws to", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        wellAboveTheWall(wall, wallDrawnAtCameraAngle),
        new PointerToolHandler(),
        wall,
        wallDrawnAtCameraAngle,
        renderRoom(room, wallDrawnAtCameraAngle).renderBoxes,
      ),
    ).toBe("non-intersecting");
  });

  test("a drawn wall is pointed at above the height it draws to, by a tool pointing at walls outside where they are drawn", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        wellAboveTheWall(wall, wallDrawnAtCameraAngle),
        new MockToolHandlerForWallsOutsideRendered(),
        wall,
        wallDrawnAtCameraAngle,
        renderRoom(room, wallDrawnAtCameraAngle).renderBoxes,
      ),
    ).toBe("intersects-unrendered");
  });

  test("a drawn wall is not pointed at above the height it draws to, by a tool pointing at only other items outside where they are drawn", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        wellAboveTheWall(wall, wallDrawnAtCameraAngle),
        new MockToolHandlerForBlocksOutsideRendered(),
        wall,
        wallDrawnAtCameraAngle,
        renderRoom(room, wallDrawnAtCameraAngle).renderBoxes,
      ),
    ).toBe("non-intersecting");
  });

  test("a hidden wall, which draws nothing, is pointed at by a tool pointing at walls outside where they are drawn", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        wellAboveTheWall(wall, wallHiddenAtCameraAngle),
        new MockToolHandlerForWallsOutsideRendered(),
        wall,
        wallHiddenAtCameraAngle,
        renderRoom(room, wallHiddenAtCameraAngle).renderBoxes,
      ),
    ).toBe("intersects-unrendered");
  });

  test("a drawn wall is pointed at where it is drawn by a tool pointing at no items outside where they are drawn", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        projectWorldXyzToScreenXy(
          addXyz(wall.state.box, {
            x: wall.state.box.xd / 2,
            y: wall.state.box.yd / 2,
            z: blockSizePx.z / 2,
          }),
          wallDrawnAtCameraAngle,
        ),
        new MockToolHandler(),
        wall,
        wallDrawnAtCameraAngle,
        renderRoom(room, wallDrawnAtCameraAngle).renderBoxes,
      ),
    ).toBe("intersects-rendered");
  });

  test("where a wall is drawn, it is pointed at as drawn even by a tool pointing at walls outside where they are drawn", () => {
    const { room, wall } = wallRoom();

    expect(
      pointIntersectsItemAABB(
        projectWorldXyzToScreenXy(
          addXyz(wall.state.box, {
            x: wall.state.box.xd / 2,
            y: wall.state.box.yd / 2,
            z: blockSizePx.z / 2,
          }),
          wallDrawnAtCameraAngle,
        ),
        new MockToolHandlerForWallsOutsideRendered(),
        wall,
        wallDrawnAtCameraAngle,
        renderRoom(room, wallDrawnAtCameraAngle).renderBoxes,
      ),
    ).toBe("intersects-rendered");
  });
});
