import { MalfunctionError } from 'helpful-errors';

import { compareStrings } from '@src/utils/compareStrings';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { daoLearnerStateFile } from '../daoLearnerStateFile';
import { daoLearnerTurn } from '../daoLearnerTurn';
import { isReflectionLive } from './isReflectionLive';
import { isReflectionRecord } from './isReflectionRecord';
import type { Reflection } from './Reflection';

const SKILL = 'learn.via.reflect';

/**
 * .what = the state store of learn.via.reflect: one json per reflection, a marker beside each
 *         live one, and the turn counter
 * .why = the Stop hook shim globs the markers in bash, so a stop with no reflection open
 *        exits before node starts
 *
 * layout, under the learner cache dir of skill=learn.via.reflect:
 *   <slug>.json    the reflection
 *   <slug>.open    present while the reflection is live: open, and under the stall cap
 *   .turn.json     { turn }
 */

/**
 * .what = one reflection by slug; null where none was opened
 */
const getOne = (input: { dir: string; slug: string }): Reflection | null => {
  const file = path.join(input.dir, `${input.slug}.json`);
  if (!fs.existsSync(file)) return null;
  return daoLearnerStateFile.getOne({
    file,
    skill: SKILL,
    isRecord: isReflectionRecord,
  });
};

/**
 * .what = every reflection in the cache dir, oldest open first
 * .why = `get` lists them and the Stop hook weighs the open ones; dot files (the turn) and the
 *        markers are not reflections, so only `<slug>.json` names are read
 */
const getAll = (input: { dir: string }): Reflection[] => {
  if (!fs.existsSync(input.dir)) return [];
  return fs
    .readdirSync(input.dir)
    .filter((name) => name.endsWith('.json') && !name.startsWith('.'))
    .map((name) =>
      daoLearnerStateFile.getOne({
        file: path.join(input.dir, name),
        skill: SKILL,
        isRecord: isReflectionRecord,
      }),
    )
    .sort((a, b) => compareStrings(a.openedAt, b.openedAt));
};

/**
 * .what = one reflection by slug, or 'unreadable' where its record is corrupt; null where none
 * .why = `del` must drop a corrupt record too, so it reads by existence and never trips on the
 *        parse fault the strict read raises
 * .note = only the store's own MalfunctionError (a parse or shape fault) reads as unreadable;
 *         any other fault rethrows
 */
const getOneOrUnreadable = (input: {
  dir: string;
  slug: string;
}): Reflection | 'unreadable' | null => {
  const isPresent =
    fs.existsSync(path.join(input.dir, `${input.slug}.json`)) ||
    fs.existsSync(path.join(input.dir, `${input.slug}.open`));
  if (!isPresent) return null;
  try {
    return getOne(input) ?? 'unreadable';
  } catch (error) {
    if (!(error instanceof MalfunctionError)) throw error;
    return 'unreadable';
  }
};

/**
 * .what = every readable reflection in the cache dir, plus the files that would not read
 * .why = the Stop hooks run at every stop; one corrupt record must not blind them to every
 *        other reflection, so they skip it and name it rather than fault the whole hook
 * .note = `get` keeps the strict read, so a seat that asks sees the fault loud
 */
const getAllReadable = (input: {
  dir: string;
}): { reflections: Reflection[]; filesUnreadable: string[] } => {
  if (!fs.existsSync(input.dir))
    return { reflections: [], filesUnreadable: [] };
  const reads = fs
    .readdirSync(input.dir)
    .filter((name) => name.endsWith('.json') && !name.startsWith('.'))
    .map((name) => {
      const file = path.join(input.dir, name);
      try {
        return {
          file,
          reflection: daoLearnerStateFile.getOne({
            file,
            skill: SKILL,
            isRecord: isReflectionRecord,
          }),
        };
      } catch (error) {
        if (!(error instanceof MalfunctionError)) throw error;
        return { file, reflection: null };
      }
    });
  return {
    reflections: reads
      .flatMap((read) => (read.reflection ? [read.reflection] : []))
      .sort((a, b) => compareStrings(a.openedAt, b.openedAt)),
    filesUnreadable: reads
      .filter((read) => !read.reflection)
      .map((read) => read.file),
  };
};

/**
 * .what = upsert one reflection, and its open marker to match
 * .why = the marker stands only while the reflection is live: open, and under the stall cap. a
 *        closed reflection, or one lifted past the cap (dormant), drops it, so the shim exits
 *        before node and a lifted reflection costs naught per stop. a record resets the stalls,
 *        so the next set revives it and its marker returns
 * .note = the order makes an interrupted write safe: a live reflection gets its marker before its
 *         record, and a dropped marker goes only after the record that drops it. so a marker is
 *         never absent while its record reads live; a stray marker wakes node once, and the
 *         Stop hook clears it there (delMarkersStale)
 */
const set = (input: { dir: string; reflection: Reflection }): void => {
  const { slug } = input.reflection;
  const file = path.join(input.dir, `${slug}.json`);
  const marker = path.join(input.dir, `${slug}.open`);
  if (!isReflectionLive({ reflection: input.reflection })) {
    daoLearnerStateFile.set({ file, value: input.reflection });
    fs.rmSync(marker, { force: true });
    return;
  }
  fs.mkdirSync(input.dir, { recursive: true });
  fs.writeFileSync(marker, '');
  daoLearnerStateFile.set({ file, value: input.reflection });
};

/**
 * .what = remove one reflection: its marker first, then its record; a no-op where none exists
 * .why = the exit for a reflection opened by mistake or abandoned: without it, a typo'd slug
 *        would stay open forever, since close refuses all but a whole reflection
 */
const del = (input: { dir: string; slug: string }): void => {
  fs.rmSync(path.join(input.dir, `${input.slug}.open`), { force: true });
  fs.rmSync(path.join(input.dir, `${input.slug}.json`), { force: true });
};

/**
 * .what = remove every `<slug>.open` marker whose slug is not kept
 * .why = the marker is derived from the record: it stands only while the record reads live. a
 *        crash between the two writes, or a record removed by hand, leaves a marker that would
 *        wake node on every stop; the Stop hook reconciles it on the pass that finds it
 */
const delMarkersStale = (input: { dir: string; slugsKept: string[] }): void => {
  if (!fs.existsSync(input.dir)) return;
  fs.readdirSync(input.dir)
    .filter((name) => name.endsWith('.open'))
    .filter((name) => !input.slugsKept.includes(path.basename(name, '.open')))
    .forEach((name) => fs.rmSync(path.join(input.dir, name), { force: true }));
};

/**
 * .what = the turn the reflect Stop hook last moved to; null before any hook
 */
const getOneTurn = (input: { dir: string }): number | null =>
  daoLearnerTurn.getOne({ dir: input.dir, skill: SKILL });

/**
 * .what = record the turn the reflect Stop hook now stands on
 */
const setTurn = (input: { dir: string; turn: number }): void =>
  daoLearnerTurn.set(input);

export const daoReflection = {
  getOne,
  getOneOrUnreadable,
  getAll,
  getAllReadable,
  set,
  del,
  delMarkersStale,
  getOneTurn,
  setTurn,
};
