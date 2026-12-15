import * as fs from 'node:fs';

/**
 * .what = the read errors a stdin with no payload raises: empty and set to not wait, or at its end
 */
const CODES_OF_STDIN_EMPTY = ['EAGAIN', 'EOF'];

/**
 * .what = whether a read error means stdin carried no payload
 */
const isStdinEmptyError = (input: { error: unknown }): boolean =>
  input.error instanceof Error &&
  'code' in input.error &&
  CODES_OF_STDIN_EMPTY.includes(String(input.error.code));

/**
 * .what = whether a payload is a hook payload for one event
 * .why = a payload that names an event counts only for that event, so one hook never acts on
 *        another's payload; a payload that names no event counts only if it carries a session.
 *        aught else on stdin (a pipe by hand, stray json) moves no state
 */
const isPayloadOfEvent = (input: {
  payload: Record<string, unknown>;
  event: string;
}): boolean => {
  if (input.payload.hook_event_name !== undefined)
    return input.payload.hook_event_name === input.event;
  return input.payload.session_id !== undefined;
};

/**
 * .what = the json object a hook piped on stdin for one event, or null when none came
 * .why = only a hook moves a learner skill's state; a call by hand carries no payload. reflect
 *        and walk read stdin the same way, so one reader keeps the two from drift
 */
export const getOneLearnerHookPayload = (input: {
  event: string;
}): Record<string, unknown> | null => {
  // a terminal on stdin is a call by hand
  if (process.stdin.isTTY) return null;
  const raw = (() => {
    try {
      return fs.readFileSync(0, 'utf8').trim();
    } catch (error) {
      if (!isStdinEmptyError({ error })) throw error;
      return ''; // an empty or closed stdin is no payload
    }
  })();
  if (!raw) return null;

  // only a json object counts as a payload
  const parsed: unknown = (() => {
    try {
      return JSON.parse(raw);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return null; // text that is not json is no hook payload
    }
  })();
  if (!parsed || typeof parsed !== 'object') return null;
  // .note = boundary: a hook payload is foreign json; the object check above is all it owes,
  //         and each caller reads its fields as unknown
  const payload = parsed as Record<string, unknown>;
  return isPayloadOfEvent({ payload, event: input.event }) ? payload : null;
};
