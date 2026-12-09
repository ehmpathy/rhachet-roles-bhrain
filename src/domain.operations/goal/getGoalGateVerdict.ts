import { spawnSync } from 'child_process';
import { MalfunctionError } from 'helpful-errors';

/**
 * .what = the time a done check may run before it reads as not yet done
 * .why = a cold typecheck or a scoped test run takes tens of seconds; a cap below that
 *        pushes a clone toward a weaker check, which proves less
 */
export const GOAL_GATE_TIMEOUT_MS = 120_000;

/**
 * .what = runs a goal's done check and reports how it went
 * .why = a close is proven by a command that exits 0, never by the clone's word
 *
 * .note = a timeout reads as not yet done, never as done
 */
export const getGoalGateVerdict = (input: {
  gate: string;
  cwd: string;
  timeoutMs?: number;
}): {
  outcome: 'passed' | 'failed' | 'timeout';
  code: number | null;
  tail: string;
} => {
  const run = spawnSync('bash', ['-c', input.gate], {
    cwd: input.cwd,
    encoding: 'utf-8',
    timeout: input.timeoutMs ?? GOAL_GATE_TIMEOUT_MS,
  });
  const tail = `${run.stdout ?? ''}${run.stderr ?? ''}`.trim().slice(-400);
  const faultCode =
    run.error && 'code' in run.error ? String(run.error.code) : null;
  if (faultCode === 'ETIMEDOUT')
    return { outcome: 'timeout', code: null, tail };

  // a fault that is not a timeout means the check could not run, never that it failed
  if (run.error)
    throw new MalfunctionError('the goal gate could not run', {
      gate: input.gate,
      reason: run.error.message,
      hint: 'check that bash is on the path and the gate command is valid',
    });
  return {
    outcome: run.status === 0 ? 'passed' : 'failed',
    code: run.status,
    tail,
  };
};
