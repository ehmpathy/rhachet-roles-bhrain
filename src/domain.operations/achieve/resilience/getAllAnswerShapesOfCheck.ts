/**
 * .what = the one answer each stop check accepts, as a shape to write and the regex that parses it
 * .why = the halt prints the shapes and the answer ops parse them, from this one source, so what a
 *        halt tells the clone to write is what the check reads (rule.forbid.overfit-cures)
 */
export interface AnswerShape {
  shape: string;
  means: string;
  regex: RegExp;
}

/**
 * a reply line `act: <command>`, backed by a tool call of the turn that ran it
 */
export const ANSWER_ACT: AnswerShape = {
  shape: 'act: <command>',
  means:
    'a tool call of this turn ran <command>; the line sits in the paragraph that names the problem',
  regex: /^\s*act:\s*(.+?)\s*$/im,
};

/**
 * a reply line `owed by <holder>: <command>`, the one act the holder owes
 */
export const ANSWER_OWED_BY: AnswerShape = {
  shape: 'owed by <holder>: <command>',
  means:
    'one line per hand-up: names who holds the limit and the one command they owe; a refusal met this turn proves the limit, else add the proof line',
  regex: /\bowed by ([^:\n]+?):\s*(\S[^\n]*)/i,
};

/**
 * a reply token `proof.of.limit.via.charter=<path>`, backed by a read of that path this turn
 */
export const ANSWER_PROOF: AnswerShape = {
  shape: 'proof.of.limit.via.charter=<path>',
  means:
    'a tool call of this turn read <path>, the charter that sets the limit; a note you wrote (a blocker/ file) is no charter',
  regex: /\bproof\.of\.limit\.via\.charter=(\S+)/i,
};

/**
 * .what = the answers a check accepts, for the halt to print
 * .note = `solution: <slug>` is absent: it answers naught until the route owner read ships
 */
export const getAllAnswerShapesOfCheck = (input: {
  check: 'solution' | 'charter';
}): AnswerShape[] =>
  input.check === 'solution' ? [ANSWER_ACT] : [ANSWER_OWED_BY, ANSWER_PROOF];
