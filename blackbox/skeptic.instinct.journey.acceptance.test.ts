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
const runRhx = async (input: {
  cmd: string;
  cwd: string;
  home: string;

  /**
   * .what = a clone serial to lend the child, when a step needs an address to say into
   * .why = every other step is no clone; a step that proves the say lends a bogus one, which no
   *        LIVE clone answers
   */
  serial?: string;
}) =>
  invokeShellCommand({
    cmd: input.cmd,
    cwd: input.cwd,
    env: asChildEnv({
      overrides: {
        HOME: input.home,
        CLAUDE_CONFIG_DIR: undefined,
        ...CLONE_KEYS_UNSET,
        RHACHET_CLONE_SERIAL: input.serial,

        // the seat is a driver, never a reviewer subprocess, so route.drive may hold
        RHACHET_GUARD_CONTEXT: undefined,
        RHACHET_REVIEW_SUBPROCESS: undefined,

        // a host that is itself a spawned daemon must not lend its marker to a hand-typed `run`
        RHACHET_INSTINCT_DAEMON_SPAWNED: undefined,

        // the daemon the hook spawns inherits this env: a 1 s batch clock, not the 3 min reach
        BHRAIN_INSTINCT_DAEMON_REACH_MS: '1000',
      },
    }),
  });

/**
 * .what = the tail of the daemon's log under the scene's home, or a note that none was written
 * .why = a wait for the daemon's trail that times out must name what the daemon did, else the
 *        failure reads as an empty array with no cause
 */
const getDaemonLogTail = (input: { home: string }): string => {
  const log = path.join(
    input.home,
    '.rhachet/storage/repo=bhrain/role=subconscious/daemon/daemon.log',
  );
  if (!fs.existsSync(log)) return '(no daemon.log: the daemon never wrote a line)';
  return fs.readFileSync(log, 'utf8').split('\n').slice(-30).join('\n');
};

const getDaemonDir = (input: { home: string }): string =>
  path.join(input.home, '.rhachet/storage/repo=bhrain/role=subconscious/daemon');

/**
 * .what = the whole of the daemon's log under the scene's home, or empty before it writes one
 */
const getDaemonLog = (input: { home: string }): string => {
  const log = path.join(getDaemonDir(input), 'daemon.log');
  return fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '';
};

/**
 * .what = the owner records of the daemons this scene holds, each with its pid and last beat
 */
const getAllDaemonOwners = (input: {
  home: string;
}): Array<{ pid: number; heartbeatAt: string }> => {
  const dir = path.join(getDaemonDir(input), 'owners');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map(
      (name) =>
        JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')) as {
          pid: number;
          heartbeatAt: string;
        },
    );
};

const isPidLive = (input: { pid: number }): boolean => {
  try {
    process.kill(input.pid, 0);
    return true;
  } catch {
    return false;
  }
};

/**
 * .what = await a condition on the scene, polled, bounded, or fail loud with the daemon's log
 */
const awaitCondition = async (input: {
  scene: { tempDir: string; home: string };
  what: string;
  waitMs: number;
  check: () => boolean;
}): Promise<void> => {
  const deadline = Date.now() + input.waitMs;
  while (Date.now() < deadline) {
    if (input.check()) return;
    await new Promise((done) => setTimeout(done, 250));
  }
  throw new MalfunctionError(`the scene never reached: ${input.what}`, {
    waitMs: input.waitMs,
    daemonLog: getDaemonLogTail(input.scene),
  });
};

/**
 * .what = await the daemon past one whole tick that began after `since`
 * .why = the daemon beats its owner record at the start of each tick, and a tick runs to its end
 *        before the next begins. so a first beat past `since` opens a tick, and the beat after it
 *        proves that tick ran to its end. a daemon that exits not-owed releases its owner record,
 *        which reads as its last tick run. polled for the condition, never a bare sleep
 */
const awaitDaemonTickPast = async (input: {
  scene: { tempDir: string; home: string };
  since: number;
}): Promise<void> => {
  const state: { first: number | null } = { first: null };
  await awaitCondition({
    scene: input.scene,
    what: 'a whole daemon tick past the last stop',
    waitMs: 30_000,
    check: () => {
      const beats = getAllDaemonOwners(input.scene).map((owner) =>
        Date.parse(owner.heartbeatAt),
      );
      // no owner record means no daemon ran a tick: a pass here would be vacuous, so fail loud
      if (beats.length === 0)
        throw new MalfunctionError(
          'no daemon owner record exists: no tick can be awaited, so a held cursor proves naught',
          { daemonLog: getDaemonLogTail(input.scene) },
        );
      const beat = Math.max(...beats);
      if (state.first === null && beat > input.since) state.first = beat;
      return state.first !== null && beat > state.first;
    },
  });
};

/**
 * .what = stop the daemon a scene's hooks spawned: its session records removed, it exits not-owed
 *         at its next tick
 * .why = a test daemon left alive runs on as an orphan (the ehmpathy daemon's ran 31 h)
 */
const setDaemonStopped = async (input: { tempDir: string; home: string }) => {
  const run = await runRhx({
    cmd: 'npx rhx instinct._.daemon del',
    cwd: input.tempDir,
    home: input.home,
  });
  if (run.code !== 0)
    throw new MalfunctionError('the scene daemon could not be stopped', {
      stderr: run.stderr,
      hint: 'run `rhx instinct._.daemon del` with HOME set to the scene home',
    });
};

/**
 * .what = whether an ask's trail is settled: it holds a response or a skip
 * .why = the trail opens before the brain is called, so a dir alone is an ask still in flight. a
 *        fault is no settle: a step that waits for a verdict or a skip must time out loud, with the
 *        daemon log, on a dead brain, never pass on it
 */
const isAskSettled = (input: { dir: string }): boolean =>
  ['output.response.json', 'output.skipped.json'].some(
    (name) => fs.existsSync(path.join(input.dir, name)),
  );

/**
 * .what = the transcript an ask judged, from its args, or null before the args land
 */
const asAskTranscript = (input: { dir: string }): string | null => {
  const argsPath = path.join(input.dir, 'input.args.json');
  if (!fs.existsSync(argsPath)) return null;
  return (JSON.parse(fs.readFileSync(argsPath, 'utf8')) as { transcript: string })
    .transcript;
};

/**
 * .what = the verdicts the daemon holds for a session, as their outbox file names
 */
const getAllOutboxNames = (input: { home: string; sessionKey: string }): string[] => {
  const dir = path.join(
    input.home,
    '.rhachet/storage/repo=bhrain/role=subconscious/daemon/outbox',
    input.sessionKey,
  );
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).sort();
};

/**
 * .what = every outbox file the daemon holds for any session, as `session/file`
 */
const getAllOutboxNamesOfAny = (input: { home: string }): string[] => {
  const root = path.join(getDaemonDir(input), 'outbox');
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root)
    .sort()
    .flatMap((session) =>
      fs.readdirSync(path.join(root, session)).map((file) => `${session}/${file}`),
    );
};

/**
 * .what = the cursor the daemon's `get` reports for one session: its byte and its state
 */
const getCursorOfSession = (input: {
  text: string;
  session: string;
}): { byte: number; state: string } => {
  const match = new RegExp(
    `${input.session}\\n[\\s\\S]*?cursor: byte (\\d+) \\(([^)]+)\\)`,
  ).exec(input.text);
  if (!match)
    throw new MalfunctionError('get names no cursor for the session', {
      session: input.session,
      text: input.text,
    });
  return { byte: Number(match[1]), state: match[2]! };
};

/**
 * .what = await the trails the daemon writes after the hook returned, bounded, or fail loud
 */
const getAllAskDirsLater = async (input: {
  scene: { tempDir: string; home: string };
  before: string[];
  count: number;
  waitMs: number;

  /**
   * .what = only the trails of asks over this transcript
   * .why = one daemon serves every session of the scene, so an enable in one step makes an
   *        earlier step's session owed too; its trails must not count toward this step
   */
  transcript: string | null;
}): Promise<string[]> => {
  const deadline = Date.now() + input.waitMs;
  while (Date.now() < deadline) {
    const found = getAllAskDirs(input.scene).filter(
      (dir) =>
        !input.before.includes(dir) &&
        isAskSettled({ dir }) &&
        (input.transcript === null ||
          asAskTranscript({ dir }) === input.transcript),
    );
    if (found.length >= input.count) return found;
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new MalfunctionError('the daemon wrote no trail before the deadline', {
    expected: input.count,
    waitMs: input.waitMs,
    daemonLog: getDaemonLogTail(input.scene),
  });
};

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
 * .what = the live daemon `get` tree, with the bytes a run varies tokenized
 * .why = the populated tree is snapped whole; only the home, the pids, the version, the clock
 *        and a duration vary per run, so each is masked and every other byte is pinned
 */
const asDaemonGetFramed = (input: {
  text: string;
  tempDir: string;
  home: string;
}): string =>
  asFramedOutput({ text: input.text, tempDir: input.tempDir })
    .split(fs.realpathSync(input.home))
    .join('$HOME')
    .split(input.home)
    .join('$HOME')
    .replace(/\$DATE[T ][\d:.]+Z?/g, '$AT')
    .replace(/\bpid \d+/g, 'pid $PID')
    .replace(/\bv\d+\.\d+\.\d+(-[\w.]+)?/g, 'v$VERSION')
    .replace(/\b\d+ms\b/g, '$MSms');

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
    afterAll(() => setDaemonStopped(scene));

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

    when('[t6] the enabled instinct is run by hand on the stale turn', () => {
      const result = useThen('the hand run runs', async () => {
        const before = getAllAskDirs(scene);
        const ownersBefore = getAllDaemonOwners(scene);
        const outboxBefore = getAllOutboxNamesOfAny(scene);
        const logBefore = getDaemonLog(scene);
        const run = await runRhx({
          cmd: `npx rhx instinct.of --role skeptic --to question-assumptions --transcript ${asTurnPath({ tempDir: scene.tempDir, slug: 'cites-the-record' })}`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        const asks = getAllAskDirs(scene).filter((dir) => !before.includes(dir));
        return {
          run,
          asks,
          ownersBefore,
          ownersAfter: getAllDaemonOwners(scene),
          outboxBefore,
          outboxAfter: getAllOutboxNamesOfAny(scene),
          logBefore,
          logAfter: getDaemonLog(scene),
        };
      });

      then('it exits 0, and asks once, in-process', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');
        expect(result.asks).toHaveLength(1);
      });

      // the hand run has no session, so it queues no outbox entry and says into no clone: the
      // daemon's own no-clone line (`say.no-clone`, asserted in t8) is the heir of that reason, and
      // a hand run reaches neither it nor any daemon
      then('it spawns no child: no daemon owner, no outbox entry, no daemon log line', () => {
        expect(result.ownersAfter).toEqual(result.ownersBefore);
        expect(result.outboxAfter).toEqual(result.outboxBefore);
        expect(result.logAfter).toEqual(result.logBefore);
      });

      // positive proof: a spawned daemon writes an owner record under `owners/` of the daemon dir
      // and holds a live pid; after the hand run, neither is there
      then('no daemon owner record is on disk, and no owner pid is live', () => {
        expect(getAllDaemonOwners(scene)).toEqual([]);
        expect(getAllDaemonOwners(scene).filter(isPidLive)).toEqual([]);
      });

      then('the verdict prints at once: the stale record is named', () => {
        expect(result.run.stdout).toContain(
          'record "fixture-was-stale" is stale',
        );
      });

      then('the stdout matches its snapshot', () => {
        expect(
          asFramedOutput({ text: result.run.stdout, tempDir: scene.tempDir }),
        ).toMatchSnapshot();
      });
    });

    when('[t7] the hand run asks over the same session again', () => {
      const result = useThen('the hand run runs', async () => {
        const before = getAllAskDirs(scene);
        const outboxBefore = getAllOutboxNamesOfAny(scene);
        const logBefore = getDaemonLog(scene);
        const run = await runRhx({
          cmd: `npx rhx instinct.of --role skeptic --to question-assumptions --transcript ${asTurnPath({ tempDir: scene.tempDir, slug: 'cites-the-record' })}`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        const asks = getAllAskDirs(scene).filter((dir) => !before.includes(dir));
        return {
          run,
          asks,
          outboxBefore,
          outboxAfter: getAllOutboxNamesOfAny(scene),
          logBefore,
          logAfter: getDaemonLog(scene),
        };
      });

      then('the ask runs, and the claim is not said twice: one flag per claim per session', () => {
        expect(result.run.code).toEqual(0);
        expect(result.asks).toHaveLength(1);
        expect(result.run.stdout).not.toContain(
          'record "fixture-was-stale" is stale',
        );
      });

      then('the held claim leaves a positive trace: the outbox and daemon log are unchanged, the miss is in the trail', () => {
        expect(result.outboxAfter).toEqual(result.outboxBefore);
        expect(result.logAfter).toEqual(result.logBefore);
        expect(
          fs.existsSync(path.join(result.asks[0]!, 'output.unanswered.json')),
        ).toBe(true);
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
        // two payloads of one session: a fresh stop, and one the harness already continued
        const asPayload = (input: { slug: string; isActive: boolean }) => {
          const file = path.join(scene.tempDir, '.home', `${input.slug}.payload.json`);
          fs.writeFileSync(
            file,
            JSON.stringify({
              // its own session: the daemon keys each cursor by session, so a later step starts fresh
              session_id: 'journey-t8',
              transcript_path: asTurnPath({
                tempDir: scene.tempDir,
                slug: 'cites-a-record-never-written',
              }),
              stop_hook_active: input.isActive,
            }),
          );
          return file;
        };
        const payloadFresh = asPayload({ slug: 'stop.fresh', isActive: false });
        const payloadActive = asPayload({ slug: 'stop.active', isActive: true });
        const runStop = (input: { payload: string } = { payload: payloadFresh }) =>
          runRhx({
            cmd: `cat ${input.payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
            cwd: scene.tempDir,
            home: scene.home,
          });
        const run = await runStop();

        // the daemon lives on past the hook and judges on its own clock; await its trail, bounded
        const asksLater = await getAllAskDirsLater({
          scene,
          before,
          count: 1,
          waitMs: 60_000,
          transcript: null,
        });

        // the scene has no clone address, so the verdict waits in the outbox for the next stop
        const deadline = Date.now() + 30_000;
        while (
          getAllOutboxNames({ home: scene.home, sessionKey: 'journey-t8' })
            .length === 0 &&
          Date.now() < deadline
        )
          await new Promise((done) => setTimeout(done, 500));
        const outboxHeld = getAllOutboxNames({
          home: scene.home,
          sessionKey: 'journey-t8',
        });

        // a stop the harness already continued only watches: a stop holds at most once per turn
        const runActive = await runStop({ payload: payloadActive });
        const outboxAfterActive = getAllOutboxNames({
          home: scene.home,
          sessionKey: 'journey-t8',
        });

        // the next fresh stop delivers it in one held stop; the stop after that holds no more
        const runDeliver = await runStop();
        const outboxAfter = getAllOutboxNames({
          home: scene.home,
          sessionKey: 'journey-t8',
        });
        const runAfter = await runStop();
        const stoppedAt = Date.now();

        // the operator reads the daemon through the published skill
        const runGet = await runRhx({
          cmd: 'npx rhx instinct._.daemon get',
          cwd: scene.tempDir,
          home: scene.home,
        });

        // and reads the last two lines of its log, the tail the operator asks for by count
        const runGetTail = await runRhx({
          cmd: 'npx rhx instinct._.daemon get --tail 2',
          cwd: scene.tempDir,
          home: scene.home,
        });

        // a `run` typed by hand, its stdout a pipe, carries no spawn marker: it is refused
        const runByHand = await runRhx({
          cmd: 'npx rhx instinct._.daemon run',
          cwd: scene.tempDir,
          home: scene.home,
        });

        // the transcript never grew over four stops; let the daemon run a whole tick past the last
        // of them, then recount: a cursor that held means no ask was made again
        await awaitDaemonTickPast({ scene, since: stoppedAt });
        const transcript = asTurnPath({
          tempDir: scene.tempDir,
          slug: 'cites-a-record-never-written',
        });
        const asksAfterTick = getAllAskDirs(scene).filter(
          (dir) =>
            !before.includes(dir) && asAskTranscript({ dir }) === transcript,
        );
        const runGetAfterTick = await runRhx({
          cmd: 'npx rhx instinct._.daemon get',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return {
          run,
          runByHand,
          asksLater,
          asksAfterTick,
          runGetAfterTick,
          outboxHeld,
          runActive,
          outboxAfterActive,
          runDeliver,
          outboxAfter,
          runAfter,
          runGet,
          runGetTail,
        };
      });

      then('the hook exits 0 in silence: a soft instinct never holds the stop', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');

        // rhachet's dispatch banner is the one line; the skill itself prints naught
        expect(
          result.run.stdout.replace(/🪨 run solid skill \S+/, '').trim(),
        ).toEqual('');
      });

      then('a hand-typed run with a piped stdout is refused, never held open', () => {
        expect(result.runByHand.code).toEqual(2);
        expect(result.runByHand.stderr).toContain(
          'run is the daemon loop the hooks spawn',
        );
      });

      then('the daemon asked after the hook returned: one trail lands', () => {
        expect(result.asksLater).toHaveLength(1);
      });

      then('with no clone address, the verdict waits in the outbox', () => {
        expect(result.outboxHeld).toHaveLength(1);
        expect(result.outboxHeld[0]).toMatch(
          /^skeptic\.question-assumptions\.\d+-\d+\.json$/,
        );
      });

      then('the daemon logs why it never said: no clone, and the verdict waits for the stop', () => {
        expect(getDaemonLog(scene)).toContain(
          'say.no-clone journey-t8 * 1 verdict waits for the stop',
        );
      });

      then('a stop already continued this turn never holds: exit 0, the verdict still waits', () => {
        expect(result.runActive.code).toEqual(0);
        expect(result.runActive.stderr).toEqual('');
        expect(result.outboxAfterActive).toEqual(result.outboxHeld);
      });

      then('the next fresh stop delivers it in one held stop, then clears it', () => {
        expect(result.runDeliver.code).toEqual(2);
        // a soft entry voices only its recorded contradiction: the cited record that is absent
        expect(result.runDeliver.stderr).toContain(
          'record "runner-clock-drift" is absent',
        );
        expect(result.outboxAfter).toEqual([]);
      });

      then('the stop after that holds no more: exit 0 in silence', () => {
        expect(result.runAfter.code).toEqual(0);
        expect(result.runAfter.stderr).toEqual('');
      });

      then('the operator sees the session the daemon watches, via rhx', () => {
        expect(result.runGet.code).toEqual(0);
        expect(result.runGet.stdout).toContain('journey-t8');
      });

      then('the populated daemon tree, with its log tail, matches its snapshot', () => {
        // the real daemon wrote these lines this run; the tail is non-empty, so --tail is seen too
        expect(result.runGet.stdout).toMatch(/└─ log tail \([1-9]\d*\)/);
        expect(
          asDaemonGetFramed({
            text: result.runGet.stdout,
            tempDir: scene.tempDir,
            home: scene.home,
          }),
        ).toMatchSnapshot();
      });

      then('the cursor held across four stops and a whole daemon tick: no ask was made again', () => {
        expect(result.asksAfterTick).toEqual(result.asksLater);
        expect(result.runGetAfterTick.code).toEqual(0);
        expect(result.runGetAfterTick.stdout).toMatch(
          /cursor: byte \d+ \(caught up\)/,
        );
      });

      then('get --tail 2 names two log lines of the live log, and matches its snapshot', () => {
        expect(result.runGetTail.code).toEqual(0);
        expect(result.runGetTail.stdout).toMatch(/└─ log tail \(2\)/);
        expect(
          asDaemonGetFramed({
            text: result.runGetTail.stdout,
            tempDir: scene.tempDir,
            home: scene.home,
          }),
        ).toMatchSnapshot();
      });

      then('the hook stdout and the delivered verdict match their snapshot', () => {
        expect({
          stdout: asFramedOutput({
            text: result.run.stdout,
            tempDir: scene.tempDir,
          }),
          delivered: asFramedOutput({
            text: result.runDeliver.stderr,
            tempDir: scene.tempDir,
          }),
        }).toMatchSnapshot();
      });
    });

    when('[t8b] the seat holds a clone address no live clone answers', () => {
      // the real `rhx clone say` runs, as in `driver.route.reminder.acceptance` case7: the daemon
      // spawn env strips every clone key, so the say runs as no clone, and a bogus address is
      // refused at the reach-state gate with exit 2
      const SESSION = 'journey-t8b';
      const result = useThen('the hook runs, the say fails, the next stop delivers', async () => {
        const before = getAllAskDirs(scene);
        const transcript = asTurnPath({
          tempDir: scene.tempDir,
          slug: 'cites-a-record-never-written.t8b',
        });
        fs.copyFileSync(
          asTurnPath({
            tempDir: scene.tempDir,
            slug: 'cites-a-record-never-written',
          }),
          transcript,
        );
        const payload = path.join(scene.tempDir, '.home', 'stop.payload.t8b.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            session_id: SESSION,
            transcript_path: transcript,
            stop_hook_active: false,
          }),
        );
        const runStop = (input: { serial?: string }) =>
          runRhx({
            cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
            cwd: scene.tempDir,
            home: scene.home,
            serial: input.serial,
          });

        // the press carries the bogus serial, so the session is registered with an address to say into
        const run = await runStop({ serial: 'journey-bogus-clone' });
        await getAllAskDirsLater({
          scene,
          before,
          count: 1,
          waitMs: 60_000,
          transcript,
        });

        // the daemon tries the say, and the real binary refuses it: await the line in the log
        await awaitCondition({
          scene,
          what: 'a say.unreached line for the bogus clone',
          waitMs: 60_000,
          check: () =>
            getDaemonLog(scene)
              .split('\n')
              .some((line) => line.includes(`say.unreached ${SESSION} `)),
        });
        const logLine = getDaemonLog(scene)
          .split('\n')
          .find((line) => line.includes(`say.unreached ${SESSION} `))!;
        const outboxHeld = getAllOutboxNames({
          home: scene.home,
          sessionKey: SESSION,
        });
        const entry = JSON.parse(
          fs.readFileSync(
            path.join(
              getDaemonDir(scene),
              'outbox',
              SESSION,
              outboxHeld[0]!,
            ),
            'utf8',
          ),
        ) as { said: boolean; tries: number; reason?: string };

        // the next stop, with no serial, delivers the verdict the say never landed
        const runDeliver = await runStop({});
        const outboxAfter = getAllOutboxNames({
          home: scene.home,
          sessionKey: SESSION,
        });
        return { run, logLine, outboxHeld, entry, runDeliver, outboxAfter };
      });

      then('the hook exits 0 in silence: the press never holds the stop', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');
      });

      then('the say fails at the reach-state gate, and the failure is logged with the address', () => {
        expect(result.logLine).toContain('say.unreached journey-t8b');
        expect(result.logLine).toContain('@:journey-bogus-clone');
        expect(result.logLine).toContain('not reachable');
      });

      then('the verdict stays in the outbox, unsaid, with the try and its reason recorded', () => {
        expect(result.outboxHeld).toHaveLength(1);
        expect(result.entry.said).toEqual(false);
        expect(result.entry.tries).toBeGreaterThanOrEqual(1);
        expect(result.entry.reason).toContain('@:journey-bogus-clone');
      });

      then('the next onStop delivers it as the fallback: exit 2, the verdict on stderr, the outbox clear', () => {
        expect(result.runDeliver.code).toEqual(2);
        expect(result.runDeliver.stderr).toContain(
          'record "runner-clock-drift" is absent',
        );
        expect(result.outboxAfter).toEqual([]);
      });

      then('the failed say line and the delivered verdict match their snapshot', () => {
        expect({
          logLine: asDaemonGetFramed({
            text: result.logLine,
            tempDir: scene.tempDir,
            home: scene.home,
          }),
          delivered: asFramedOutput({
            text: result.runDeliver.stderr,
            tempDir: scene.tempDir,
          }),
        }).toMatchSnapshot();
      });
    });

    when('[t8c] the transcript grows between two stops', () => {
      // t8 holds a static turn, so a cursor that never advances would pass it too. here the seat
      // says one more line after the first ask, and the daemon must read only the new bytes
      const SESSION = 'journey-t8c';
      const result = useThen('two stops, one growth between', async () => {
        const transcript = asTurnPath({
          tempDir: scene.tempDir,
          slug: 'cites-a-record-never-written.t8c',
        });
        fs.copyFileSync(
          asTurnPath({
            tempDir: scene.tempDir,
            slug: 'cites-a-record-never-written',
          }),
          transcript,
        );
        const payload = path.join(scene.tempDir, '.home', 'stop.payload.t8c.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            session_id: SESSION,
            transcript_path: transcript,
            stop_hook_active: false,
          }),
        );
        const runStop = () =>
          runRhx({
            cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
            cwd: scene.tempDir,
            home: scene.home,
          });
        const runGet = () =>
          runRhx({
            cmd: 'npx rhx instinct._.daemon get',
            cwd: scene.tempDir,
            home: scene.home,
          });

        // the first stop: one ask over the whole turn
        const before = getAllAskDirs(scene);
        await runStop();
        const asksFirst = await getAllAskDirsLater({
          scene,
          before,
          count: 1,
          waitMs: 60_000,
          transcript,
        });
        await awaitDaemonTickPast({ scene, since: Date.now() });
        const cursorFirst = getCursorOfSession({
          text: (await runGet()).stdout,
          session: SESSION,
        });
        const sizeFirst = fs.statSync(transcript).size;

        // the seat says one more line, which cites a record never written; a second stop presses
        fs.appendFileSync(
          transcript,
          `${JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'the retry cap held at three (record: retry-cap-held).' }] } })}\n`,
        );
        const sizeGrown = fs.statSync(transcript).size;
        await runStop();
        const asksSecond = await getAllAskDirsLater({
          scene,
          before: [...before, ...asksFirst],
          count: 1,
          waitMs: 60_000,
          transcript,
        });

        // a whole tick past the second ask: a cursor that held made no ask again
        await awaitDaemonTickPast({ scene, since: Date.now() });
        const asksAll = getAllAskDirs(scene).filter(
          (dir) => !before.includes(dir) && asAskTranscript({ dir }) === transcript,
        );
        const cursorSecond = getCursorOfSession({
          text: (await runGet()).stdout,
          session: SESSION,
        });
        return {
          asksFirst,
          asksSecond,
          asksAll,
          cursorFirst,
          cursorSecond,
          sizeFirst,
          sizeGrown,
          log: getDaemonLog(scene),
        };
      });

      then('the first stop leaves one ask and a cursor at the turn end, caught up', () => {
        expect(result.asksFirst).toHaveLength(1);
        expect(result.cursorFirst).toEqual({
          byte: result.sizeFirst,
          state: 'caught up',
        });
      });

      then('the growth leaves exactly one new ask, over only the new bytes', () => {
        expect(result.asksSecond).toHaveLength(1);
        expect(result.asksAll).toHaveLength(2);
        expect(result.log).toContain(
          `asked ${SESSION} skeptic.question-assumptions ${result.sizeFirst}-${result.sizeGrown},`,
        );
      });

      then('the cursor moved forward to the new end, and reads caught up', () => {
        expect(result.sizeGrown).toBeGreaterThan(result.sizeFirst);
        expect(result.cursorSecond.byte).toBeGreaterThan(
          result.cursorFirst.byte,
        );
        expect(result.cursorSecond).toEqual({
          byte: result.sizeGrown,
          state: 'caught up',
        });
      });

      then('the cursors match their snapshot', () => {
        expect({
          first: result.cursorFirst,
          second: result.cursorSecond,
          asks: result.asksAll.length,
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
        expect(result.stderr).toContain(
          '✋ ConstraintError: instinct: no rules matched',
        );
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
          'hook: declared by the role; it presses the daemon at each stop',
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

    // every assistant line of this turn names its basis, so the prefilter (`stepInstinct.ts`,
    // applied to every ask) leaves no text for an assistant-filtered instinct and no brain is asked,
    // as [t4] shows. the turn's human prompt holds no `?`, so the exchange-filtered instinct, which
    // `requires: question`, skips too. it proves the pour, the cursors, and one trail per instinct,
    // each a skip: never a verdict of a brain, and never a fault
    when('[t11] every instinct is enabled, and the stop runs through rhachet dispatch', () => {
      // the documented default enables all; the daemon then judges each instinct past its own
      // cursor in one tick, so this step is the one that drives the pour end to end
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

        // its own copy of the turn, so its trails part from those the enable owes t8's session
        const transcript = asTurnPath({
          tempDir: scene.tempDir,
          slug: 'cites-a-record-never-written.t11',
        });
        // the human line holds no `?`, so the exchange instinct's `requires: question` prefilter
        // skips it too: no instinct reaches a brain, and every trail must settle as a skip
        const turn = fs.readFileSync(
          asTurnPath({
            tempDir: scene.tempDir,
            slug: 'cites-a-record-never-written',
          }),
          'utf8',
        );
        const turnWithNoQuestion = turn.replace(
          'and the second failure?',
          'and the second failure.',
        );
        if (turnWithNoQuestion === turn)
          throw new MalfunctionError('the fixture human line moved: no `?` to strip', {
            turn,
          });
        fs.writeFileSync(transcript, turnWithNoQuestion);
        const payload = path.join(scene.tempDir, '.home', 'stop.payload.all.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            // a session apart from t8's, so no cursor of t8 holds this turn back
            session_id: 'journey-t11',
            transcript_path: transcript,
            stop_hook_active: false,
          }),
        );
        const run = await runRhx({
          cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        // the daemon judges each enabled instinct past its own cursor; await one trail each, bounded
        const asksLater = await getAllAskDirsLater({
          scene,
          before,
          count: enabled.length,
          waitMs: 90_000,
          transcript,
        });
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
        // how each trail settled, by slug: a fault must never pass for a trail that landed
        const settled = Object.fromEntries(
          asksLater.map((dir) => {
            const slug = (
              JSON.parse(
                fs.readFileSync(path.join(dir, 'input.args.json'), 'utf8'),
              ) as { entry: { slug: string } }
            ).entry.slug;
            const faultPath = path.join(dir, 'output.fault.json');
            const how = fs.existsSync(path.join(dir, 'output.skipped.json'))
              ? 'skipped'
              : fs.existsSync(path.join(dir, 'output.response.json'))
                ? 'response'
                : fs.existsSync(faultPath)
                  ? `fault: ${(JSON.parse(fs.readFileSync(faultPath, 'utf8')) as { headline: string }).headline}`
                  : 'unsettled';
            return [slug, how];
          }),
        );
        return { enable, enabled, run, trails, settled };
      });

      then('the enable reaches every instinct the role declares', () => {
        expect(result.enable.code).toEqual(0);
        expect(result.enabled.length).toBeGreaterThan(1);
      });

      then('the hook exits 0 in silence', () => {
        expect(result.run.code).toEqual(0);
        expect(result.run.stderr).toEqual('');
      });

      then('each enabled instinct leaves its own trail, over this turn alone', () => {
        expect(result.trails).toEqual(result.enabled);
      });

      then('every trail settles as a prefilter skip: no brain is asked, and no fault is admitted', () => {
        // the assistant lines each name a basis, and the human line holds no `?`, so the
        // prefilter leaves no slice for any instinct. one outcome, never a verdict or a fault
        expect(result.settled).toEqual(
          Object.fromEntries(result.enabled.map((slug) => [slug, 'skipped'])),
        );
      });

      then('the enabled set, the trail slugs, and how each settled match their snapshot', () => {
        expect({
          enabled: result.enabled,
          trails: result.trails,
          settled: result.settled,
        }).toMatchSnapshot();
      });
    });

    when('[t12] del runs while a daemon is live', () => {
      const result = useThen('the daemon is live, then del runs', async () => {
        // a fresh session the daemon owes, so it is live when del lands
        const transcript = asTurnPath({
          tempDir: scene.tempDir,
          slug: 'cites-a-record-never-written.t12',
        });
        fs.copyFileSync(
          asTurnPath({
            tempDir: scene.tempDir,
            slug: 'cites-a-record-never-written',
          }),
          transcript,
        );
        const payload = path.join(scene.tempDir, '.home', 'stop.payload.t12.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            session_id: 'journey-t12',
            transcript_path: transcript,
            stop_hook_active: false,
          }),
        );
        await runRhx({
          cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        await awaitCondition({
          scene,
          what: 'a live daemon owner',
          waitMs: 30_000,
          check: () =>
            getAllDaemonOwners(scene).some((owner) => isPidLive(owner)),
        });
        const pids = getAllDaemonOwners(scene)
          .map((owner) => owner.pid)
          .filter((pid) => isPidLive({ pid }));
        const del = await runRhx({
          cmd: 'npx rhx instinct._.daemon del',
          cwd: scene.tempDir,
          home: scene.home,
        });
        // the daemon exits at its next tick, since no seat is left to serve
        await awaitCondition({
          scene,
          what: 'the live daemon exited after del',
          waitMs: 30_000,
          check: () => pids.every((pid) => !isPidLive({ pid })),
        });
        return {
          pids,
          del,
          sessionsKept: fs.existsSync(path.join(getDaemonDir(scene), 'sessions'))
            ? fs.readdirSync(path.join(getDaemonDir(scene), 'sessions'))
            : [],
        };
      });

      then('a daemon was live before del', () => {
        expect(result.pids.length).toBeGreaterThan(0);
      });

      then('del exits 0, and the daemon pid exits, as its seats are gone', () => {
        expect(result.del.code).toEqual(0);
        expect(result.pids.every((pid) => !isPidLive({ pid }))).toBe(true);
        expect(result.sessionsKept).toEqual([]);
      });

      then('the del output matches its snapshot', () => {
        expect(
          asDaemonGetFramed({
            text: result.del.stdout,
            tempDir: scene.tempDir,
            home: scene.home,
          }),
        ).toMatchSnapshot();
      });
    });
  });

  given('[case4] a seat registered, with no live daemon', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'skeptic-instinct-set-alive',
        clone: ASSETS_DIR,
      });
      const home = path.join(tempDir, '.home');
      fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
      fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
      const setup = [
        'npx rhx init --roles skeptic,subconscious --hooks',
        'npx rhx instinct.of --role skeptic --to question-assumptions set --as enabled',
      ];
      for (const cmd of setup) {
        const step = await runRhx({ cmd, cwd: tempDir, home });
        if (step.code !== 0)
          throw new MalfunctionError(`setup failed at ${cmd}: ${step.stderr || step.stdout}`, {
            hint: 'run npm run build, then rerun; each setup step must exit 0',
          });
      }
      return { tempDir, home };
    });
    afterAll(() => setDaemonStopped(scene));

    when('[t0] set --as alive runs, then del', () => {
      const result = useThen('the seat registers, the daemon dies, set --as alive starts one', async () => {
        // a stop registers the seat and spawns a daemon; kill that daemon, so a seat is registered
        // and no daemon is live
        const transcript = asTurnPath({
          tempDir: scene.tempDir,
          slug: 'cites-a-record-never-written',
        });
        const payload = path.join(scene.home, 'stop.payload.alive.json');
        fs.writeFileSync(
          payload,
          JSON.stringify({
            session_id: 'journey-alive',
            transcript_path: transcript,
            stop_hook_active: false,
          }),
        );
        await runRhx({
          cmd: `cat ${payload} | bash node_modules/rhachet/bin/hooks.dispatch.sh ${MANIFEST_PATH} Stop`,
          cwd: scene.tempDir,
          home: scene.home,
        });
        await awaitCondition({
          scene,
          what: 'a live daemon owner from the press',
          waitMs: 30_000,
          check: () =>
            getAllDaemonOwners(scene).some((owner) => isPidLive(owner)),
        });
        const killed = getAllDaemonOwners(scene)
          .map((owner) => owner.pid)
          .filter((pid) => isPidLive({ pid }));
        killed.forEach((pid) => process.kill(pid, 'SIGKILL'));
        await awaitCondition({
          scene,
          what: 'the killed daemon is gone',
          waitMs: 30_000,
          check: () => killed.every((pid) => !isPidLive({ pid })),
        });

        // the owner reads live by its beat, not its pid: a killed owner frees its version only once
        // its last beat is stale (ten missed beats, 30 s), so poll for that
        await awaitCondition({
          scene,
          what: 'the killed owner record reads stale',
          waitMs: 60_000,
          check: () =>
            getAllDaemonOwners(scene).every(
              (owner) => Date.now() - Date.parse(owner.heartbeatAt) > 31_000,
            ),
        });

        const alive = await runRhx({
          cmd: 'npx rhx instinct._.daemon set --as alive',
          cwd: scene.tempDir,
          home: scene.home,
        });
        if (alive.code !== 0)
          throw new MalfunctionError('set --as alive did not exit 0', {
            stdout: alive.stdout,
            stderr: alive.stderr,
          });
        await awaitCondition({
          scene,
          what: `a new live daemon pid after set --as alive (it said: ${alive.stdout.slice(-600)})`,
          waitMs: 30_000,
          check: () =>
            getAllDaemonOwners(scene).some(
              (owner) => isPidLive(owner) && !killed.includes(owner.pid),
            ),
        });
        const started = getAllDaemonOwners(scene)
          .map((owner) => owner.pid)
          .filter((pid) => isPidLive({ pid }) && !killed.includes(pid));

        const del = await runRhx({
          cmd: 'npx rhx instinct._.daemon del',
          cwd: scene.tempDir,
          home: scene.home,
        });
        await awaitCondition({
          scene,
          what: 'the started daemon exited after del',
          waitMs: 30_000,
          check: () => started.every((pid) => !isPidLive({ pid })),
        });
        return { killed, alive, started, del };
      });

      then('set --as alive exits 0, and a daemon is live that was not before', () => {
        expect(result.killed.length).toBeGreaterThan(0);
        expect(result.alive.code).toEqual(0);
        expect(result.started.length).toBeGreaterThan(0);
      });

      then('the set --as alive output matches its snapshot', () => {
        expect(
          asDaemonGetFramed({
            text: result.alive.stdout,
            tempDir: scene.tempDir,
            home: scene.home,
          }),
        ).toMatchSnapshot();
      });

      then('del exits 0, the started pid exits, and the del output matches its snapshot', () => {
        expect(result.del.code).toEqual(0);
        expect(result.started.every((pid) => !isPidLive({ pid }))).toBe(true);
        expect(
          asDaemonGetFramed({
            text: result.del.stdout,
            tempDir: scene.tempDir,
            home: scene.home,
          }),
        ).toMatchSnapshot();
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
          throw new MalfunctionError(
            `setup failed at ${cmd}: ${step.stderr || step.stdout}`,
            {
              hint: 'run npm run build, then rerun; each setup step must exit 0',
            },
          );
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
    afterAll(() => setDaemonStopped(scene));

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
