import { timeFromNow } from "./timeFromNow";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/**
 * human-readable relative time, eg "5 minutes ago", "yesterday", "last week"
 */
export const timeAgo = (
  /** past (or future) time as an epoch ms number, ISO string, or Date */
  timestamp: Date | number | string,
): string => {
  const { amount, unit } = timeFromNow(timestamp);
  return rtf.format(amount, unit);
};
