import type { RefObject } from "preact";
import { useCallback, useEffect, useRef } from "preact/hooks";

/**
 * wheelDeltaY is in every supported browser, but not in the dom typings
 */
type WheelEventWithWheelDelta = WheelEvent & { wheelDeltaY: number };

/**
 * wheelDeltaY for one notch of a mouse wheel
 */
const wheelDeltaPerNotch = 120;

/**
 * calls back once per whole notch scrolled, accumulating smaller movements
 */
const useMouseWheel = (
  elementRef: RefObject<Element | null>,
  callback: (direction: -1 | 1, wheelEvent: WheelEvent) => void,
  disabled: boolean = false,
) => {
  const wheelY = useRef(0);

  const onWheel = useCallback(
    (e: Event) => {
      if (disabled) {
        return;
      }

      const wheelEvent = e as WheelEventWithWheelDelta;

      wheelEvent.preventDefault();
      wheelEvent.stopPropagation();

      wheelY.current += wheelEvent.wheelDeltaY / wheelDeltaPerNotch;

      if (wheelY.current >= 1) {
        callback(1, wheelEvent);
        wheelY.current = 0;
      }
      if (wheelY.current <= -1) {
        // find currently selected item's index:
        callback(-1, wheelEvent);
        wheelY.current = 0;
      }
    },
    [callback, disabled],
  );

  useEffect(() => {
    const element = elementRef.current;
    if (element === null) {
      return;
    }
    // manual adding is needed to explicity give passive: false - React provides no way to do this
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", onWheel);
    };
  }, [elementRef, onWheel]);
};

/** useMousewheel, but for using the wheel to choose from a set of options */
export const useMouseWheelOptions = <T>(
  elementRef: RefObject<Element | null>,
  values: Readonly<T[]>,
  callback: (value: T, idx: number) => void,
  disabled: boolean = false,
) => {
  const valueRef = useRef<number>(0);

  return useMouseWheel(
    elementRef,
    (delta) => {
      if (values.length === 0) {
        return;
      }
      const newIndex =
        (valueRef.current + delta + 256 * values.length) % values.length;
      valueRef.current = newIndex;
      callback(values[newIndex], newIndex);
    },
    disabled,
  );
};
