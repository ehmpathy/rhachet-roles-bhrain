import * as fs from 'fs/promises';
import * as path from 'path';

import { AchieverAsk } from '@src/domain.objects/Achiever/AchieverAsk';
import { AchieverCoverage } from '@src/domain.objects/Achiever/AchieverCoverage';
import type { AchieverGoal } from '@src/domain.objects/Achiever/AchieverGoal';

import { asRowsOfJsonl } from './asRowsOfJsonl';
import { getGoals } from './getGoals';

/**
 * .what = retrieves triage state: uncovered asks, extant goals, coverage
 * .why = enables brain to know what needs triage
 */
export const getTriageState = async (input: {
  scopeDir: string;
}): Promise<{
  asks: AchieverAsk[];
  asksUncovered: AchieverAsk[];
  goals: AchieverGoal[];
  goalsComplete: AchieverGoal[];
  goalsIncomplete: AchieverGoal[];
  goalsOpen: AchieverGoal[];
  coverage: AchieverCoverage[];
}> => {
  // read asks inventory
  const asks: AchieverAsk[] = [];
  const inventoryPath = path.join(input.scopeDir, 'asks.inventory.jsonl');
  try {
    const inventoryContent = await fs.readFile(inventoryPath, 'utf-8');
    for (const row of asRowsOfJsonl<
      ConstructorParameters<typeof AchieverAsk>[0]
    >({
      text: inventoryContent,
      path: inventoryPath,
    }))
      asks.push(new AchieverAsk(row));
  } catch (error) {
    // allowlist ENOENT (file not found), rethrow real errors
    const fsError = error as NodeJS.ErrnoException;
    if (fsError.code !== 'ENOENT') throw error;
    // file does not exist, no asks
  }

  // read coverage
  const coverage: AchieverCoverage[] = [];
  const coveragePath = path.join(input.scopeDir, 'asks.coverage.jsonl');
  try {
    const coverageContent = await fs.readFile(coveragePath, 'utf-8');
    for (const row of asRowsOfJsonl<
      ConstructorParameters<typeof AchieverCoverage>[0]
    >({
      text: coverageContent,
      path: coveragePath,
    }))
      coverage.push(new AchieverCoverage(row));
  } catch (error) {
    // allowlist ENOENT (file not found), rethrow real errors
    const fsError = error as NodeJS.ErrnoException;
    if (fsError.code !== 'ENOENT') throw error;
    // file does not exist, no coverage
  }

  // compute covered hashes
  const coveredHashes = new Set(coverage.map((c) => c.hash));

  // compute uncovered asks
  const asksUncovered = asks.filter((a) => !coveredHashes.has(a.hash));

  // get extant goals
  const { goals } = await getGoals({ scopeDir: input.scopeDir });

  // partition goals by status (not field completeness)
  // triage complete = already past triage stage (enqueued, inflight, blocked, fulfilled)
  // triage incomplete = status is incomplete (needs fields filled)
  const goalsComplete = goals.filter((g) => g.status.choice !== 'incomplete');
  const goalsIncomplete = goals.filter((g) => g.status.choice === 'incomplete');

  // open = work the seat still owes: queued or in flight. a blocked goal names its holder,
  // and a deferred or closed goal owes naught this turn
  const goalsOpen = goals.filter(
    (g) => g.status.choice === 'enqueued' || g.status.choice === 'inflight',
  );

  return {
    asks,
    asksUncovered,
    goals,
    goalsComplete,
    goalsIncomplete,
    goalsOpen,
    coverage,
  };
};
