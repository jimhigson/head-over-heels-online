import { use } from "preact/compat";
import { useEffect, useState } from "preact/hooks";

/**
 * The value of a **stable** promise. Suspends until there is a first value, then
 * keeps giving it while a newer promise is pending. Throws if the promise rejects.
 *
 * Don't make a new promise on every render
 */
export const useSettledPromise = <T>(
  /**
   * must be the same promise until what it loads changes, or the component
   * never stops suspending
   */
  promise: Promise<T>,
): T => {
  const [settled, setSettled] = useState<PromiseSettledResult<T> | undefined>(
    undefined,
  );

  useEffect(() => {
    let isCurrentPromise = true;
    Promise.allSettled([promise]).then(([settledResult]) => {
      if (isCurrentPromise) {
        setSettled(settledResult);
      }
    });
    return () => {
      isCurrentPromise = false;
    };
  }, [promise]);

  if (settled === undefined) {
    // never had a value - suspend until there is one:
    return use(promise);
  }
  if (settled.status === "rejected") {
    throw settled.reason;
  }
  return settled.value;
};
