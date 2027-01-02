/**
 * a noun's plural, for display text only - eg "switches" for "switch". Nouns
 * ending in "s" are taken as already plural; irregular plurals aren't handled
 */
export const plural = (noun: string): string =>
  noun.endsWith("s") ? noun
  : /(?:x|z|ch|sh)$/.test(noun) ? `${noun}es`
  : /[^aeiou]y$/.test(noun) ? `${noun.slice(0, -1)}ies`
  : `${noun}s`;
