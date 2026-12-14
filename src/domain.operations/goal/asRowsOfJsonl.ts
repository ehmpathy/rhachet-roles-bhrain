import { MalfunctionError } from 'helpful-errors';

/**
 * .what = the rows of a jsonl file's text; a torn line halts and names the file and the line
 * .why = a stop check that reads a ledger must say which file and line it cannot read, so the
 *        fix is one repair, not a hunt
 */
export const asRowsOfJsonl = <TRow>(input: {
  text: string;
  path: string;
}): TRow[] =>
  input.text
    .split('\n')
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => line.trim() !== '')
    .map(({ line, number }) => {
      try {
        // note: a json boundary; the caller names the row shape it expects
        return JSON.parse(line) as TRow;
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        throw new MalfunctionError('a ledger holds a torn line', {
          path: input.path,
          line: number,
          hint: 'repair or remove that line of the ledger',
        });
      }
    });
