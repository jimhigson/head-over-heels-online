/**
 * the listed value other than the one given
 */
export const otherListedValue = <Value>(
  listedValues: readonly Value[],
  value: NoInfer<Value>,
): Value => {
  const maybeOtherValue = listedValues.find(
    (listedValue) => JSON.stringify(listedValue) !== JSON.stringify(value),
  );
  if (import.meta.env.DEV && maybeOtherValue === undefined) {
    throw new Error(`no listed value other than ${JSON.stringify(value)}`);
  }
  return maybeOtherValue!;
};
