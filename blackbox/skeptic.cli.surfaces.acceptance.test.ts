import { MalfunctionError } from 'helpful-errors';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { given, then, useBeforeAll, useThen, when } from 'test-fns';

import { asDispatcherMetadataMasked } from './.test/asDispatcherMetadataMasked';
import { genTempDirForRhachet } from './.test/genTempDirForRhachet';
import { asChildEnv, invokeShellCommand } from './.test/invokeRouteSkill';

const ASSETS_DIR = path.join(__dirname, '.test/assets/skeptic-instinct');
const CASES_FILE = path.join(
  __dirname,
  '.test/assets/skeptic-cli-surfaces/case=_.input.given.jsonl',
);

/**
 * .what = one cli surface to pin: the command, and the exit code it owes
 * .why = the cases live one per line in a jsonl fixture, so a reviewer reads each input in the
 *        diff, and its output in the snapshot beside it
 */
type SurfaceCase = {
  slug: string;
  cmd: string;
  code: number;
  /** a line the stderr must hold, asserted beside the snapshot; absent where the snap suffices */
  stderrHas?: string;
  /**
   * the raw `[args]` line rhachet's dispatcher prints, asserted whole beside the snapshot, which masks it
   * to `$DISPATCH_ARGS`; the mask hides the bytes from the snap, never from the test
   */
  stderrArgsLine?: string;
  /** a line the stdout must hold, asserted beside the snapshot; absent where the snap suffices */
  stdoutHas?: string;
  /** a text the stdout must not hold, where a leak from a neighbour is the defect */
  stdoutLacks?: string;
  /** a second command whose stdout this one must equal byte for byte; e.g. `-h` against `--help` */
  stdoutSameAs?: string;
  /** a run that says naught: an empty stderr, and a stdout of the dispatcher's header line alone */
  silent?: boolean;
};
const CASES: SurfaceCase[] = fs
  .readFileSync(CASES_FILE, 'utf-8')
  .split('\n')
  .filter((line) => line.trim())
  .map((line) => JSON.parse(line) as SurfaceCase);

/**
 * .what = the success paths that need state the first scene never holds: an instinct trail, a
 *         clone transcript, a torn record
 * .why = a second scene keeps the first scene's walk, and its snapshots, untouched
 */
const CASES_OF_FULL: SurfaceCase[] = [
  {
    slug: 'instinct.cost.tree',
    cmd: 'npx rhx instinct._.cost',
    code: 0,
    stdoutHas: 'asks: 2',
  },
  {
    slug: 'instinct.cost.ask-latest',
    cmd: 'npx rhx instinct._.cost --of ask',
    code: 0,
  },
  {
    slug: 'instinct.cost.ask-at',
    cmd: 'npx rhx instinct._.cost --of ask --at 2026-11-25T10-00-00-000Z.pid101.ask-cold',
    code: 0,
  },
  {
    slug: 'reflect.on.transcripts.all',
    cmd: 'npx rhx reflect.on.transcripts --all',
    code: 0,
    stdoutHas: '11111111-1111-4111-8111-111111111111',
  },
  {
    slug: 'reflect.on.transcripts.default-tree',
    cmd: 'npx rhx reflect.on.transcripts',
    code: 0,
    stdoutHas: 'this tree',
  },
  {
    slug: 'reflect.on.transcripts.limit',
    cmd: 'npx rhx reflect.on.transcripts --all --limit 1',
    code: 0,
    stdoutHas: '1 past the limit',
  },
  {
    slug: 'reflect.on.transcripts.min-prompts-above',
    cmd: 'npx rhx reflect.on.transcripts --all --min-prompts 4',
    code: 0,
  },
  {
    slug: 'reflect.on.transcripts.session-prefix',
    cmd: 'npx rhx reflect.on.transcripts --all --session 11111111',
    code: 0,
    stdoutHas: '11111111-1111-4111-8111-111111111111',
  },
  {
    slug: 'reflect.on.transcripts.session-min-prompts-honored',
    cmd: 'npx rhx reflect.on.transcripts --all --session 11111111 --min-prompts 4',
    code: 0,
    stdoutHas: 'session 11111111',
  },
  {
    slug: 'reflect.on.transcripts.session-absent',
    cmd: 'npx rhx reflect.on.transcripts --all --session nope',
    code: 0,
    stdoutHas: 'session nope*',
  },
  {
    slug: 'skepticism.record.get-torn',
    cmd: 'npx rhx skepticism.record get',
    code: 0,
    stdoutHas: 'torn-case: does not parse',
  },
  {
    slug: 'skepticism.record.get-torn-slug',
    cmd: 'npx rhx skepticism.record get --slug torn-case',
    code: 2,
    stderrHas: 'record "torn-case" does not parse',
  },
  {
    slug: 'skepticism.record.get-slug-beside-torn',
    cmd: 'npx rhx skepticism.record get --slug whole-case',
    code: 0,
    stdoutHas: 'records: 1',
    stdoutLacks: 'torn-case',
  },
];

/**
 * .what = the meter's own fixture trail, and the two asks this suite copies from it
 * .note = a committed file holds no clock stamp, so each dir is named at copy time, ten minutes
 *         apart, oldest first
 */
const DIR_OF_TRAIL_FIXTURE = path.join(
  __dirname,
  '../src/domain.operations/instinct/meter/.test/assets/trail=mixed',
);
const DIR_OF_INSTINCT_TRAIL = '.log/bhrain/instinct';
const ASKS_OF_TRAIL = [
  { slug: 'ask-cold', minutesAfter: 600 },
  { slug: 'ask-warm', minutesAfter: 610 },
].map((ask) => ({
  slug: ask.slug,
  dirName: `${new Date(Date.parse('2026-11-25') + ask.minutesAfter * 60_000)
    .toJSON()
    .replace(/[:.]/g, '-')}.pid101.${ask.slug}`,
}));

/**
 * .what = every ask of the meter's fixture trail, at the offsets its own integration test mints
 * .why = the mixed trail holds every grade and every cache cause across two days; the cost cli
 *        must render each one as the meter grades it, the caveat and the trend included
 */
const ASKS_OF_TRAIL_MIXED = [
  { slug: 'ask-cold', minutesAfter: 600 },
  { slug: 'ask-warm', minutesAfter: 620 },
  { slug: 'ask-skip', minutesAfter: 630 },
  { slug: 'ask-lapsed', minutesAfter: 1980 },
  { slug: 'ask-unknown', minutesAfter: 1990 },
  { slug: 'ask-missed', minutesAfter: 1995 },
].map((ask) => ({
  slug: ask.slug,
  dirName: `${new Date(Date.parse('2026-11-25') + ask.minutesAfter * 60_000)
    .toJSON()
    .replace(/[:.]/g, '-')}.pid101.${ask.slug}`,
}));

/**
 * .what = the dir name a mixed-trail ask was minted under
 */
const asMixedAskDirName = (input: { slug: string }): string =>
  ASKS_OF_TRAIL_MIXED.find((ask) => ask.slug === input.slug)!.dirName;

/**
 * .what = the cost cli over the whole mixed trail: the tree, and one ask of each grade and cause
 */
const CASES_OF_MIXED: SurfaceCase[] = [
  {
    slug: 'instinct.cost.tree-mixed',
    cmd: 'npx rhx instinct._.cost',
    code: 0,
    stdoutHas: 'asks: 6',
  },
  ...['ask-skip', 'ask-unknown', 'ask-lapsed', 'ask-missed'].map((slug) => ({
    slug: `instinct.cost.${slug}`,
    cmd: `npx rhx instinct._.cost --of ask --at ${asMixedAskDirName({ slug })}`,
    code: 0,
  })),
  // last, since it leaves a second link: two repos that declare the skeptic's instincts
  {
    slug: 'instinct.of.get-role-ambiguous',
    cmd: [
      'mkdir -p .agent/repo=other/role=skeptic/briefs/instincts',
      'cp .agent/repo=bhrain/role=skeptic/briefs/instincts/instincts.yml .agent/repo=other/role=skeptic/briefs/instincts/',
      'npx rhx instinct.of --role skeptic get',
    ].join(' && '),
    code: 2,
    stderrHas: 'more than one linked role "skeptic" declares instincts',
  },
];

/**
 * .what = one fake clone session: an obvious placeholder id, and three human prompts
 */
const SESSION_OF_FIXTURE = '11111111-1111-4111-8111-111111111111';
const PROMPTS_OF_FIXTURE = [
  { at: '2026-11-25T09:00:00.000Z', text: 'pave a skill that lists each session' },
  { at: '2026-11-25T09:10:00.000Z', text: 'name the actor beside each row' },
  { at: '2026-11-25T09:20:00.000Z', text: 'show how to resume it' },
];

/**
 * .what = a second fake clone session, a day older, so a limit of one has a session to hide
 */
const SESSION_OF_FIXTURE_OLDER = '22222222-2222-4222-8222-222222222222';
const PROMPTS_OF_FIXTURE_OLDER = [
  { at: '2026-11-24T09:00:00.000Z', text: 'sketch the record shape' },
  { at: '2026-11-24T09:10:00.000Z', text: 'add a torn case' },
  { at: '2026-11-24T09:20:00.000Z', text: 'name the source in the row' },
];

const ANSI_COLOR =new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

/**
 * .what = this package's version, so a surface that names it snaps the same across releases
 */
const VERSION_OF_PACKAGE: string = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'),
).version;

/**
 * .what = one stream of output, with the bytes that vary per run tokenized
 */
const asFramedOutput = (input: { text: string; tempDir: string }): string =>
  asDispatcherMetadataMasked({ text: input.text.replace(ANSI_COLOR, '') })
    .split(`v${VERSION_OF_PACKAGE}`)
    .join('v$VERSION')
    .split(fs.realpathSync(input.tempDir))
    .join('$REPO')
    .split(input.tempDir)
    .join('$REPO')
    .replace(/\d{4}-\d\d-\d\dT[\d:.-]+Z/g, '$STAMP')
    .replace(/\d{4}-\d\d-\d\d/g, '$DATE')
    .replace(/sha256 [0-9a-f]{12}/g, 'sha256 $SHA');

/**
 * .what = acceptance: every caller-visible help, success, and refusal of the skeptic's clis
 * .why = each variant's text is snapped, so a drift in a header, a fix line, or an exit code shows
 *        in the diff (rule.forbid.friction-hazards); a refusal never leaks a stack
 * .note = the cases run in file order, so the toggle cases walk enabled → disabled → del
 */
describe('skeptic.cli.surfaces.acceptance', () => {
  given('[case1] a repo that links the skeptic, the subconscious, and the reflector', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-cli-surfaces',
        clone: ASSETS_DIR,
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      const env = asChildEnv({
        // a human at a terminal: no clone serial, so the breaker gate reads the same here as in ci
        overrides: {
          HOME: home,
          CLAUDE_CONFIG_DIR: undefined,
          RHACHET_CLONE_SERIAL: undefined,
          // where a row finds the preload that makes the brain package read as not installed
          DIR_OF_SURFACES_ASSETS: path.dirname(CASES_FILE),
        },
      });
      const init = await invokeShellCommand({
        cmd: 'npx rhx init --roles skeptic,subconscious,reflector --hooks',
        cwd: tempDir,
        env,
      });
      if (init.code !== 0)
        throw new MalfunctionError(`init failed: ${init.stderr || init.stdout}`, { hint: "run npm run build, then rerun; rhx init must exit 0 in the temp repo" });
      return { tempDir, env };
    });

    CASES.map((thisCase, index) =>
      when(`[t${index}] ${thisCase.slug}`, () => {
        const result = useThen('it runs', async () =>
          invokeShellCommand({
            cmd: thisCase.cmd,
            cwd: scene.tempDir,
            env: scene.env,
          }),
        );

        then(`it exits ${thisCase.code}`, () => {
          expect(result.code).toEqual(thisCase.code);
        });

        then('it leaks no stack', () => {
          expect(result.stderr).not.toContain('    at ');
        });

        if (thisCase.code === 2)
          then('its fault opens a line on the qualified ✋ header', () => {
            const stderr = asFramedOutput({
              text: result.stderr,
              tempDir: scene.tempDir,
            });
            expect(stderr).toMatch(/^✋ ConstraintError: /m);
          });

        if (thisCase.code === 1)
          then('its fault opens a line on the qualified 💥 header', () => {
            const stderr = asFramedOutput({
              text: result.stderr,
              tempDir: scene.tempDir,
            });
            expect(stderr).toMatch(/^💥 MalfunctionError: /m);
          });

        if (thisCase.stderrHas)
          then(`its stderr holds: ${thisCase.stderrHas}`, () => {
            expect(result.stderr).toContain(thisCase.stderrHas);
          });

        if (thisCase.stderrArgsLine)
          then('its raw dispatcher `[args]` line pins which skill ran', () => {
            expect(
              result.stderr
                .replace(ANSI_COLOR, '')
                .split('\n')
                .filter((line) => line.includes('[args]')),
            ).toEqual([thisCase.stderrArgsLine]);
          });

        if (thisCase.stdoutHas)
          then(`its stdout holds: ${thisCase.stdoutHas}`, () => {
            expect(result.stdout).toContain(thisCase.stdoutHas);
          });

        if (thisCase.silent)
          then('it says naught: empty stderr, and a header line alone on stdout', () => {
            expect(result.stderr).toEqual('');
            const lines = asFramedOutput({
              text: result.stdout,
              tempDir: scene.tempDir,
            })
              .split('\n')
              .filter((line) => line.trim());
            expect(lines).toHaveLength(1);
            expect(lines[0]).toMatch(/^🪨 run solid skill /);
          });

        const stdoutSameAs = thisCase.stdoutSameAs;
        if (stdoutSameAs)
          then(`its stdout equals that of: ${stdoutSameAs}`, async () => {
            const peer = await invokeShellCommand({
              cmd: stdoutSameAs,
              cwd: scene.tempDir,
              env: scene.env,
            });
            expect(result.stdout).toEqual(peer.stdout);
          });

        then('its output matches the snapshot', () => {
          expect({
            stdout: asFramedOutput({
              text: result.stdout,
              tempDir: scene.tempDir,
            }),
            stderr: asFramedOutput({
              text: result.stderr,
              tempDir: scene.tempDir,
            }),
          }).toMatchSnapshot();
        });
      }),
    );
  });

  given('[case2] a repo with an instinct trail, clone transcripts, and a torn record', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-cli-surfaces-full',
        clone: ASSETS_DIR,
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      const env = asChildEnv({
        // a human at a terminal: no clone serial, so the breaker gate reads the same here as in ci
        overrides: {
          HOME: home,
          CLAUDE_CONFIG_DIR: undefined,
          RHACHET_CLONE_SERIAL: undefined,
        },
      });
      const init = await invokeShellCommand({
        cmd: 'npx rhx init --roles skeptic,subconscious,reflector --hooks',
        cwd: tempDir,
        env,
      });
      if (init.code !== 0)
        throw new MalfunctionError(`init failed: ${init.stderr || init.stdout}`, { hint: "run npm run build, then rerun; rhx init must exit 0 in the temp repo" });

      // an instinct trail of two asks, each dir minted as genLogDirName would at copy time
      const trail = path.join(tempDir, DIR_OF_INSTINCT_TRAIL);
      ASKS_OF_TRAIL.forEach((ask) =>
        fs.cpSync(
          path.join(DIR_OF_TRAIL_FIXTURE, ask.slug),
          path.join(trail, ask.dirName),
          { recursive: true },
        ),
      );

      // two clone sessions with three human prompts each, under an actor of this repo; the
      // older one ranks second, so `--limit 1` shows the newer and counts one past the limit
      const projects = path.join(
        tempDir,
        '.agent/.actors/actor.via.repo=fixture/brain/.claude/projects/-fixture-repo',
      );
      fs.mkdirSync(projects, { recursive: true });
      for (const session of [
        { id: SESSION_OF_FIXTURE, prompts: PROMPTS_OF_FIXTURE },
        { id: SESSION_OF_FIXTURE_OLDER, prompts: PROMPTS_OF_FIXTURE_OLDER },
      ])
        fs.writeFileSync(
          path.join(projects, `${session.id}.jsonl`),
          session.prompts
            .map((prompt) =>
              JSON.stringify({
                type: 'user',
                timestamp: prompt.at,
                message: { content: prompt.text },
              }),
            )
            .join('\n') + '\n',
        );

      // a whole record beside the torn one, so a `get --slug` of it shows whether the torn one leaks
      const setWhole = await invokeShellCommand({
        cmd: "npx rhx skepticism.record set --slug whole-case --claim 'the fixture holds' --read 'read package.json' --source-path package.json",
        cwd: tempDir,
        env,
      });
      if (setWhole.code !== 0)
        throw new MalfunctionError(`record set failed: ${setWhole.stderr || setWhole.stdout}`, { hint: 'run npm run build, then rerun' });

      // a record written by the skill, then torn, so `get` meets a case file that does not parse
      const set = await invokeShellCommand({
        cmd: "npx rhx skepticism.record set --slug torn-case --claim 'the fixture holds' --read 'read package.json' --source-path package.json",
        cwd: tempDir,
        env,
      });
      if (set.code !== 0)
        throw new MalfunctionError(`record set failed: ${set.stderr || set.stdout}`, { hint: 'run npm run build, then rerun' });
      const dirOfRecords = path.join(tempDir, '.skepticism');
      fs.readdirSync(dirOfRecords)
        .filter((name) => name.includes('torn-case'))
        .forEach((name) =>
          fs.writeFileSync(path.join(dirOfRecords, name), 'torn\n'),
        );
      return { tempDir, env };
    });

    CASES_OF_FULL.map((thisCase, index) =>
      when(`[t${index}] ${thisCase.slug}`, () => {
        const result = useThen('it runs', async () =>
          invokeShellCommand({
            cmd: thisCase.cmd,
            cwd: scene.tempDir,
            env: scene.env,
          }),
        );

        then(`it exits ${thisCase.code}`, () => {
          expect(result.code).toEqual(thisCase.code);
        });

        then('it leaks no stack', () => {
          expect(result.stderr).not.toContain('    at ');
        });

        if (thisCase.stdoutHas)
          then(`its stdout holds: ${thisCase.stdoutHas}`, () => {
            expect(result.stdout).toContain(thisCase.stdoutHas);
          });

        if (thisCase.stdoutLacks)
          then(`its stdout lacks: ${thisCase.stdoutLacks}`, () => {
            expect(result.stdout).not.toContain(thisCase.stdoutLacks);
          });

        if (thisCase.stderrHas)
          then(`its stderr holds: ${thisCase.stderrHas}`, () => {
            expect(result.stderr).toContain(thisCase.stderrHas);
          });

        then('its output matches the snapshot', () => {
          expect({
            stdout: asFramedOutput({
              text: result.stdout,
              tempDir: scene.tempDir,
            }),
            stderr: asFramedOutput({
              text: result.stderr,
              tempDir: scene.tempDir,
            }),
          }).toMatchSnapshot();
        });
      }),
    );
  });

  given('[case3] a repo whose instinct trail holds every grade and cache cause', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-cli-surfaces-mixed',
        clone: ASSETS_DIR,
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      const env = asChildEnv({
        // a human at a terminal: no clone serial, so the breaker gate reads the same here as in ci
        overrides: {
          HOME: home,
          CLAUDE_CONFIG_DIR: undefined,
          RHACHET_CLONE_SERIAL: undefined,
        },
      });
      const init = await invokeShellCommand({
        cmd: 'npx rhx init --roles skeptic,subconscious --hooks',
        cwd: tempDir,
        env,
      });
      if (init.code !== 0)
        throw new MalfunctionError(`init failed: ${init.stderr || init.stdout}`, { hint: 'run npm run build, then rerun; rhx init must exit 0 in the temp repo' });

      // all six asks, each dir minted at copy time; the scratch dir keeps its name, so the meter skips it
      const trail = path.join(tempDir, DIR_OF_INSTINCT_TRAIL);
      ASKS_OF_TRAIL_MIXED.forEach((ask) =>
        fs.cpSync(
          path.join(DIR_OF_TRAIL_FIXTURE, ask.slug),
          path.join(trail, ask.dirName),
          { recursive: true },
        ),
      );
      fs.cpSync(
        path.join(DIR_OF_TRAIL_FIXTURE, 'scratch'),
        path.join(trail, 'scratch'),
        { recursive: true },
      );

      // tear the unknown ask's reply here, as the meter's own test does: a torn json in the
      //   fixture would fail the lint scan
      fs.writeFileSync(
        path.join(trail, asMixedAskDirName({ slug: 'ask-unknown' }), 'output.response.json'),
        '{ "concerns": [',
      );
      return { tempDir, env };
    });

    CASES_OF_MIXED.map((thisCase, index) =>
      when(`[t${index}] ${thisCase.slug}`, () => {
        const result = useThen('it runs', async () =>
          invokeShellCommand({
            cmd: thisCase.cmd,
            cwd: scene.tempDir,
            env: scene.env,
          }),
        );

        then(`it exits ${thisCase.code}`, () => {
          expect(result.code).toEqual(thisCase.code);
        });

        then('it leaks no stack', () => {
          expect(result.stderr).not.toContain('    at ');
        });

        if (thisCase.stdoutHas)
          then(`its stdout holds: ${thisCase.stdoutHas}`, () => {
            expect(result.stdout).toContain(thisCase.stdoutHas);
          });

        then('its output matches the snapshot', () => {
          expect({
            stdout: asFramedOutput({
              text: result.stdout,
              tempDir: scene.tempDir,
            }),
            stderr: asFramedOutput({
              text: result.stderr,
              tempDir: scene.tempDir,
            }),
          }).toMatchSnapshot();
        });
      }),
    );
  });
});
