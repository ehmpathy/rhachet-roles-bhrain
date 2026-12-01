// biome-ignore lint/suspicious/noControlCharactersInRegex: the escape byte is the match
const ANSI_COLOR = /\u001b\[[0-9;]*m/g;

/**
 * .what = mask the debug tail rhachet's dispatcher prints under a refusal: the `{ "input": … }`
 *         json blob and the `[args] …` line, each replaced by one named token
 * .why = the tail is rhachet's bytes, never this repo's, so a snapshot that pins them raw freezes
 *        a dump no change here can clean; a mask keeps every other byte of the stream snapped, and
 *        keeps the tail's presence proven, never carved out
 * .note = rhachet paints the refusal red, so color is stripped first; a match never depends on
 *         whether the caller stripped it
 */
export const asDispatcherMetadataMasked = (input: { text: string }): string =>
  input.text
    .replace(ANSI_COLOR, '')
    // the blob opens at a lone `{` line, names `"input":` next, and closes at a lone `}` line
    .replace(
      /^\{[ \t\r]*\n[ \t]*"input": \{[\s\S]*?\n[ \t]*\}[ \t\r]*\n\}[ \t\r]*$/gm,
      '$DISPATCH_INPUT',
    )
    .replace(/^\[args\] .*$/gm, '$DISPATCH_ARGS');
