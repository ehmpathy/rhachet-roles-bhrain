import { MalfunctionError } from 'helpful-errors';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { daoLearnerStateFile } from './daoLearnerStateFile';
import { isLearnerStateObject } from './isLearnerStateObject';

/**
 * .what = the turn a learner skill last saw; null before its hook has ever moved it
 * .why = a hook moves the turn; null means "no hook yet", which a caller must tell apart
 *        from turn 0
 */
const getOne = (input: { dir: string; skill: string }): number | null => {
  const file = path.join(input.dir, '.turn.json');
  if (!fs.existsSync(file)) return null;
  const value = daoLearnerStateFile.getOne({
    file,
    skill: input.skill,
    isRecord: isLearnerStateObject,
  });

  // a turn that is not a whole number ≥ 0 is a corrupt record, never a quiet turn 0
  if (
    typeof value.turn !== 'number' ||
    !Number.isInteger(value.turn) ||
    value.turn < 0
  )
    throw new MalfunctionError(`${input.skill}: the turn record is corrupt`, {
      file,
      turn: value.turn,
    });
  return value.turn;
};

/**
 * .what = record the turn a learner skill now stands on
 */
const set = (input: { dir: string; turn: number }): void =>
  daoLearnerStateFile.set({
    file: path.join(input.dir, '.turn.json'),
    value: { turn: input.turn },
  });

/**
 * .what = the turn counter each learner skill keeps under its cache dir, as `.turn.json`
 * .why = the walk gates one stop per turn, and the reflection hook counts a turn with no
 *        record as a stall; one counter shape for both
 */
export const daoLearnerTurn = { getOne, set };
