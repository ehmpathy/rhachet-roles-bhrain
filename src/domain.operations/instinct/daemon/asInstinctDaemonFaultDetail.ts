/**
 * .what = the one-line detail a `fault` event carries for a caught error
 * .why = a fault the daemon isolates is still named in `daemon.log`; a thrown non-error reads as
 *        its own text, never as `[object Object]`
 *
 * .note = a language defect (a TypeError, a ReferenceError, a RangeError, a SyntaxError) is a bug
 *         in this code, never a brain or login fault; it leads with `defect <class>:` so the log
 *         parts a bug to fix from a fault to wait out
 */
export const asInstinctDaemonFaultDetail = (input: {
  error: unknown;
}): string => {
  if (!(input.error instanceof Error)) return String(input.error);
  const isDefect =
    input.error instanceof TypeError ||
    input.error instanceof ReferenceError ||
    input.error instanceof RangeError ||
    input.error instanceof SyntaxError;
  if (isDefect) return `defect ${input.error.name}: ${input.error.message}`;
  return input.error.message;
};
