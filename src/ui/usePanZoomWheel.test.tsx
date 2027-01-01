// @vitest-environment happy-dom
import { render } from "preact";
import { useRef } from "preact/hooks";
import { act } from "preact/test-utils";
import { expect, test, vi } from "vitest";

import type { Xy } from "../utils/vectors/vectors";
import { usePanZoomWheel } from "./usePanZoomWheel";

test.for([
  {
    name: "pixels",
    deltaMode: 0,
    delta: { x: 30, y: 100 },
    pan: { x: -30, y: -100 },
  },
  {
    name: "pages",
    deltaMode: 2,
    delta: { x: 0.5, y: 1 },
    pan: { x: -400, y: -600 },
  },
])(
  "a wheel turned by $name pans an 800×600 element by that many css px",
  ({ deltaMode, delta, pan }) => {
    const onPan = vi.fn<(delta: Xy) => void>();
    const onZoom = vi.fn();
    const onZoomEnd = vi.fn();
    const PanZoomArea = () => {
      const elementRef = useRef<HTMLDivElement>(null);
      usePanZoomWheel(elementRef, { onPan, onZoom, onZoomEnd });
      return <div ref={elementRef} />;
    };
    const container = document.createElement("div");
    act(() => render(<PanZoomArea />, container));
    const element = container.firstElementChild!;
    vi.spyOn(element, "clientWidth", "get").mockReturnValue(800);
    vi.spyOn(element, "clientHeight", "get").mockReturnValue(600);

    element.dispatchEvent(
      new WheelEvent("wheel", { deltaMode, deltaX: delta.x, deltaY: delta.y }),
    );

    expect(onPan).toHaveBeenCalledExactlyOnceWith(pan);
  },
);
