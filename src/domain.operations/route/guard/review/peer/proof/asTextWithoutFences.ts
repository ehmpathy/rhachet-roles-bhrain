/**
 * .what = the text with each closed code fence cut out, its marks and all between them
 * .why = a `[REPAIR]` quotes the file as it is now, and what it quotes can read as a title or as
 *        an answer. a quote is neither, so whatever reads the doc reads it without its quotes
 *
 * .note = a fence never shut is left as it is, or it would hide every answer below it
 */
export const asTextWithoutFences = (input: { text: string }): string =>
  input.text.replace(
    /^[ \t]*(`{3,}|~{3,})[^\n`]*\n(?:.*\n)*?[ \t]*\1[`~]*[ \t]*(?:\n|$)/gm,
    '',
  );
