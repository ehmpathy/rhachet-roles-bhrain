/**
 * .what = the hashes a `--covers` flag names: each word after it, up to the next flag, split on
 *         commas
 * .why = `--covers a b c` and `--covers a,b,c` both name three asks; a parser that kept only
 *        the first word dropped the rest and reported naught
 */
export const asHashesOfCoversArgs = (input: {
  args: string[];
  from: number;
}): { hashes: string[]; consumed: number } => {
  const tail = input.args.slice(input.from);
  const flagAt = tail.findIndex((word) => word.startsWith('--'));
  const words = flagAt === -1 ? tail : tail.slice(0, flagAt);
  const hashes = words
    .flatMap((word) => word.split(','))
    .filter((hash) => hash.length > 0);
  return { hashes, consumed: words.length };
};
