import { ConstraintError } from 'helpful-errors';

/**
 * .what = an onStop payload from stdin text, parsed, or a constraint that names the malformed pipe
 * .why = a pipe that is not json is the caller's to fix; a raw SyntaxError names no fix. the
 *        clis that read a payload share this one parse, so the refusal reads the same in each
 */
export const asOnStopPayload = (input: {
  raw: string;
  skill: string;
}): {
  transcript_path?: unknown;
  stop_hook_active?: unknown;
  session_id?: unknown;
} => {
  try {
    const parsed: unknown = JSON.parse(input.raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new ConstraintError(`${input.skill}: the stdin payload is not json`, {
      hint: 'pipe an onStop payload, e.g. {"transcript_path":"<path>"}',
    });
  }
};
