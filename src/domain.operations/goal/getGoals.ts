import * as fs from 'fs/promises';
import * as path from 'path';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const yaml = require('js-yaml');

import {
  AchieverGoal,
  AchieverGoalHow,
  type AchieverGoalSource,
  AchieverGoalStatus,
  type AchieverGoalStatusChoice,
  AchieverGoalWhat,
  AchieverGoalWhen,
  AchieverGoalWhy,
} from '@src/domain.objects/Achiever/AchieverGoal';

import { asSlugOfGoalFile } from './asSlugOfGoalFile';

/**
 * .what = retrieves all goals from the goals directory
 * .why = enables goal enumeration and status filter
 */
export const getGoals = async (input: {
  scopeDir: string;
  filter?: {
    status?: AchieverGoalStatusChoice;
    slug?: string;
  };
}): Promise<{ goals: AchieverGoal[] }> => {
  // check if directory exists
  try {
    await fs.access(input.scopeDir);
  } catch {
    // directory does not exist, return empty
    return { goals: [] };
  }

  // read all files in scope dir
  const files = await fs.readdir(input.scopeDir);

  // find all goal yaml files
  // .note = sort for stable order; fs.readdir yields filesystem order which
  //         varies per machine/run. filenames start with a numeric offset
  //         prefix, so lexical sort = creation order (deterministic + meaningful)
  const goalFiles = files.filter((f) => f.endsWith('.goal.yaml')).sort();

  // if slug filter, narrow to match
  const filteredGoalFiles = input.filter?.slug
    ? goalFiles.filter(
        (f) =>
          asSlugOfGoalFile({ file: f, kind: 'goal' }) === input.filter?.slug,
      )
    : goalFiles;

  // parse each goal file
  const goals: AchieverGoal[] = [];
  for (const goalFile of filteredGoalFiles) {
    const goalPath = path.join(input.scopeDir, goalFile);
    const content = await fs.readFile(goalPath, 'utf-8');
    const parsed = yaml.load(content) as Record<string, unknown>;

    // extract offset from filename for status flag lookup
    const offsetStr = goalFile.split('.')[0] ?? '0000000';
    const slug = parsed.slug as string;

    // find status flag file to get current status.choice
    const statusFile = files.find(
      (f) =>
        f.startsWith(`${offsetStr}.${slug}.status=`) && f.endsWith('.flag'),
    );

    // extract status.choice from filename
    let statusChoice: AchieverGoalStatusChoice = 'enqueued';
    if (statusFile) {
      const match = statusFile.match(/\.status=([^.]+)\.flag$/);
      if (match?.[1]) {
        statusChoice = match[1] as AchieverGoalStatusChoice;
      }
    }

    // construct AchieverGoal domain object (handle partial goals)
    const parsedWhy = parsed.why as Partial<AchieverGoalWhy> | undefined;
    const parsedWhat = parsed.what as Partial<AchieverGoalWhat> | undefined;
    const parsedHow = parsed.how as Partial<AchieverGoalHow> | undefined;
    const parsedWhen = parsed.when as AchieverGoalWhen | undefined;

    // build partial fields if present
    const why = parsedWhy
      ? new AchieverGoalWhy(parsedWhy as AchieverGoalWhy)
      : undefined;
    const what = parsedWhat
      ? new AchieverGoalWhat(parsedWhat as AchieverGoalWhat)
      : undefined;
    const how = parsedHow
      ? new AchieverGoalHow(parsedHow as AchieverGoalHow)
      : undefined;

    const goal = new AchieverGoal({
      slug: parsed.slug as string,
      why,
      what,
      how,
      status: new AchieverGoalStatus({
        choice: statusChoice,
        reason: (parsed.status as { reason?: string })?.reason ?? '',
      }),
      when: parsedWhen
        ? (new AchieverGoalWhen(parsedWhen) as AchieverGoal['when'])
        : undefined,
      under: typeof parsed.under === 'string' ? parsed.under : undefined,
      blends: Array.isArray(parsed.blends)
        ? parsed.blends.filter((s): s is string => typeof s === 'string')
        : undefined,
      blockedBy: Array.isArray(parsed.blockedBy)
        ? parsed.blockedBy.filter((s): s is string => typeof s === 'string')
        : undefined,
      source: parsed.source as AchieverGoalSource,
      createdAt: parsed.createdAt as string,
      updatedAt: parsed.updatedAt as string,
    });

    goals.push(goal);
  }

  // filter by status if specified
  const filteredGoals = input.filter?.status
    ? goals.filter((g) => g.status.choice === input.filter?.status)
    : goals;

  return { goals: filteredGoals };
};
