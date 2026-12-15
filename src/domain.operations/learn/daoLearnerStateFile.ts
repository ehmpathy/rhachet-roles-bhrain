import { MalfunctionError } from 'helpful-errors';

import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * .what = write a learner skill's json state file whole, via temp + rename
 * .why = a hook and a verb may read the same file in the same instant; a reader never sees a
 *        half-written record
 */
const set = (input: { file: string; value: unknown }): void => {
  fs.mkdirSync(path.dirname(input.file), { recursive: true });
  const fileTemp = `${input.file}.tmp.${process.pid}`;
  fs.writeFileSync(fileTemp, `${JSON.stringify(input.value, null, 2)}\n`);
  fs.renameSync(fileTemp, input.file);
};

/**
 * .what = parse a learner skill's json state text; a malfunction when it does not parse
 * .why = a corrupt record read as empty would quietly reset a reflection or a walk; it fails
 *        loud with the file named, so the seat repairs it rather than loses it
 */
const asParsed = (input: {
  text: string;
  file: string;
  skill: string;
}): unknown => {
  try {
    return JSON.parse(input.text);
  } catch (error) {
    // only a parse fault is a corrupt record; all else rethrows as is
    if (!(error instanceof SyntaxError)) throw error;
    throw new MalfunctionError(`${input.skill}: a state file does not parse`, {
      file: input.file,
      cause: error,
    });
  }
};

/**
 * .what = read a learner skill's json state file, checked against the shape its caller names
 * .why = a corrupt or drifted record must fail loud and name its skill, never read as absent
 *        and never pass downstream as a shape it is not
 * .note = the one typed boundary of the learner state: the caller supplies the guard, so the
 *         record is narrowed by a check, never a cast
 */
const getOne = <TRecord>(input: {
  file: string;
  skill: string;
  isRecord: (value: unknown) => value is TRecord;
}): TRecord => {
  const value = asParsed({
    text: fs.readFileSync(input.file, 'utf8'),
    file: input.file,
    skill: input.skill,
  });
  if (!input.isRecord(value))
    throw new MalfunctionError(
      `${input.skill}: a state file does not hold the shape it should`,
      { file: input.file },
    );
  return value;
};

/**
 * .what = the json state file store every learner skill keeps its records in
 * .why = learn.via.reflect and learn.via.walk each keep json state under the learner cache;
 *        one store keeps the atomic write and the loud read the same for both
 */
export const daoLearnerStateFile = { getOne, set };
