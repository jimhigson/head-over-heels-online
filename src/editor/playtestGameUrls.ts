import { resolveGameUrl } from "./resolveGameUrl";

export const prodGameUrl = "https://blockstack.ing";
export const devGameUrl = "https://blockstack.dev";
/** the game built alongside this editor */
export const localGameUrl = import.meta.env.VITE_GAME_URL;

/** the games a playtest can be opened in, without duplicates */
export const playtestGameUrls: ReadonlyArray<string> = new Set(
  [localGameUrl, prodGameUrl, devGameUrl].map(resolveGameUrl),
)
  .values()
  .toArray();
