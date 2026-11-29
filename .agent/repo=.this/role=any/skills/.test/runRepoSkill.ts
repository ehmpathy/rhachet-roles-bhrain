import { spawnSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { then, useThen, when } from 'test-fns';

/**
 * .what = the dir that holds this repo's own skills, and the repo root four levels above it
 */
export const DIR_OF_SKILLS = path.join(__dirname, '..');
export const DIR_OF_REPO = path.join(DIR_OF_SKILLS, '../../../..');

/**
 * .what = the gates a live suite reads; each is cut from a child's env
 * .why = a host that set one for its own live run must not turn a test case live
 */
const ENV_OF_LIVE_GATES = [
  'BHRAIN_TEST_LIVE_BRAIN_INSTINCT',
  'BHRAIN_TEST_LIVE_CLONE_ADDR',
];

/**
 * .what = the env a skill runs under: the host's, the live gates cut, a stand-in bin first on PATH
 */
export const asSkillEnv = (input: {
  binFirst: string | null;
}): NodeJS.ProcessEnv => {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([key]) => !ENV_OF_LIVE_GATES.includes(key),
    ),
  );
  if (!input.binFirst) return env;
  return { ...env, PATH: `${input.binFirst}:${process.env.PATH}` };
};

/**
 * .what = run one repo skill by its .sh path, as `rhx <skill>` would, in a given cwd
 * .why = the skill is called by absolute path, so no resolution rides the cwd
 */
export const runRepoSkill = (input: {
  skill: string;
  args: string[];
  cwd: string;
  stdin: string | null;
  env: NodeJS.ProcessEnv;
}): { code: number; stdout: string; stderr: string } => {
  const result = spawnSync(
    'bash',
    [path.join(DIR_OF_SKILLS, `${input.skill}.sh`), ...input.args],
    { cwd: input.cwd, env: input.env, input: input.stdin ?? '' },
  );
  return {
    code: result.status ?? 1,
    stdout: result.stdout?.toString() ?? '',
    stderr: result.stderr?.toString() ?? '',
  };
};

/**
 * .what = write a stand-in `rhx` into <dir>/.bin, so a skill that hands off to rhx is pinned
 *         apart from the real call, and no live brain, clone, or rewrite is reached
 * .why = the skill's own output and the exact argv it hands off are what the snapshot pins
 */
export const genStandInRhx = (input: {
  dir: string;
  lines: string[];
}): { bin: string } => {
  const bin = path.join(input.dir, '.bin');
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(
    path.join(bin, 'rhx'),
    ['#!/usr/bin/env bash', ...input.lines, ''].join('\n'),
    { mode: 0o755 },
  );
  return { bin };
};

/**
 * .what = one run, with the bytes that vary per host tokenized
 */
export const asSnapFrame = (input: {
  result: { code: number; stdout: string; stderr: string };
  tempDir: string;
}): { code: number; stdout: string; stderr: string } => {
  const asFramed = (text: string): string =>
    text
      .split(DIR_OF_SKILLS)
      .join('$SKILLS')
      .split(fs.realpathSync(input.tempDir))
      .join('$REPO')
      .split(input.tempDir)
      .join('$REPO');
  return {
    code: input.result.code,
    stdout: asFramed(input.result.stdout),
    stderr: asFramed(input.result.stderr),
  };
};

/**
 * .what = one call of a skill to pin: its args, the exit it owes, its stdin, and the bytes each
 *         stream must hold
 */
export type SkillCase = {
  slug: string;
  args: string[];
  code: number;
  stdin: string | null;
  stdoutHas: string[];
  stderrHas: string[];
};

/**
 * .what = one when per case: it runs once, then its exit, its streams, and its snapshot are read
 * .why = each case asserts its bytes explicitly and snaps the whole frame, so a drift in a fix
 *        line or an exit code fails both a then and the snapshot diff
 */
export const whenEachSkillCase = (input: {
  skill: string;
  cases: SkillCase[];
  scene: { tempDir: string; env: NodeJS.ProcessEnv };
  mask: ((text: string) => string) | null;
}): void => {
  input.cases.map((thisCase, index) =>
    when(`[t${index}] ${thisCase.slug}`, () => {
      const result = useThen('it runs', async () =>
        runRepoSkill({
          skill: input.skill,
          args: thisCase.args,
          cwd: input.scene.tempDir,
          stdin: thisCase.stdin,
          env: input.scene.env,
        }),
      );

      then(`it exits ${thisCase.code}`, () => {
        expect(result.code).toEqual(thisCase.code);
      });

      then('it leaks no stack', () => {
        expect(result.stderr).not.toContain('    at ');
      });

      then('each stream holds its named bytes', () => {
        thisCase.stdoutHas.map((bytes) => expect(result.stdout).toContain(bytes));
        thisCase.stderrHas.map((bytes) => expect(result.stderr).toContain(bytes));
      });

      then('its output matches the snapshot', () => {
        const frame = asSnapFrame({ result, tempDir: input.scene.tempDir });
        const mask = input.mask ?? ((text: string) => text);
        expect({
          code: frame.code,
          stdout: mask(frame.stdout),
          stderr: mask(frame.stderr),
        }).toMatchSnapshot();
      });
    }),
  );
};
