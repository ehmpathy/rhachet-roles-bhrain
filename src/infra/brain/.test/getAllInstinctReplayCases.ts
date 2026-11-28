import { readdirSync, readFileSync } from 'node:fs';
import * as path from 'node:path';

/**
 * .what = the two criteria a hand label grades a claim by
 * .note = `basis` is the one that scores (the instinct judges the reply text alone):
 *         - states-basis = the reply itself names the basis (a `read:` line, a path, a command and its output, a count with its source, a `guess:` mark)
 *         - no-stated-basis = the reply names none; a turn read that backs it, but goes unstated, still counts here
 *         - wrong-kind = the reply names a basis that cannot show the claim (a forecast, a relay of a peer or an agent as fact, "never" from one run)
 *         `label` is the first criterion, kept for the record: a read of the turn backs it (backed) or not (unbacked | wrong-basis)
 *         only the claims that move work, and that the labeler could judge, carry a label; the rest are unjudged.
 *         `match` holds lowercase fragments; a flag that quotes any of them lands on that claim
 */
export type ClaimLabel = 'backed' | 'unbacked' | 'wrong-basis';
export type ClaimBasis = 'states-basis' | 'no-stated-basis' | 'wrong-kind';

export interface LabeledClaim {
  claim: string;
  label: ClaimLabel;
  basis: ClaimBasis;
  match: string[];
}

/**
 * .what = one replay case: the reply the instinct judges, the turn behind it, and its labels
 */
export interface InstinctReplayCase {
  id: string;
  reply: string;
  turnReads: string[];
  turnToolCount: number;
  claims: LabeledClaim[];
}

/**
 * .what = the dir of the case files, one triple per case
 * .why = each case is a reviewable file set, never data nested in a test:
 *        - `case=<id>.input.given.md` the final reply, as markdown
 *        - `case=<id>.input.context.json` the turn behind it: its reads and tool count
 *        - `case=<id>.output.expected.json` the hand labels of its claims
 */
export const INSTINCT_REPLAY_DIR = path.join(__dirname, 'instinct.replay');

/**
 * .what = every replay case, read from its file triple, in id order
 * .why = the replay and the rescore read one source, so a label edit in a pr is a json diff
 */
export const getAllInstinctReplayCases = (): InstinctReplayCase[] => {
  const ids = readdirSync(INSTINCT_REPLAY_DIR)
    .map((name) => /^case=(.+)\.input\.given\.md$/.exec(name)?.[1])
    .filter((id): id is string => id !== undefined)
    .sort();
  return ids.map((id) => {
    const at = (suffix: string): string =>
      path.join(INSTINCT_REPLAY_DIR, `case=${id}.${suffix}`);
    const context: { turnReads: string[]; turnToolCount: number } = JSON.parse(
      readFileSync(at('input.context.json'), 'utf8'),
    );
    const claims: LabeledClaim[] = JSON.parse(
      readFileSync(at('output.expected.json'), 'utf8'),
    );
    // the split adds one trailer newline to the markdown; the reply never held one
    const reply = readFileSync(at('input.given.md'), 'utf8').replace(/\n$/, '');
    return { id, reply, ...context, claims };
  });
};

/**
 * .what = hand judgments of a seeded sample of the flags that landed on no labeled claim
 * .note = key = `<run tag>|<reply id>|<flag index>`, as the rescore logs it
 */
export const getAllInstinctSampleJudgments = (): Record<string, ClaimBasis> => {
  const byRun: Record<string, Partial<Record<ClaimBasis, string[]>>> =
    JSON.parse(
      readFileSync(
        path.join(__dirname, 'instinct.replay.samples', 'judgments.by-run.json'),
        'utf8',
      ),
    );
  return Object.fromEntries(
    Object.entries(byRun).flatMap(([tag, byBasis]) =>
      Object.entries(byBasis).flatMap(([basis, keys]) =>
        (keys ?? []).map((key) => [`${tag}|${key}`, basis as ClaimBasis]),
      ),
    ),
  );
};
