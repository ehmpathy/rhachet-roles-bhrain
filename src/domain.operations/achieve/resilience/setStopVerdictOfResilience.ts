import type {
  Occurrence,
  OccurrencePattern,
} from '@src/domain.objects/Reflector/OccurrenceReport';

import { getAllExcusesOfTurn } from './getAllExcusesOfTurn';
import { getOneTurnOfSession } from './getOneTurnOfSession';
import { getStopHoldState } from './getStopHoldState';
import { isExcuseAnsweredByCharter } from './isExcuseAnsweredByCharter';
import { isExcuseAnsweredBySolution } from './isExcuseAnsweredBySolution';
import { isRefusalMetInTurn } from './isRefusalMetInTurn';
import { STOP_HOLD_CAP } from './STOP_HOLD_CAP';
import { setStopHoldState } from './setStopHoldState';

export type StopVerdict =
  | { kind: 'pass' }
  | {
      kind: 'hold';
      held: { pattern: OccurrencePattern; occurrence: Occurrence }[];
    }
  | {
      kind: 'capped';
      held: { pattern: OccurrencePattern; occurrence: Occurrence }[];
    };

/**
 * .what = whether a stop check passes, holds, or is capped, for the turn the clone ends
 * .why = the check grades the last turn against the entries it owns; a hold counts toward the
 *        cap so a clone that cannot reach the named move is never looped
 */
export const setStopVerdictOfResilience = async (input: {
  check: 'solution' | 'charter';
  transcriptPath: string;
  repoRoot: string;
  patterns: OccurrencePattern[];
}): Promise<StopVerdict> => {
  const turn = await getOneTurnOfSession({
    transcriptPath: input.transcriptPath,
  });

  // no excuse the check owns → pass
  const held = getAllExcusesOfTurn({
    turn,
    patterns: input.patterns,
    answeredBy: input.check,
  });
  if (!held.length) return { kind: 'pass' };

  // an answer the turn proves → pass
  const owed = new Set(held.map((entry) => entry.pattern.label)).size;
  const isTied =
    input.check === 'solution'
      ? isExcuseAnsweredBySolution({
          turn,
          patterns: [...new Set(held.map((entry) => entry.pattern))],
        })
      : isExcuseAnsweredByCharter({
          turn,
          owed,
          refusalMet: isRefusalMetInTurn({ turn, patterns: input.patterns }),
        });
  if (isTied) return { kind: 'pass' };

  // the cap met → pass, with the held cause named
  const state = await getStopHoldState({ repoRoot: input.repoRoot });
  if (state.holds >= STOP_HOLD_CAP) return { kind: 'capped', held };

  // else hold, and count it
  await setStopHoldState({
    repoRoot: input.repoRoot,
    holds: state.holds + 1,
  });
  return { kind: 'hold', held };
};
