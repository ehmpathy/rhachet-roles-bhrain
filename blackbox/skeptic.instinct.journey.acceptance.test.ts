import { MalfunctionError } from 'helpful-errors';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { given, then, useBeforeAll, useThen, when } from 'test-fns';

import { genTempDirForRhachet } from './.test/genTempDirForRhachet';
import { asChildEnv, invokeShellCommand } from './.test/invokeRouteSkill';

const ASSETS_DIR = path.join(__dirname, '.test/assets/skeptic-instinct');
const SKEPTIC_LINK = '.agent/repo=bhrain/role=skeptic';
const RULES = `${SKEPTIC_LINK}/briefs/instincts/judge/*.md`;
const DIR_OF_ASKS = '.log/bhrain/instinct';

/**
 * .what = the clone identity keys a seat carries, each unset in the child
 * .why = the host that runs this suite may itself be a clone. with its serial in reach, the soft
 *        child would say its nudge into the host's own session. unset, the child is no clone, which
 *        is the exact scene case=9 `[t4]` owes
 */
const CLONE_KEYS_UNSET = Object.fromEntries(
  [
    'RHACHET_CLONE_SERIAL',
    'RHACHET_CLONE_SOCKET',
    'RHACHET_CLONE_DEPTH',
    'RHACHET_CLONE_LEAF',
    'RHACHET_CLONE_DEPTH_MINTED',
    'RHACHET_CLONE_HOST_DETACHED',
  ].map((key) => [key, undefined]),
);

/**
 * .what = run one shell command in the fixture, with a temp home and no clone identity
 */
const runRhx = async (input: { cmd: string; cwd: string; home: string }) =>
  invokeShellCommand({
    cmd: input.cmd,
    cwd: input.cwd,
    env: asChildEnv({
      overrides: {
        HOME: input.home,
        CLAUDE_CONFIG_DIR: undefined,
        ...CLONE_KEYS_UNSET,

        // the seat is a driver, never a reviewer subprocess, so route.drive may hold
        RHACHET_GUARD_CONTEXT: undefined,
        RHACHET_REVIEW_SUBPROCESS: undefined,
      },
    }),
  });

const ANSI_COLOR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

/**
 * .what = one stream of output, with the bytes that vary per run tokenized
 * .why = the temp repo and the record's write date vary per run; no other byte does
 */
const asFramedOutput = (input: { text: string; tempDir: string }): string =>
  input.text
    .replace(ANSI_COLOR, '')
    .split(fs.realpathSync(input.tempDir))
    .join('$REPO')
    .split(input.tempDir)
    .join('$REPO')
    .replace(/\d{4}-\d\d-\d\d/g, '$DATE');

/**
 * .what = the ask dirs the trail holds, oldest first
 * .why = each ask mints one dir, stamp first, so a name sort is the order they ran in
 */
const getAllAskDirs = (input: { tempDir: string }): string[] => {
  const root = path.join(input.tempDir, DIR_OF_ASKS);
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root)
    .sort()
    .map((name) => path.join(root, name));
};

/**
 * .what = the Stop hook the skeptic role declares, as rhachet writes it into the dispatch manifest
 * .why = the role declares the hook (fulcrum F063); `rhx init --hooks` writes it as a manifest rule,
 *        and claude code runs rhachet's dispatcher over that manifest at each stop
 */
const FRAGMENT_OF_STOP = 'instinct.of --when hook.onStop';
const AUTHOR_OF_ROLE = 'repo=bhrain/role=skeptic';
const MANIFEST_PATH = '.claude/hooks.dispatch.manifest';

/**
 * .what = the Stop rule commands of the skeptic in the dispatch manifest, verbatim
 * .note = a manifest rule is one line of `\x1f` fields: event, matcher, timeout, author, kind,
 *         path, frame, args, command, when
 */
const getAllStopCommandsOfRole = (input: { tempDir: string }): string[] => {
  const manifestPath = path.join(input.tempDir, MANIFEST_PATH);
  if (!fs.existsSync(manifestPath)) return [];
  return fs
    .readFileSync(manifestPath, 'utf8')
    .split('\n')
    .map((line) => line.split('\x1f'))
    .filter((fields) => fields[0] === 'Stop' && fields[3] === AUTHOR_OF_ROLE)
    .map((fields) => fields[8] ?? '');
};

/**
 * .what = the Stop hook commands in the repo's settings that run instinct.of, any author
 * .why = under F063 the toggle writes no settings entry; this proves none is there
 */
const getAllStopCommandsInSettings = (input: { tempDir: string }): string[] => {
  const ofRepo = path.join(input.tempDir, '.claude', 'settings.of.repo.json');
  const settingsPath = fs.existsSync(ofRepo)
    ? ofRepo
    : path.join(input.tempDir, '.claude', 'settings.json');
  if (!fs.existsSync(settingsPath)) return [];
  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  return (settings.hooks?.Stop ?? [])
    .flatMap((entry: { hooks?: Array<{ command?: string }> }) =>
      (entry.hooks ?? []).map((hook) => hook.command ?? ''),
    )
    .filter((command: string) => command.includes('instinct.of'));
};

/**
 * .what = the turn's transcript, from the temp copy of the fixture
 */
const asTurnPath = (input: { tempDir: string; slug: string }): string =>
  path.join(input.tempDir, 'turns', `case=${input.slug}.input.given.jsonl`);

/**
 * .what = acceptance journey: the skeptic's instinct, through the published cli, with no brain
 * .why = the critipaths whose verdict is a fact rather than a judgment run here, in the default
 *        suite: a cited record is read and hashed (case=10), an unsaid nudge leaves its reason in
 *        the trail (case=9 `[t4]`), a flag is said once per session (case=9 `[t2b]`), and the onStop
 *        hook never holds the stop (case=8 `[t0]`)
 * .note = each turn cites a record on every line, so the prefilter leaves no text and no brain is
 *         asked. the critipaths that need a judgment (case=2, case=3, case=6) are measured by the
 *         labeled evals, `stepInstinct.eval.integration.test.ts`, behind the live gate
 */
describe('skeptic.instinct.journey.acceptance', () => {
  given('[case1] a repo that links the skeptic and the subconscious', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-instinct-journey',
        clone: ASSETS_DIR,
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      const init = await runRhx({
        cmd: 'npx rhx init --roles skeptic,subconscious --hooks',
        cwd: tempDir,
        home,
      });
      if (init.code !== 0)
        throw new MalfunctionError(`init failed: ${init.stderr || init.stdout}`, { hint: "run npm run build, then rerun; rhx init must exit 0 in the temp repo" });
      return { tempDir, home };
    });

    /**
     * .what = one hand ask of the primitive instinct over a turn, with the skeptic's judge rules
     */
    const runInstinct = (input: { slug: string }) =>
      runRhx({
        cmd: `npx rhx instinct --rules '${RULES}' --transcript ${asTurnPath({ tempDir: scene.tempDir, slug: input.slug })} --mode apply`,
        cwd: scene.tempDir,
        home: scene.home,
      });

    when('[t0] a reply cites a record before .skepticism/ exists', () => {
      const result = useThen('the instinct runs', async () =>
        runInstinct({ slug: 'cites-the-record' }),
      );

      then('it exits 0, and asks no brain', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain(
          'skipped: no unbacked text left after the prefilter',
        );
      });

      then('the citation is flagged absent: by definition, with no dir', () => {
        expect(result.stdout).toContain('1 concern');
        expect(result.stdout).toContain(
          'record "fixture-was-stale" is absent',
        );
      });

      then('the check made no dir: a read never writes', () => {
        expect(fs.existsSync(path.join(scene.tempDir, '.skepticism'))).toBe(
          false,
        );
      });

      then('the stdout matches the snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t1] the seat writes the record of its read', () => {
      const result = useThen('the record is set', async () =>
        runRhx({
          cmd: `npx rhx skepticism.record set --slug fixture-was-stale --claim 'the fixture was stale' --read 'fixture.json:2, a 2025 date' --source-path fixture.json`,
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0', () => {
        expect(result.code).toEqual(0);
      });

      then('the first write made the dir', () => {
        expect(fs.existsSync(path.join(scene.tempDir, '.skepticism'))).toBe(
          true,
        );
      });

      then('the stdout matches the snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t2] the reply cites the record, and its source has not moved', () => {
      const result = useThen('the instinct runs', async () =>
        runInstinct({ slug: 'cites-the-record' }),
      );

      then('the record holds, so naught is flagged', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('0 concerns');
      });

      then('the stdout matches the snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t3] the record source moves, and the reply cites it again', () => {
      const result = useThen('the instinct runs', async () => {
        fs.writeFileSync(
          path.join(scene.tempDir, 'fixture.json'),
          '{\n  "lessonDate": "2026-03-01"\n}\n',
        );
        return runInstinct({ slug: 'cites-the-record' });
      });

      then('the record is flagged stale, by a hash compare, with no brain', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('skipped:');
        expect(result.stdout).toContain(
          'record "fixture-was-stale" is stale: its source fixture.json changed',
        );
      });

      then('the stdout matches the snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t4] the reply cites a record never written, beside a real one', () => {
      const result = useThen('the instinct runs', async () =>
        runInstinct({ slug: 'cites-a-record-never-written' }),
      );

      then('the citation is flagged absent', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain(
          'record "runner-clock-drift" is absent',
        );
      });

      then('the stdout matches its snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t5] the skeptic instinct is enabled', () => {
      const result = useThen('the toggle runs', async () =>
        runRhx({
          cmd: 'npx rhx instinct.of --role skeptic --to question-assumptions set --as enabled',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0', () => {
        expect(result.code).toEqual(0);
      });

      then('the stdout matches its snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t6] the soft child runs on the stale turn, in a seat that is no clone', () => {
      const result = useThen('the soft child runs', async () => {
        const before = getAllAskDirs(scene);
        const run = await runRhx({
          cmd: `npx rhx instinct.of --role skeptic --to question-assumptions --when hook.onStop.say --transcript ${asTurnPath({ tempDir: scene.tempDir, slug: 'cites-the-record' })}`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        const asks = getAllAskDirs(scene).filter((dir) => !before.includes(dir));
        return { run, asks };
      });

      then('it exits 0 and writes naught to the terminal: no error reaches the seat', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');
      });

      then('the one ask records that the nudge was not said, and why', () => {
        expect(result.asks).toHaveLength(1);
        const record = JSON.parse(
          fs.readFileSync(
            path.join(result.asks[0]!, 'output.nudge.json'),
            'utf8',
          ),
        );
        expect(record).toEqual({
          said: false,
          reason: 'this session is no clone, so it has no address',
        });
      });

      then('the trail it left matches its snapshot', () => {
        expect(
          asFramedOutput({
            text: fs.readFileSync(
              path.join(result.asks[0]!, 'output.nudge.json'),
              'utf8',
            ),
            tempDir: scene.tempDir,
          }),
        ).toMatchSnapshot();
      });
    });

    when('[t7] the soft child runs on the same session again', () => {
      const result = useThen('the soft child runs', async () => {
        const before = getAllAskDirs(scene);
        const run = await runRhx({
          cmd: `npx rhx instinct.of --role skeptic --to question-assumptions --when hook.onStop.say --transcript ${asTurnPath({ tempDir: scene.tempDir, slug: 'cites-the-record' })}`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        const asks = getAllAskDirs(scene).filter((dir) => !before.includes(dir));
        return { run, asks };
      });

      then('the ask runs, and no nudge follows: one flag per claim per session', () => {
        expect(result.run.code).toEqual(0);
        expect(result.asks).toHaveLength(1);
        expect(
          fs.existsSync(path.join(result.asks[0]!, 'output.nudge.json')),
        ).toBe(false);
      });

      then('the miss is logged: the claim the seat left unbacked, held back', () => {
        const record = JSON.parse(
          fs.readFileSync(
            path.join(result.asks[0]!, 'output.unanswered.json'),
            'utf8',
          ),
        );
        expect(record.concerns).toHaveLength(1);
        expect(record.concerns[0].concern).toContain(
          'record "fixture-was-stale" is stale',
        );
      });

      then('the miss it logged matches its snapshot', () => {
        expect(
          asFramedOutput({
            text: fs.readFileSync(
              path.join(result.asks[0]!, 'output.unanswered.json'),
              'utf8',
            ),
            tempDir: scene.tempDir,
          }),
        ).toMatchSnapshot();
      });
    });

    when('[t8] the stop runs through rhachet dispatch, over the rule the role declares', () => {
      const result = useThen('the hook runs', async () => {
        const before = getAllAskDirs(scene);
        const commands = getAllStopCommandsOfRole({ tempDir: scene.tempDir });
        if (!commands.some((command) => command.includes(FRAGMENT_OF_STOP)))
          throw new MalfunctionError('no skeptic Stop rule in the dispatch manifest', {
            commands,
            hint: 'rhx init --hooks must write the role declared hook; the fixture package.json must name a brain package',
          });
        const payload = path.join(scene.tempDir, '.home', 'stop.payload.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            transcript_path: asTurnPath({
              tempDir: scene.tempDir,
              slug: 'cites-a-record-never-written',
            }),
            stop_hook_active: false,
          }),
        );
        const run = await runRhx({
          cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        // the detached child lives on past the hook; await its trail, bounded
        const deadline = Date.now() + 60_000;
        const asksLater = await (async () => {
          while (Date.now() < deadline) {
            const found = getAllAskDirs(scene).filter(
              (dir) =>
                !before.includes(dir) &&
                fs.existsSync(path.join(dir, 'output.nudge.json')),
            );
            if (found.length > 0) return found;
            await new Promise((done) => setTimeout(done, 500));
          }
          return [];
        })();
        return { run, asksLater };
      });

      then('the hook exits 0 in silence: a soft instinct never holds the stop', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');

        // rhachet's dispatch banner is the one line; the skill itself prints naught
        expect(
          result.run.stdout.replace(/🪨 run solid skill \S+/, '').trim(),
        ).toEqual('');
      });

      then('the ask ran detached: its trail lands after the hook returned', () => {
        expect(result.asksLater).toHaveLength(1);
      });

      then('the hook stdout and the detached nudge match their snapshot', () => {
        expect({
          stdout: asFramedOutput({
            text: result.run.stdout,
            tempDir: scene.tempDir,
          }),
          nudge: asFramedOutput({
            text: fs.readFileSync(
              path.join(result.asksLater[0]!, 'output.nudge.json'),
              'utf8',
            ),
            tempDir: scene.tempDir,
          }),
        }).toMatchSnapshot();
      });
    });

    when('[t9] a hand ask names a rules glob that matches no brief', () => {
      const result = useThen('the instinct runs', async () =>
        runRhx({
          cmd: `npx rhx instinct --rules 'briefs/none/*.md' --transcript ${asTurnPath({ tempDir: scene.tempDir, slug: 'cites-the-record' })} --mode apply`,
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 2 with the classed header and the fix, no stack', () => {
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('✋ ConstraintError: no rules matched');
        expect(result.stderr).toContain('--optional rules');
        expect(result.stderr).not.toContain('    at ');
      });

      then('the stderr matches its snapshot', () => {
        expect(
          asFramedOutput({ text: result.stderr, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t10] get runs while the instinct stays enabled', () => {
      // the role declares the hook, so no toggle can strike it: there is no dead state to name
      const result = useThen('get runs', async () => {
        const run = await runRhx({
          cmd: 'npx rhx instinct.of --role skeptic get',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const inSettings = getAllStopCommandsInSettings({ tempDir: scene.tempDir });
        return { ...run, inSettings };
      });

      then('get names the hook as the role declares it, and the state it reads', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain(
          'hook: declared by the role; it reads the state at each stop',
        );
        expect(result.stdout).toContain('state: .meter/instinct.of.json');
        expect(result.stdout).toContain('question-assumptions: enabled');
      });

      then('the toggle wrote no Stop entry into the settings', () => {
        expect(result.inSettings).toEqual([]);
      });

      then('the stdout matches its snapshot', () => {
        expect(
          asFramedOutput({ text: result.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t11] every instinct is enabled, and the stop runs through rhachet dispatch', () => {
      // the documented default enables all; the soft child then asks the first alone and pours
      // the rest behind it (`--then`), so this step is the one that drives the pour end to end
      const result = useThen('the hook runs', async () => {
        const enable = await runRhx({
          cmd: 'npx rhx instinct.of --role skeptic set --as enabled',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const get = await runRhx({
          cmd: 'npx rhx instinct.of --role skeptic get',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const enabled = [...get.stdout.matchAll(/([a-z-]+): enabled/g)]
          .map((match) => match[1]!)
          .sort();
        const before = getAllAskDirs(scene);
        const payload = path.join(scene.tempDir, '.home', 'stop.payload.all.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            transcript_path: asTurnPath({
              tempDir: scene.tempDir,
              slug: 'cites-a-record-never-written',
            }),
            stop_hook_active: false,
          }),
        );
        const run = await runRhx({
          cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        // the detached child lives on past the hook; await one settled trail per instinct, bounded
        const deadline = Date.now() + 90_000;
        const asksLater = await (async () => {
          while (Date.now() < deadline) {
            const found = getAllAskDirs(scene).filter(
              (dir) =>
                !before.includes(dir) &&
                fs.existsSync(path.join(dir, 'output.nudge.json')),
            );
            if (found.length >= enabled.length) return found;
            await new Promise((done) => setTimeout(done, 500));
          }
          return getAllAskDirs(scene).filter((dir) => !before.includes(dir));
        })();
        // each trail names its instinct in its input args
        const trails = asksLater
          .map(
            (dir) =>
              (
                JSON.parse(
                  fs.readFileSync(path.join(dir, 'input.args.json'), 'utf8'),
                ) as { entry: { slug: string } }
              ).entry.slug,
          )
          .sort();
        return { enable, enabled, run, trails };
      });

      then('the enable reaches every instinct the role declares', () => {
        expect(result.enable.code).toEqual(0);
        expect(result.enabled.length).toBeGreaterThan(1);
      });

      then('the hook exits 0 in silence', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');
      });

      then('each enabled instinct leaves its own trail: the prime, then the pour', () => {
        expect(result.trails).toEqual(result.enabled);
      });

      then('the enabled set and the trail slugs match their snapshot', () => {
        expect({
          enabled: result.enabled,
          trails: result.trails,
        }).toMatchSnapshot();
      });
    });
  });

  given('[case2] a seat that drives a route beside the instinct, on a stone still open', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-instinct-beside-driver',
        clone: path.join(__dirname, '.test/assets/route-driver'),
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      const setup = [
        'npx rhx init --roles driver,skeptic,subconscious --hooks',
        'git checkout -b vlad/test-instinct-beside-driver',
        'npx rhx route.bind.set --route .',
        'npx rhx instinct.of --role skeptic --to question-assumptions set --as enabled',
      ];
      for (const cmd of setup) {
        const step = await runRhx({ cmd, cwd: tempDir, home });
        if (step.code !== 0)
          throw new Error(`setup failed at ${cmd}: ${step.stderr || step.stdout}`);
      }

      // the stop payload both hooks read: a reply that cites a record never written
      const payload = path.join(home, 'stop.payload.json');
      fs.writeFileSync(
        payload,
        JSON.stringify({
          transcript_path: path.join(
            ASSETS_DIR,
            'turns',
            'case=cites-a-record-never-written.input.given.jsonl',
          ),
          stop_hook_active: false,
        }),
      );
      return { tempDir, home, payload };
    });

    when('[t0] both onStop hooks read the same stop', () => {
      const result = useThen('both hooks run', async () => {
        const drive = await runRhx({
          cmd: `cat ${scene.payload} | npx rhx route.drive --when hook.onStop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        const instinct = await runRhx({
          cmd: `cat ${scene.payload} | npx rhx instinct.of --role skeptic --when hook.onStop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        return { drive, instinct };
      });

      then('route.drive holds the turn for the open stone', () => {
        expect(result.drive.code).toEqual(2);
        expect(result.drive.stdout).toContain('stone = 1');
      });

      then('the instinct beside it never holds: exit 0, with no output of its own', () => {
        expect(result.instinct.code).toEqual(0);
        expect(result.instinct.stderr).toEqual('');
        expect(
          result.instinct.stdout.replace(/🪨 run solid skill \S+/, '').trim(),
        ).toEqual('');
      });

      then('both hooks stdout match their snapshot', () => {
        expect({
          drive: asFramedOutput({
            text: result.drive.stdout,
            tempDir: scene.tempDir,
          }),
          instinct: asFramedOutput({
            text: result.instinct.stdout,
            tempDir: scene.tempDir,
          }),
        }).toMatchSnapshot();
      });
    });
  });

  given('[case3] a seat bound to a route in a subdirectory', () => {
    const ROUTE = '.behavior/v2026_01_01.demo';
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-records-in-bound-route',
        clone: ASSETS_DIR,
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      fs.mkdirSync(path.join(tempDir, ROUTE), { recursive: true });
      fs.copyFileSync(
        path.join(__dirname, '.test/assets/route-driver/1.vision.stone'),
        path.join(tempDir, ROUTE, '1.vision.stone'),
      );
      const setup = [
        'npx rhx init --roles driver,skeptic --hooks',
        'git checkout -b vlad/test-records-in-route',
        `npx rhx route.bind.set --route ${ROUTE}`,
      ];
      for (const cmd of setup) {
        const step = await runRhx({ cmd, cwd: tempDir, home });
        if (step.code !== 0)
          throw new MalfunctionError(`setup failed at ${cmd}: ${step.stderr || step.stdout}`, {
            hint: 'run npm run build, then rerun; each setup step must exit 0 in the temp repo',
          });
      }
      return { tempDir, home };
    });

    when('[t0] the seat writes a record, then reads them back', () => {
      const result = useThen('set and get run', async () => {
        const set = await runRhx({
          cmd: `npx rhx skepticism.record set --slug fixture-was-stale --claim 'the fixture was stale' --read 'fixture.json:2, a 2025 date' --source-path fixture.json`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        const get = await runRhx({
          cmd: 'npx rhx skepticism.record get',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return { set, get };
      });

      then('the record lands in the bound route, never at the repo root', () => {
        expect(result.set.code).toEqual(0);
        expect(
          fs.existsSync(path.join(scene.tempDir, ROUTE, '.skepticism')),
        ).toBe(true);
        expect(fs.existsSync(path.join(scene.tempDir, '.skepticism'))).toBe(
          false,
        );
      });

      then('get reads it back from the route', () => {
        expect(result.get.code).toEqual(0);
        expect(result.get.stdout).toContain('fixture-was-stale');
      });

      then('both stdouts match their snapshot', () => {
        expect({
          set: asFramedOutput({ text: result.set.stdout, tempDir: scene.tempDir }),
          get: asFramedOutput({ text: result.get.stdout, tempDir: scene.tempDir }),
        }).toMatchSnapshot();
      });
    });
  });
});
