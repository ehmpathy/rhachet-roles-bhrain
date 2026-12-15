import { MalfunctionError } from 'helpful-errors';
import { createCache, type SimpleOnDiskCache } from 'simple-on-disk-cache';
import { withSimpleMutex } from 'with-simple-mutex';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { asLearnerRefusal } from './asLearnerRefusal';
import { asLearnSectionSeparator } from './asLearnSectionSeparator';
import { getOneLearnTargetRefusal } from './getOneLearnTargetRefusal';
import { isLearnSectionMarkerPresent } from './isLearnSectionMarkerPresent';

/**
 * .what = the fix a refused `--file` target names, shared by `open` and `close`
 */
export const LEARN_TARGET_FIX =
  'pass a --file .md path inside the repo, outside .git, .claude, .agent/.actors, .agent/.cache';

/**
 * .what = one on-disk mutex cache per repo, in the learner's gitignored cache
 * .why = two seats that close into one journal or reflection md at once would each read the
 *        file, each append, and the later write would drop the earlier section in silence
 * .note = deliberate mutation — a process-wide memo, one cache instance per lock dir, built on
 *         first use (rule.require.locks-via-with-simple-mutex)
 */
const cacheByDir = new Map<string, SimpleOnDiskCache>();
const genOneLearnSectionMutexCache = (input: {
  repoRoot: string;
}): SimpleOnDiskCache => {
  const dir = path.join(
    input.repoRoot,
    '.agent',
    '.cache',
    'repo=bhrain',
    'role=learner',
    '.locks',
  );
  const found = cacheByDir.get(dir);
  if (found) return found;
  fs.mkdirSync(dir, { recursive: true });
  const created = createCache({ directory: { local: { path: dir } } });
  cacheByDir.set(dir, created);
  return created;
};

/**
 * .what = append a section to a markdown file once, then read it back
 * .why = a closed walk or reflection outlives the session only once its section lands. the
 *        marker the section opens with makes the append idempotent: a marker already in the
 *        file means the section already landed, so a re-run writes naught. the read-back makes
 *        a write that did not land fail loud
 * .note = the read-modify-write runs under a mutex keyed on the target, so two closes into one
 *         file never interleave. the hold spans one read plus one write, so a 30s lease bounds
 *         a stalled holder
 */
export const setLearnSectionOnce = async (input: {
  skill: string;
  target: string;
  repoRoot: string;
  marker: string;
  section: string;
}): Promise<{ file: string; outcome: 'appended' | 'found' }> => {
  // a target the skill may not write is refused, judged by where the write would land, so a
  // symlinked dir never carries the append past the path guards
  const { file, refusal } = getOneLearnTargetRefusal(input);
  if (refusal)
    throw asLearnerRefusal({
      skill: input.skill,
      reason: `the target '${input.target}' ${refusal}`,
      leaves: [`repo = ${input.repoRoot}`],
      fix: LEARN_TARGET_FIX,
    });

  // append once, while the target's key is held
  const held = withSimpleMutex(
    async (_: { file: string }): Promise<'appended' | 'found'> => {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (
        isLearnSectionMarkerPresent({ content: before, marker: input.marker })
      )
        return 'found';

      // write whole via temp + rename, so a close killed mid-write leaves the prior file intact
      const fileTemp = `${file}.tmp.${process.pid}`;
      fs.writeFileSync(
        fileTemp,
        `${before}${asLearnSectionSeparator({ before })}${input.section}`,
      );
      fs.renameSync(fileTemp, file);
      return 'appended';
    },
    {
      key: ({ file: fileOfKey }: { file: string }) =>
        path.relative(input.repoRoot, fileOfKey),
      cache: genOneLearnSectionMutexCache({ repoRoot: input.repoRoot }),
      lease: { duration: { seconds: 30 } },
      acquire: { timeout: { minutes: 2 }, interval: { milliseconds: 100 } },
    },
  );
  const outcome = await held({ file });

  // read back
  const after = fs.readFileSync(file, 'utf8');
  if (!isLearnSectionMarkerPresent({ content: after, marker: input.marker }))
    throw new MalfunctionError(`${input.skill}: the section did not land`, {
      file,
    });
  return { file, outcome };
};
