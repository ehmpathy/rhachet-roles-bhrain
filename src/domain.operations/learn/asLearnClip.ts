/**
 * .what = a text cut to n chars, with an ellipsis where cut
 * .why = every learner list row clips a long answer the same way
 */
export const asLearnClip = (input: { text: string; n: number }): string =>
  input.text.length > input.n
    ? `${input.text.slice(0, input.n - 1)}…`
    : input.text;
