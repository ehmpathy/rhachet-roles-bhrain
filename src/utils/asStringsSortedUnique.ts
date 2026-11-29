/**
 * .what = the strings of every list given, each once, in sort order
 * .why = a set of paths or slugs read from many sources, shown or keyed in one stable order
 */
export const asStringsSortedUnique = (input: { lists: string[][] }): string[] =>
  [...new Set(input.lists.flat())].sort();
