import { spawnSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

/**
 * .what = the `snapshots.from-ci-log` skill, over a log in the shape github prints and jest writes
 * .why = a value placed wrong would be a snapshot no run ever received; so each of the three forms
 *        jest prints is read back, and a diff that does not fit the disk must write naught
 *
 * .note = a stated carve-out of rule.forbid.cwd-outside-gitroot: the skill is invoked by absolute
 *         path, and it reads and writes under the temp dir that stands in for a repo
 */
const SKILL = path.join(__dirname, 'snapshots.from-ci-log.sh');
const HEADER = '// Jest Snapshot v1, https://jestjs.io/docs/snapshot-testing';
const TEST = 'src/wave.integration.test.ts';
const SNAP = 'src/__snapshots__/wave.integration.test.ts.snap';

/**
 * .what = one failure as a job log has it: a stamp on each line, colors, a code frame, a stack
 */
const asLogOfFailure = (input: { key: string; body: string[] }): string =>
  [
    `    Snapshot name: \`${input.key}\``,
    '',
    ...input.body.flatMap((line) => [`    \u001b[36m${line}\u001b[39m`]),
    '',
    '    \u001b[0m \u001b[90m 12 |\u001b[39m   then(() => {',
    '      at Object.toMatchSnapshot (src/wave.integration.test.ts:12:3)',
  ]
    .flatMap((line) => [`${new Date(0).toISOString()} ${line}`])
    .join('\n');

const LOG_WRITTEN_FIRST = asLogOfFailure({
  key: 'wave when: [t2] new then: snap 1',
  body: ['Received:', '"a `long` wave', '', 'breaks"'],
});
const LOG_ONE_LINE = asLogOfFailure({
  key: 'wave when: [t1] small then: snap 1',
  body: ['Snapshot: "2 ft"', 'Received: "3 ft"'],
});
const asLogOfDiff = (input: { before: string }): string =>
  asLogOfFailure({
    key: 'wave when: [t0] report then: snap 1',
    body: [
      '- Snapshot  - 1',
      '+ Received  + 2',
      '',
      '@@ -3,2 +3,3 @@',
      `- ${input.before}`,
      '+ trestles 4 ft',
      '+',
      '  tide: low',
    ],
  });

const SNAP_BEFORE = [
  HEADER,
  '',
  'exports[`wave when: [t0] report then: snap 1`] = `',
  '"report',
  '',
  'pipeline 4 ft',
  'tide: low"',
  '`;',
  '',
  'exports[`wave when: [t1] small then: snap 1`] = `"2 ft"`;',
  '',
].join('\n');
const SNAP_AFTER = [
  HEADER,
  '',
  'exports[`wave when: [t0] report then: snap 1`] = `',
  '"report',
  '',
  'trestles 4 ft',
  '',
  'tide: low"',
  '`;',
  '',
  'exports[`wave when: [t1] small then: snap 1`] = `"3 ft"`;',
  '',
  'exports[`wave when: [t2] new then: snap 1`] = `',
  '"a \\`long\\` wave',
  '',
  'breaks"',
  '`;',
  '',
].join('\n');

const genScene = (input: { log: string }): { cwd: string } => {
  const cwd = fs.realpathSync(genTempDir({ slug: 'snapshots-from-ci-log' }));
  fs.mkdirSync(path.join(cwd, path.dirname(SNAP)), { recursive: true });
  fs.writeFileSync(path.join(cwd, TEST), '');
  fs.writeFileSync(path.join(cwd, SNAP), SNAP_BEFORE);
  fs.writeFileSync(path.join(cwd, 'ci.log'), input.log);
  return { cwd };
};
const runSkill = (input: {
  args: string[];
  cwd: string;
}): { stdout: string; stderr: string; exitCode: number } => {
  const result = spawnSync('bash', [SKILL, ...input.args], {
    cwd: input.cwd,
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return {
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    exitCode: result.status ?? 1,
  };
};
const getSnap = (input: { cwd: string }): string =>
  fs.readFileSync(path.join(input.cwd, SNAP), 'utf-8');

describe('snapshots.from-ci-log.integration', () => {
  given('[case1] a log with each form jest prints', () => {
    const scene = useBeforeAll(async () => {
      const { cwd } = genScene({
        log: [
          asLogOfDiff({ before: 'pipeline 4 ft' }),
          LOG_ONE_LINE,
          LOG_WRITTEN_FIRST,
        ].join('\n'),
      });
      const plan = runSkill({ args: ['--log', 'ci.log'], cwd });
      const snapOfPlan = getSnap({ cwd });
      const apply = runSkill({
        args: ['--log', 'ci.log', '--mode', 'apply'],
        cwd,
      });
      return { plan, snapOfPlan, apply, snapOfApply: getSnap({ cwd }) };
    });

    when('[t0] it is run with no mode', () => {
      then('it names each change, and writes naught', () => {
        expect(scene.plan.exitCode).toEqual(0);
        expect(scene.plan.stdout).toContain('~ wave when: [t0] report');
        expect(scene.plan.stdout).toContain('~ wave when: [t1] small');
        expect(scene.plan.stdout).toContain('+ wave when: [t2] new');
        expect(scene.snapOfPlan).toEqual(SNAP_BEFORE);
      });
    });
    when('[t1] it is run with --mode apply', () => {
      then('the file reads as jest would have written it', () => {
        expect(scene.apply.exitCode).toEqual(0);
        expect(scene.snapOfApply).toEqual(SNAP_AFTER);
      });
    });
  });

  given('[case2] a diff whose old line is not the one on disk', () => {
    when('[t0] it is run with --mode apply', () => {
      then('it is refused, and no file is written', () => {
        const { cwd } = genScene({
          log: [asLogOfDiff({ before: 'mavericks 9 ft' }), LOG_ONE_LINE].join(
            '\n',
          ),
        });
        const result = runSkill({
          args: ['--log', 'ci.log', '--mode', 'apply'],
          cwd,
        });
        expect(result.exitCode).toEqual(2);
        expect(result.stderr).toContain('✋ ConstraintError');
        expect(result.stderr).toContain('line 3 differs from the disk');
        expect(getSnap({ cwd })).toEqual(SNAP_BEFORE);
      });
    });
  });

  given('[case3] a call with no log', () => {
    when('[t0] it is run', () => {
      then('it is refused, with a call that works', () => {
        const { cwd } = genScene({ log: '' });
        const result = runSkill({ args: [], cwd });
        expect(result.exitCode).toEqual(2);
        expect(result.stderr).toContain('--log .temp/ci.log');
      });
    });
  });
});
