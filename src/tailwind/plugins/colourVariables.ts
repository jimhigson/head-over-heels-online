import plugin from "tailwindcss/plugin";

import { transformObject } from "../../utils/transformObject";
import { coloursP3 } from "../tailwindColours";

/**
 * Injects CSS variables for colours, as P3 values
 */
export const colourVariables = plugin(({ addBase }) => {
  addBase({
    ":root": transformObject(coloursP3, ([name, p3]) => [
      `--colour-${name}`,
      p3,
    ]),
  });
});
