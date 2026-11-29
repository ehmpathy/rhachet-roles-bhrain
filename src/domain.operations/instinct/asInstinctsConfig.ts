import { ConstraintError } from 'helpful-errors';

import type { InstinctRequires } from './asInstinctSkipReason';
import type { InstinctFilter } from './asInstinctTextFromTranscript';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const yaml = require('js-yaml');

/**
 * .what = how hard one instinct nudges the seat
 * .why = `hard` holds the stop until the seat answers; `soft` speaks on the next turn via a
 *        clone say, with no wait. hard is the default, since a nudge the seat can read past is
 *        one it will read past
 */
export type InstinctNudge = 'soft' | 'hard';

/**
 * .what = one instinct a role declares: what it reminds the seat to do, and what it reads
 * .why = the atom of `instinct.of`, as a rubric is the atom of `review.by`; one entry, one ask
 */
export interface InstinctOfRole {
  slug: string;
  purpose: string;
  filter: InstinctFilter;
  rules: string[];
  refs: string[];

  /**
   * .what = repo-root globs whose files the judge reads only where the turn cites them
   * .why = a record the seat cites is the basis a flag would doubt; refs ride every ask, so a
   *        cited basis rides apart, loaded on its cite alone (fulcrum F004)
   */
  cites: string[];
  nudge: InstinctNudge;

  /**
   * .what = what the turn must hold before the brain is asked, or null for any turn
   * .why = a question instinct judges questions; a turn with none is skipped at no cost
   */
  requires: InstinctRequires;

  /**
   * .what = the measured fraction of right flags on the entry's replay, or null when unmeasured
   * .why = a hard nudge is a block, so it holds only once its replay clears 9 in 10
   */
  replayRate: number | null;
}

/**
 * .what = narrows an unknown value to a string-keyed record
 * .why = a real type guard at the yaml boundary, never a cast (rule.forbid.as-cast)
 */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * .what = a list of strings from a yaml value, or null where it is not one
 */
const asStringList = (value: unknown): string[] | null =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')
    ? value
    : null;

/**
 * .what = one instincts.yml entry, shape-checked
 * .why = an entry with no slug, no rules, or a value outside a closed set cannot run; it is
 *        caught at parse, with the entry and the fix named
 */
const asInstinct = (input: {
  entry: unknown;
  index: number;
}): InstinctOfRole => {
  const at = `instincts.yml entry ${input.index}`;
  if (!isRecord(input.entry))
    throw new ConstraintError(`${at} is not a map`, {
      hint: 'each entry holds slug, purpose, filter, rules, refs, nudge',
    });
  const entry = input.entry;

  // slug and purpose name the act
  if (typeof entry.slug !== 'string' || entry.slug === '')
    throw new ConstraintError(`${at} lacks a slug`, {
      hint: 'add slug: <kebab-case act>',
    });
  const slug = entry.slug;

  // a slug is a file name in the daemon's state (a cursor, an outbox entry), so it holds no path
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    throw new ConstraintError(
      `instinct "${slug}" has a slug that is not kebab-case`,
      {
        hint: 'use lowercase words joined by hyphens, e.g. question-assumptions',
      },
    );
  if (typeof entry.purpose !== 'string' || entry.purpose === '')
    throw new ConstraintError(`instinct "${slug}" lacks a purpose`, {
      hint: 'add purpose: the one question the instinct asks',
    });

  // the rules carry the question; the refs are optional examples
  const rules = asStringList(entry.rules);
  if (!rules || rules.length === 0)
    throw new ConstraintError(`instinct "${slug}" lacks a rules list`, {
      hint: 'add rules: [<glob>, ...]',
    });
  const refs = entry.refs === undefined ? [] : asStringList(entry.refs);
  if (!refs)
    throw new ConstraintError(
      `instinct "${slug}" has refs that are not a list`,
      {
        hint: 'set refs: [<glob>, ...], or omit it',
      },
    );
  const cites = entry.cites === undefined ? [] : asStringList(entry.cites);
  if (!cites)
    throw new ConstraintError(
      `instinct "${slug}" has cites that are not a list`,
      {
        hint: 'set cites: [<repo-root glob>, ...], or omit it',
      },
    );

  // the closed sets
  const filter = entry.filter ?? 'reply';
  if (filter !== 'reply' && filter !== 'exchange')
    throw new ConstraintError(`instinct "${slug}" has an unknown filter`, {
      filter,
      hint: 'set filter: reply | exchange',
    });
  const nudge = entry.nudge ?? 'hard';
  if (nudge !== 'soft' && nudge !== 'hard')
    throw new ConstraintError(`instinct "${slug}" has an unknown nudge`, {
      nudge,
      hint: 'set nudge: soft | hard',
    });
  const requires = entry.requires ?? null;
  if (requires !== null && requires !== 'question')
    throw new ConstraintError(`instinct "${slug}" has an unknown requires`, {
      requires,
      hint: 'set requires: question, or omit it to ask on any turn',
    });

  // the measured replay rate, which earns a hard nudge its hold (fulcrum F046)
  const replayRate = asReplayRate({ slug, replay: entry.replay });

  return {
    slug,
    purpose: entry.purpose,
    filter,
    rules,
    refs,
    cites,
    nudge,
    requires,
    replayRate,
  };
};

/**
 * .what = the provenance shape a replay must carry, named once for the hint
 */
const REPLAY_SHAPE_HINT =
  'set replay: { rate: <fraction right, 0..1>, brain: <slug>, cases: <count>, on: <YYYY-MM-DD> }, or omit it';

/**
 * .what = the entry's measured replay rate, or null when it records none
 * .why = the rate unlocks voice and the hard nudge, so it is a claim that must name its read:
 *        which brain, over how many labeled cases, on what date. a bare number is a belief
 *        written into a guard, and fails at parse with the fix, as does a rate outside 0..1
 */
const asReplayRate = (input: {
  slug: string;
  replay: unknown;
}): number | null => {
  if (input.replay === undefined) return null;
  const replay = isRecord(input.replay) ? input.replay : {};
  const rate = replay.rate;
  if (typeof rate !== 'number' || rate < 0 || rate > 1)
    throw new ConstraintError(
      `instinct "${input.slug}" has a replay with no rate in 0..1`,
      { replay: input.replay, hint: REPLAY_SHAPE_HINT },
    );

  // the provenance: the read the rate rests on
  const hasBrain = typeof replay.brain === 'string' && replay.brain !== '';
  const hasCases =
    typeof replay.cases === 'number' &&
    Number.isInteger(replay.cases) &&
    replay.cases > 0;
  const hasOn =
    typeof replay.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(replay.on);
  if (!hasBrain || !hasCases || !hasOn)
    throw new ConstraintError(
      `instinct "${input.slug}" has a replay rate with no provenance`,
      { replay: input.replay, hint: REPLAY_SHAPE_HINT },
    );
  return rate;
};

/**
 * .what = a role's instincts, parsed from its instincts.yml
 * .why = the pure half of the load: the i/o reads the file, this validates it, so a bad file
 *        is caught at parse rather than mid-pour
 */
export const asInstinctsConfig = (input: {
  raw: string;
}): { instincts: InstinctOfRole[] } => {
  // the yaml must parse to a map
  const parsed: unknown = (() => {
    try {
      return yaml.load(input.raw);
    } catch (error) {
      // a parse fault is the author's to fix; any other fault is a defect, thrown as is
      if (!(error instanceof yaml.YAMLException)) throw error;
      throw new ConstraintError('instincts.yml does not parse as yaml', {
        fault: String(error),
      });
    }
  })();
  if (!isRecord(parsed))
    throw new ConstraintError('instincts.yml is not a map', {
      hint: 'its top level holds instincts: [...]',
    });

  // the list must hold at least one entry
  if (!Array.isArray(parsed.instincts) || parsed.instincts.length === 0)
    throw new ConstraintError('instincts.yml declares no instincts', {
      hint: 'add instincts: [{ slug, purpose, rules, ... }]',
    });
  const instincts = parsed.instincts.map((entry, index) =>
    asInstinct({ entry, index }),
  );

  // each slug once, so --to names one entry
  const slugsSeen = instincts.map((instinct) => instinct.slug);
  const slugTwice = slugsSeen.find(
    (slug, index) => slugsSeen.indexOf(slug) !== index,
  );
  if (slugTwice)
    throw new ConstraintError(`instincts.yml declares "${slugTwice}" twice`, {
      hint: 'give each instinct its own slug',
    });

  return { instincts };
};
