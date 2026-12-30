/** a dispute at this percent or over is sure; one under it is listed for a human to check */
export const CONFIDENCE_OF_SURE = 90;

/**
 * .what = the confidence a fulcrum's head declares, as a number of 0..100
 * .why = the dispute's check and the halt list both read it, and with one form neither guesses at a `70`
 * .note = null where it is absent or no percent (`70`, `high`, `120%`), so the caller names it
 */
export const asFulcrumConfidence = (input: {
  raw: string | null | undefined;
}): number | null => {
  const matched = input.raw?.match(/^(\d{1,3}(?:\.\d+)?)%$/);
  const percent = matched ? Number(matched[1]) : null;
  return percent !== null && percent <= 100 ? percent : null;
};
