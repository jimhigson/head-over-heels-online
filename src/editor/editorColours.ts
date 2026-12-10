import type { BlockstackPaletteColourName } from "../sprites/palette/spritesheetPalette";

/**
 * what each colour means in the editor, as a BlockStack palette colour - the
 * one place the editor's room annotations and its json editor take them from
 */
export const editorColours = {
  selected: "pastelBlue",
  hovered: "highlightBeige",
  eyeDropperHovered: "midRed",
  controller: "white",
  targeted: "highlightBeige",
  targetable: "metallicBlue",
  untargetable: "shadow",
  monsterWakes: "lightBeige",
  annotationText: "white",
  annotationTextError: "midRed",
  clickableAnnotationHovered: "pastelBlue",
} as const satisfies Record<string, BlockstackPaletteColourName>;

export type EditorColour = keyof typeof editorColours;
