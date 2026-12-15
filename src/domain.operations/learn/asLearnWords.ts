/**
 * .what = the lowercase words of 3+ letters or digits in a text, in order, repeats kept
 * .why = every learner floor (thin, repeat, sideways) counts words the same way, so one
 *        regex keeps the walk and the reflect tests from drift
 */
export const asLearnWords = (input: { text: string }): string[] =>
  input.text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
