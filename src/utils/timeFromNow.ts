const divisions = [
  [60, "second"],
  [60, "minute"],
  [24, "hour"],
  [7, "day"],
  [4.345_24, "week"],
  [12, "month"],
] as const satisfies ReadonlyArray<
  readonly [number, Intl.RelativeTimeFormatUnit]
>;

export type TimeFromNow = {
  /**
   * a whole number, negative if in the past
   */
  amount: number;
  unit: "year" | (typeof divisions)[number][1];
};

/**
 * how far from now a time is, in the largest unit that it is at least one of
 */
export const timeFromNow = (
  /** past (or future) time as an epoch ms number, ISO string, or Date */
  timestamp: Date | number | string,
): TimeFromNow => {
  let delta = (new Date(timestamp).getTime() - Date.now()) / 1_000;
  for (const [amount, unit] of divisions) {
    if (Math.abs(delta) < amount) {
      return { amount: Math.round(delta), unit };
    }
    delta /= amount;
  }
  return { amount: Math.round(delta), unit: "year" };
};
