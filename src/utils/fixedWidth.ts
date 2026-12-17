/**
 * the full-width forms the font has of its narrow characters
 */
const fullWidthForms = {
  " ": " ",
  "!": "！",
  '"': "＂",
  $: "＄",
  "'": "＇",
  ",": "，",
  "-": "－",
  ".": "．",
  "/": "／",
  ":": "：",
  ";": "；",
  "?": "？",
  "\\": "＼",
} as const;

const isNarrowChar = (char: string): char is keyof typeof fullWidthForms =>
  char in fullWidthForms;

/**
 * text with every narrow character the font has a full-width form of in that
 * form, so it keeps to the 8px grid of the letters
 */
export const fixedWidth = (text: string): string =>
  Array.from(text, (char) =>
    isNarrowChar(char) ? fullWidthForms[char] : char,
  ).join("");
