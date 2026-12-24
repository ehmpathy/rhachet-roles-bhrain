import * as fs from 'fs/promises';
import { BadRequestError, ConstraintError } from 'helpful-errors';
import * as path from 'path';

import { asGoalSlug } from './asGoalSlug';
import { asSlugOfGoalFile } from './asSlugOfGoalFile';
import { getGoalGateVerdict } from './getGoalGateVerdict';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const yaml = require('js-yaml');

import { AchieverCoverage } from '@src/domain.objects/Achiever/AchieverCoverage';
import {
  type AchieverGoal,
  type AchieverGoalHow,
  type AchieverGoalMeta,
  type AchieverGoalStatus,
  type AchieverGoalStatusChoice,
  type AchieverGoalWhat,
  type AchieverGoalWhen,
  type AchieverGoalWhy,
  computeGoalCompleteness,
  GOAL_STATUS_REASON_OWED,
} from '@src/domain.objects/Achiever/AchieverGoal';

const STATUS_OF_PROVEN_CLOSE: AchieverGoalStatusChoice[] = [
  'fulfilled',
  'declined',
  'deferred',
];

/**
 * .what = persists a goal to the goals directory
 * .why = enables goal track across context compression
 * .note = supports partial goals for quick capture — meta tracks completeness
 */
export const setGoal = async (input: {
  goal: AchieverGoal;
  covers?: string[];
  scopeDir: string;
}): Promise<{ path: string; covered: string[]; meta: AchieverGoalMeta }> => {
  asGoalSlug({ value: input.goal.slug });

  // a goal is created open: a terminal owes a stated reason and a passed done check, which only a
  // status update runs, so a terminal at creation would skip both
  if (STATUS_OF_PROVEN_CLOSE.includes(input.goal.status.choice))
    throw new ConstraintError(
      `a goal is created open, not '${input.goal.status.choice}'`,
      {
        slug: input.goal.slug,
        hint: 'create it as incomplete, enqueued, or inflight, then set the terminal by a status update',
      },
    );

  // ensure goals directory found or created
  await fs.mkdir(input.scopeDir, { recursive: true });

  // compute offset as a strictly-monotonic creation-order index (max extant + 1)
  // .note = each new goal sorts after every prior one, so a lexical sort of the
  //         7-digit-padded prefix reproduces creation order deterministically.
  //         a dir-mtime delta (the prior approach) was second-granular AND
  //         non-monotonic — a directory's mtime advances on every write, so an
  //         earlier goal could end up with a larger delta than a later one, to
  //         flip the render order under fast runs. max+1 is also delete-safe:
  //         it never reuses a freed index (a plain count would collide after a
  //         delete). new dir → no goals → offset 0.
  let offset = 0;
  try {
    const files = await fs.readdir(input.scopeDir);
    const offsetsExtant = files
      .filter((f) => f.endsWith('.goal.yaml'))
      .map((f) => Number.parseInt(f.split('.')[0] ?? '0', 10))
      .filter((n) => Number.isFinite(n));
    offset = offsetsExtant.length > 0 ? Math.max(...offsetsExtant) + 1 : 0;
  } catch {
    // if readdir fails, use 0
  }

  // format offset as 7-digit leftpad
  const offsetStr = String(offset).padStart(7, '0');

  // construct file paths
  const goalPath = path.join(
    input.scopeDir,
    `${offsetStr}.${input.goal.slug}.goal.yaml`,
  );
  const statusPath = path.join(
    input.scopeDir,
    `${offsetStr}.${input.goal.slug}.status=${input.goal.status.choice}.flag`,
  );

  // compute completeness meta
  const meta = computeGoalCompleteness({
    why: input.goal.why,
    what: input.goal.what,
    how: input.goal.how,
  });

  // serialize goal to YAML — partial fields only if present
  // note: source comes right after slug per user request
  const goalForYaml: Record<string, unknown> = {
    slug: input.goal.slug,
    source: input.goal.source,
    status: {
      choice: input.goal.status.choice,
      reason: input.goal.status.reason,
    },
  };

  // add why fields if present (partial support)
  if (input.goal.why) {
    const why: Record<string, string> = {};
    if (input.goal.why.ask) why.ask = input.goal.why.ask;
    if (input.goal.why.purpose) why.purpose = input.goal.why.purpose;
    if (input.goal.why.benefit) why.benefit = input.goal.why.benefit;
    if (Object.keys(why).length > 0) goalForYaml.why = why;
  }

  // add what fields if present (partial support)
  if (input.goal.what) {
    const what: Record<string, string> = {};
    if (input.goal.what.outcome) what.outcome = input.goal.what.outcome;
    if (Object.keys(what).length > 0) goalForYaml.what = what;
  }

  // add how fields if present (partial support)
  if (input.goal.how) {
    const how: Record<string, string> = {};
    if (input.goal.how.task) how.task = input.goal.how.task;
    if (input.goal.how.gate) how.gate = input.goal.how.gate;
    if (input.goal.how.gateSelfAttestedWhy)
      how.gateSelfAttestedWhy = input.goal.how.gateSelfAttestedWhy;
    if (Object.keys(how).length > 0) goalForYaml.how = how;
  }

  // add when if present
  if (input.goal.when) goalForYaml.when = input.goal.when;

  // add the goal tree links if present
  if (input.goal.under) goalForYaml.under = input.goal.under;
  if (input.goal.blends?.length) goalForYaml.blends = input.goal.blends;
  if (input.goal.blockedBy?.length)
    goalForYaml.blockedBy = input.goal.blockedBy;

  const yamlContent = yaml.dump(goalForYaml, {
    lineWidth: -1,
    quotingType: "'",
    forceQuotes: true,
  });

  // write goal yaml
  await fs.writeFile(goalPath, yamlContent);

  // write status flag (empty file, status is in filename)
  await fs.writeFile(statusPath, '');

  // append coverage entries if covers provided
  const covered: string[] = [];
  if (input.covers && input.covers.length > 0) {
    const coveredAt = new Date().toISOString().split('T')[0] ?? '';
    const coverageEntries = input.covers.map(
      (hash) =>
        new AchieverCoverage({
          hash,
          goalSlug: input.goal.slug,
          coveredAt,
        }),
    );

    const coveragePath = path.join(input.scopeDir, 'asks.coverage.jsonl');
    const lines =
      coverageEntries.map((c) => JSON.stringify(c)).join('\n') + '\n';
    await fs.appendFile(coveragePath, lines);

    covered.push(...input.covers);
  }

  return { path: goalPath, covered, meta };
};

/**
 * .what = updates an extant goal's status or adds fields to partial goal
 * .why = enables goal lifecycle transition and incremental completion
 */
export const setGoalStatus = async (input: {
  slug: string;
  status?: {
    choice: AchieverGoalStatusChoice;
    reason: string;

    /**
     * whether the caller stated the reason, not a default the cli filled in
     */
    reasonStated?: boolean;
  };
  /** additional fields to merge into partial goal */
  fields?: {
    why?: Partial<AchieverGoalWhy>;
    what?: Partial<AchieverGoalWhat>;
    how?: Partial<AchieverGoalHow>;
  };
  /** the goal tree links to set; absent links keep the extant ones */
  tree?: { under?: string; blends?: string[]; blockedBy?: string[] };
  covers?: string[];
  scopeDir: string;
}): Promise<{ path: string; covered: string[]; meta: AchieverGoalMeta }> => {
  // find extant goal file, by the whole slug it names
  asGoalSlug({ value: input.slug });
  const files = await fs.readdir(input.scopeDir);
  const goalFile = files.find(
    (f) => asSlugOfGoalFile({ file: f, kind: 'goal' }) === input.slug,
  );

  if (!goalFile) {
    throw new BadRequestError(`goal not found: ${input.slug}`, {
      slug: input.slug,
    });
  }

  // read extant goal
  const goalPath = path.join(input.scopeDir, goalFile);
  const content = await fs.readFile(goalPath, 'utf-8');
  const parsed = yaml.load(content) as Record<string, unknown>;

  // extract extant fields (may be partial)
  const parsedWhy = parsed.why as Partial<AchieverGoalWhy> | undefined;
  const parsedWhat = parsed.what as Partial<AchieverGoalWhat> | undefined;
  const parsedHow = parsed.how as Partial<AchieverGoalHow> | undefined;
  const parsedWhen = parsed.when as AchieverGoalWhen | undefined;
  const parsedStatus = parsed.status as AchieverGoalStatus;

  // merge new fields with extant fields
  const mergedWhy = {
    ...parsedWhy,
    ...input.fields?.why,
  };
  const mergedWhat = {
    ...parsedWhat,
    ...input.fields?.what,
  };
  const mergedHow = {
    ...parsedHow,
    ...input.fields?.how,
  };

  // compute completeness after merge
  const meta = computeGoalCompleteness({
    why: mergedWhy,
    what: mergedWhat,
    how: mergedHow,
  });

  // determine status (use input if provided, else keep extant)
  // auto-transition: if goal becomes complete and status is still 'incomplete', upgrade to 'enqueued'
  let statusChoice = input.status?.choice ?? parsedStatus.choice;
  let statusReason = input.status?.reason ?? parsedStatus.reason;
  if (meta.complete && statusChoice === 'incomplete' && !input.status?.choice) {
    statusChoice = 'enqueued';
    statusReason = 'goal completed, ready for work';
  }

  // a terminal that sets a goal aside owes a stated reason: why refused, or when it resumes
  const reasonOwed = input.status
    ? GOAL_STATUS_REASON_OWED[input.status.choice]
    : undefined;
  if (reasonOwed && !input.status?.reasonStated)
    throw new ConstraintError(
      `status '${input.status?.choice}' owes a reason`,
      {
        slug: input.slug,
        owed: reasonOwed,
        hint:
          input.status?.choice === 'deferred'
            ? `rhx goal.memory.set --slug ${input.slug} --status.choice deferred --status.when "after the release ships"`
            : `rhx goal.memory.set --slug ${input.slug} --status.choice ${input.status?.choice} --status.reason "waits on the vendor, held by the commander"`,
      },
    );

  // fail-fast: cannot change status away from 'incomplete' if goal is still incomplete;
  // checked before the gate, so a refused goal never runs its command
  if (
    !meta.complete &&
    input.status?.choice &&
    input.status.choice !== 'incomplete'
  ) {
    throw new BadRequestError(
      `cannot set status to '${input.status.choice}' on incomplete goal '${input.slug}'. complete the goal first: ${meta.absent.join(', ')}`,
      { slug: input.slug, absent: meta.absent },
    );
  }

  // a close is proven: the gate runs as a command, unless the goal declares why it is prose
  if (input.status?.choice === 'fulfilled') {
    const gate = mergedHow.gate;
    const selfAttestedWhy = mergedHow.gateSelfAttestedWhy;
    if (!selfAttestedWhy && gate) {
      const verdict = getGoalGateVerdict({ gate, cwd: process.cwd() });
      if (verdict.outcome !== 'passed')
        throw new ConstraintError(
          `goal '${input.slug}' is not proven done: its gate ${verdict.outcome === 'timeout' ? 'timed out, so it reads as not yet done' : `exited ${verdict.code}`}`,
          {
            gate,
            tail: verdict.tail,
            hint: 'make the gate pass, or, where the gate is prose, set --how.gate.self-attested-why <why>',
          },
        );
    }
  }

  // extract offset from extant filename
  const offsetStr = goalFile.split('.')[0] ?? '0000000';

  // remove old status flag
  const oldStatusFiles = files.filter(
    (f) => asSlugOfGoalFile({ file: f, kind: 'flag' }) === input.slug,
  );
  for (const oldFlag of oldStatusFiles) {
    await fs.unlink(path.join(input.scopeDir, oldFlag));
  }

  // write updated goal and new status flag
  const newGoalPath = path.join(
    input.scopeDir,
    `${offsetStr}.${input.slug}.goal.yaml`,
  );
  const newStatusPath = path.join(
    input.scopeDir,
    `${offsetStr}.${input.slug}.status=${statusChoice}.flag`,
  );

  // build yaml with partial support (source comes right after slug)
  const goalForYaml: Record<string, unknown> = {
    slug: parsed.slug,
    source: parsed.source,
    status: {
      choice: statusChoice,
      reason: statusReason,
    },
    createdAt: parsed.createdAt,
    updatedAt: new Date().toISOString().split('T')[0] ?? '',
  };

  // add why fields if present
  if (Object.keys(mergedWhy).length > 0) {
    const why: Record<string, string> = {};
    if (mergedWhy.ask) why.ask = mergedWhy.ask;
    if (mergedWhy.purpose) why.purpose = mergedWhy.purpose;
    if (mergedWhy.benefit) why.benefit = mergedWhy.benefit;
    if (Object.keys(why).length > 0) goalForYaml.why = why;
  }

  // add what fields if present
  if (Object.keys(mergedWhat).length > 0) {
    const what: Record<string, string> = {};
    if (mergedWhat.outcome) what.outcome = mergedWhat.outcome;
    if (Object.keys(what).length > 0) goalForYaml.what = what;
  }

  // add how fields if present
  if (Object.keys(mergedHow).length > 0) {
    const how: Record<string, string> = {};
    if (mergedHow.task) how.task = mergedHow.task;
    if (mergedHow.gate) how.gate = mergedHow.gate;
    if (mergedHow.gateSelfAttestedWhy)
      how.gateSelfAttestedWhy = mergedHow.gateSelfAttestedWhy;
    if (Object.keys(how).length > 0) goalForYaml.how = how;
  }

  // add when if present
  if (parsedWhen) goalForYaml.when = parsedWhen;

  // carry the goal tree links; a link the caller sets replaces the extant one
  const under = input.tree?.under ?? (parsed.under as string | undefined);
  const blends = input.tree?.blends ?? (parsed.blends as string[] | undefined);
  const blockedBy =
    input.tree?.blockedBy ?? (parsed.blockedBy as string[] | undefined);
  if (under) goalForYaml.under = under;
  if (blends?.length) goalForYaml.blends = blends;
  if (blockedBy?.length) goalForYaml.blockedBy = blockedBy;

  const yamlContent = yaml.dump(goalForYaml, {
    lineWidth: -1,
    quotingType: "'",
    forceQuotes: true,
  });

  await fs.writeFile(newGoalPath, yamlContent);

  // write status flag (empty file, status is in filename)
  await fs.writeFile(newStatusPath, '');

  // append coverage entries if covers provided
  const covered: string[] = [];
  if (input.covers && input.covers.length > 0) {
    const coveredAt = new Date().toISOString().split('T')[0] ?? '';
    const coverageEntries = input.covers.map(
      (hash) =>
        new AchieverCoverage({
          hash,
          goalSlug: input.slug,
          coveredAt,
        }),
    );

    const coveragePath = path.join(input.scopeDir, 'asks.coverage.jsonl');
    const lines =
      coverageEntries.map((c) => JSON.stringify(c)).join('\n') + '\n';
    await fs.appendFile(coveragePath, lines);

    covered.push(...input.covers);
  }

  return { path: newGoalPath, covered, meta };
};
