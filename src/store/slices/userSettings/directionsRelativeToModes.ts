export const directionsRelativeToModes = ["mixed", "world", "screen"] as const;
export type DirectionsRelativeToMode =
  (typeof directionsRelativeToModes)[number];
