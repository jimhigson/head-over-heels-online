const hostAndPortWithoutProtocol = /^[\w.-]+:\d+(?:[/?#]|$)/;

/**
 * the game url typed into the playtest dialog, or undefined if it isn't one.
 * Relative urls are kept as typed, and a bare `host:port` is read as http.
 */
export const playtestGameUrlFromInput = (
  /**
   * the text typed, which need not be trimmed
   */
  input: string,
): string | undefined => {
  const trimmedInput = input.trim();
  const gameUrl =
    hostAndPortWithoutProtocol.test(trimmedInput) ?
      `http://${trimmedInput}`
    : trimmedInput;
  if (!URL.canParse(gameUrl, window.location.href)) {
    return undefined;
  }
  const { protocol } = new URL(gameUrl, window.location.href);
  return protocol === "http:" || protocol === "https:" ? gameUrl : undefined;
};
