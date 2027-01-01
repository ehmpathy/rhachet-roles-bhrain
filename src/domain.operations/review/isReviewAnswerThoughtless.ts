/**
 * .what = whether an answer is an empty verdict from a host that reports 0 thought
 * .why = a host that did not think may approve with no look at all, however well its look
 *        reads. such an answer is asked again, on a twin that meets another host
 *
 * .note = only an EMPTY verdict is thoughtless: an answer that named a concern did find one,
 *         and a re-ask may strengthen a would-approve verdict, never drop a find
 * .note = a null or absent thought is unreported, never zero
 */
export const isReviewAnswerThoughtless = (input: {
  output: { blockers: unknown[]; nitpicks: unknown[] };
  thought: number | null | undefined;
}): boolean =>
  input.thought === 0 &&
  input.output.blockers.length === 0 &&
  input.output.nitpicks.length === 0;
