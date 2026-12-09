/**
 * the game url in the browser's normal form, resolved against the editor's page
 */
export const resolveGameUrl = (gameUrl: string): string =>
  new URL(gameUrl, window.location.href).href;
