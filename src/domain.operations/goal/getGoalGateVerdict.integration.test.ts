import { given, then, when } from 'test-fns';

import { getGoalGateVerdict } from './getGoalGateVerdict';

describe('getGoalGateVerdict', () => {
  given('[case1] a gate that exits 0', () => {
    when('[t0] the gate runs', () => {
      const verdict = getGoalGateVerdict({ gate: 'true', cwd: process.cwd() });

      then('the verdict is passed with code 0', () => {
        expect({ outcome: verdict.outcome, code: verdict.code }).toEqual({
          outcome: 'passed',
          code: 0,
        });
      });
    });
  });

  given('[case2] a gate that exits 1', () => {
    when('[t0] the gate runs', () => {
      const verdict = getGoalGateVerdict({
        gate: 'exit 1',
        cwd: process.cwd(),
      });

      then('the verdict is failed with code 1', () => {
        expect({ outcome: verdict.outcome, code: verdict.code }).toEqual({
          outcome: 'failed',
          code: 1,
        });
      });
    });
  });

  given('[case3] a gate that outlasts the timeout', () => {
    when('[t0] the gate runs', () => {
      const verdict = getGoalGateVerdict({
        gate: 'sleep 5',
        timeoutMs: 200,
        cwd: process.cwd(),
      });

      then('the verdict is timeout, never done', () => {
        expect({ outcome: verdict.outcome, code: verdict.code }).toEqual({
          outcome: 'timeout',
          code: null,
        });
      });
    });
  });

  given('[case4] a gate of prose that is no command', () => {
    when('[t0] the gate runs', () => {
      const verdict = getGoalGateVerdict({
        gate: 'the deploy is verified by eye',
        cwd: process.cwd(),
      });

      then('the verdict is failed with code 127', () => {
        expect({ outcome: verdict.outcome, code: verdict.code }).toEqual({
          outcome: 'failed',
          code: 127,
        });
      });
    });
  });
});
