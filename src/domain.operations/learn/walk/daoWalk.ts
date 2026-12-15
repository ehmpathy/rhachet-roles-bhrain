import { MalfunctionError } from 'helpful-errors';

import { compareStrings } from '@src/utils/compareStrings';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { daoLearnerStateFile } from '../daoLearnerStateFile';
import { daoLearnerTurn } from '../daoLearnerTurn';
import { isLearnerStateObject } from '../isLearnerStateObject';
import { isWalkRecord } from './isWalkRecord';
import type { Walk, WalkActivity } from './Walk';

const SKILL = 'learn.via.walk';

/**
 * .what = the drift error for an activity field of the wrong kind
 * .why = a wrong-kind field read as unseen would leave the due test at "no baseline" forever,
 *        so it fails loud with the file and field named
 */
const asActivityDrift = (input: {
  file: string;
  key: string;
  kind: string;
  value: unknown;
}): MalfunctionError<{ file: string; key: string }> =>
  new MalfunctionError(
    `${SKILL}: the activity record holds a ${typeof input.value} at '${input.key}', not a ${input.kind}`,
    { file: input.file, key: input.key },
  );

/**
 * .what = a text field of the activity record, or null where its hook has not fired
 * .why = each field is written by one hook and may be absent or null until it fires
 */
const asActivityText = (input: {
  found: Record<string, unknown>;
  key: string;
  file: string;
}): string | null => {
  const value = input.found[input.key];
  if (value === undefined || value === null) return null;
  if (typeof value === 'string') return value;
  throw asActivityDrift({
    file: input.file,
    key: input.key,
    kind: 'string',
    value,
  });
};

/**
 * .what = a minutes field of the activity record, or null where its hook has not measured it
 * .why = the idle gap is unknown until a prompt follows a Stop; unknown is null, never 0
 */
const asActivityMins = (input: {
  found: Record<string, unknown>;
  key: string;
  file: string;
}): number | null => {
  const value = input.found[input.key];
  if (value === undefined || value === null) return null;
  if (typeof value === 'number') return value;
  throw asActivityDrift({
    file: input.file,
    key: input.key,
    kind: 'number',
    value,
  });
};

/**
 * .what = the state store of learn.via.walk
 * .why = the hooks and the verbs read and write one record set, so a hook and a verb never
 *        disagree on what a walk holds
 *
 * layout, under the learner cache dir of skill=learn.via.walk:
 *   <id>.json        one walk; the id is its open date and a per-day ordinal (v2026_11_24.1)
 *   .activity.json   what the hooks saw: first activity, last Stop, last prompt, idle gap
 *   .turn.json       { turn }
 *   .on              present while the walk hooks are turned on (learn.via.walk.hook)
 *   journal.md       one section per closed walk
 */

/**
 * .what = the shape of a walk record's file name
 */
const RE_WALK_FILE = /^v\d{4}_\d{2}_\d{2}\.\d+\.json$/;

/**
 * .what = every walk in the cache dir, oldest first
 * .why = only `<id>.json` names are walks; the activity, turn, and journal files sit beside them
 */
const getAll = (input: { dir: string }): Walk[] => {
  if (!fs.existsSync(input.dir)) return [];
  return fs
    .readdirSync(input.dir)
    .filter((name) => RE_WALK_FILE.test(name))
    .map((name) =>
      daoLearnerStateFile.getOne({
        file: path.join(input.dir, name),
        skill: SKILL,
        isRecord: isWalkRecord,
      }),
    )
    .sort((a, b) => compareStrings(a.openedAt, b.openedAt));
};

/**
 * .what = upsert one walk, keyed by its id
 */
const set = (input: { dir: string; walk: Walk }): void =>
  daoLearnerStateFile.set({
    file: path.join(input.dir, `${input.walk.id}.json`),
    value: input.walk,
  });

/**
 * .what = the turn the walk Stop hook last moved to; null before any hook
 */
const getOneTurn = (input: { dir: string }): number | null =>
  daoLearnerTurn.getOne({ dir: input.dir, skill: SKILL });

/**
 * .what = record the turn the walk Stop hook now stands on
 */
const setTurn = (input: { dir: string; turn: number }): void =>
  daoLearnerTurn.set(input);

/**
 * .what = the activity record; every field null where the hooks have not seen it
 */
const getOneActivity = (input: { dir: string }): WalkActivity => {
  const file = path.join(input.dir, '.activity.json');
  const found = fs.existsSync(file)
    ? daoLearnerStateFile.getOne({
        file,
        skill: SKILL,
        isRecord: isLearnerStateObject,
      })
    : {};
  return {
    firstSeenAt: asActivityText({ found, key: 'firstSeenAt', file }),
    lastStopAt: asActivityText({ found, key: 'lastStopAt', file }),
    promptAt: asActivityText({ found, key: 'promptAt', file }),
    idleBeforeMins: asActivityMins({ found, key: 'idleBeforeMins', file }),
  };
};

/**
 * .what = upsert the activity record the hooks keep
 */
const setActivity = (input: { dir: string; activity: WalkActivity }): void =>
  daoLearnerStateFile.set({
    file: path.join(input.dir, '.activity.json'),
    value: input.activity,
  });

/**
 * .what = whether the walk hooks are on in this tree: the `.on` marker is present
 */
const getOneIsOn = (input: { dir: string }): boolean =>
  fs.existsSync(path.join(input.dir, '.on'));

/**
 * .what = write or remove the `.on` marker
 * .why = the walk shim tests this one file in bash, so a seat with the walk off pays no node
 */
const setIsOn = (input: { dir: string; isOn: boolean }): void => {
  const marker = path.join(input.dir, '.on');
  if (!input.isOn) {
    fs.rmSync(marker, { force: true });
    return;
  }
  fs.mkdirSync(input.dir, { recursive: true });
  fs.writeFileSync(marker, '');
};

export const daoWalk = {
  getAll,
  set,
  getOneTurn,
  setTurn,
  getOneActivity,
  setActivity,
  getOneIsOn,
  setIsOn,
};
