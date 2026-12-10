/**
 * the values a monster's `which` could take in campaigns and saves from v27
 * (released August 2026) and earlier, before each kind of monster was its own
 * item type. Fixed: old data can only hold these
 */
export const legacyMonsterKinds = [
  "bubbleRobot",
  "computerBot",
  "cyberman",
  "dalek",
  "elephant",
  "elephantHead",
  "emperor",
  "emperorsGuardian",
  "helicopterBug",
  "homingBot",
  "monkey",
  "skiHead",
  "turtle",
] as const;

export type LegacyMonsterKind = (typeof legacyMonsterKinds)[number];

export const isLegacyMonsterKind = (
  itemType: string,
): itemType is LegacyMonsterKind =>
  (legacyMonsterKinds as readonly string[]).includes(itemType);
