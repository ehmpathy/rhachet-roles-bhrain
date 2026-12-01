/**
 * .what = whether a file is a session transcript (`.jsonl`) whose id starts with the prefix, if
 *         one is given
 */
export const isSessionFileOfPrefix = (input: {
  name: string;
  session: string | null;
}): boolean =>
  input.name.endsWith('.jsonl') &&
  (input.session === null || input.name.startsWith(input.session));
