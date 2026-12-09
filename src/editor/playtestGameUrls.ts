export const prodGameUrl = "https://blockstack.ing";
export const devGameUrl = "https://blockstack.dev";
/** the game built alongside this editor */
export const localGameUrl = import.meta.env.VITE_GAME_URL;

/** the games a playtest can be opened in */
export const playtestGameUrls: ReadonlyArray<string> = [
  ...(localGameUrl !== devGameUrl && localGameUrl !== prodGameUrl ?
    [localGameUrl]
  : []),
  prodGameUrl,
  devGameUrl,
];
