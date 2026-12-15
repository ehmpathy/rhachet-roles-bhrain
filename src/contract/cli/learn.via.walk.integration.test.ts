import { MalfunctionError } from 'helpful-errors';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { asLearnerRenderStable } from './.test/asLearnerRenderStable';
import { asLearnerRunsStable } from './.test/asLearnerRunsStable';

/**
 * .what = integration clamps for `rhx learn.via.walk due | open | set | get | close` and its hooks
 * .why = a walk is worth its cost only if it fires on time, at rest, and each stop gets a turn of
 *        its own. a brain cannot count its own turns or its own idle time, so a Stop hook and a
 *        prompt hook do it. every refusal here is clamped: the same call that is refused lands
 *        once its guard condition is met, which proves the guard is the cause of the refusal and
 *        not a verb that is broken
 *
 * .note = the real skill shim, in temp git repos that link this package's built cli through
 *         node_modules, so this suite reads a built dist, as ci builds before it
 * .note = state that depends on the clock (a seat that last ran 4h ago) is seeded as files with
 *         past instants
 * .note = ported from the nheuron learner suite. its init.learn.hooks given does not port (the
 *         learner role declares the hooks; `learn.via.walk.hook` turns them on), nor its park
 *         order given (it reads a role this repo does not ship)
 */
const REPO_ROOT: string = path.join(__dirname, '..', '..', '..');
const SHIM: string = path.join(
  REPO_ROOT,
  'src/domain.roles/learner/skills/learn.via.walk.sh',
);
const DIR_WALK = '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk';
const DIR_REFLECT =
  '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.reflect';

const SAYS: Record<string, string> = {
  daydream:
    'I would like to see a fleet where no human types a keystroke for a crew, where every gate opens on merit, and where a new seat is born in a minute and trusted by noon.',
  feel: 'My attention pulls hard toward the red rows at the top of the board, and a weight sits in me about how little room is left for the question of why any of it matters at all.',
  learn: [
    'prevent: a crew sat parked for a day behind a prompt that nobody read, because no check ever fired on silence.',
    'protect: the verb that refuses a second record in one turn kept every answer honest, so keep that design.',
  ].join('\n'),
  zoomout:
    'Across seats and days the same shape returns: work stalls at an edge between two owners, and the cure always lands inside one owner while the edge stays bare for the next crew.',
  zoomin:
    'I opened the oldest closed goal out of idle curiosity, and its check read a file nobody writes any more, which tells me the board counts some work as done that no one could ever verify.',
};
const STOP_KEYS = ['daydream', 'feel', 'learn', 'zoomout', 'zoomin'];

type Run = { stdout: string; stderr: string; status: number | null };
type Scene = { repo: string };

/**
 * .what = a temp git repo that links this package; the walk hooks on unless asked otherwise
 * .why = the shim imports the built cli through node_modules, and a hook is a no-op until its
 *        tree turns the walk on
 */
const genRepo = (input: { slug: string; isOn?: boolean }): Scene => {
  const repo = genTempDir({ slug: input.slug, git: true });
  fs.mkdirSync(path.join(repo, 'node_modules'), { recursive: true });
  fs.symlinkSync(
    REPO_ROOT,
    path.join(repo, 'node_modules', 'rhachet-roles-bhrain'),
  );
  if (input.isOn !== false) {
    fs.mkdirSync(path.join(repo, DIR_WALK), { recursive: true });
    fs.writeFileSync(path.join(repo, DIR_WALK, '.on'), '');
  }
  return { repo };
};

const run = (input: {
  scene: Scene;
  args: string[];
  stdin?: string;
  env?: Record<string, string>;
  pathPrefix?: string;
}): Run => {
  const result = spawnSync('bash', [SHIM, ...input.args], {
    cwd: input.scene.repo,
    env: {
      ...process.env,
      ...input.env,
      ...(input.pathPrefix
        ? { PATH: `${input.pathPrefix}:${process.env.PATH}` }
        : {}),
    },
    input: input.stdin ?? '',
    encoding: 'utf-8',
    timeout: 60_000,
  });
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    status: result.status,
  };
};

/** the hooks, as claude runs them: a json payload on stdin */
const stop = (scene: Scene, pathPrefix?: string): Run =>
  run({
    scene,
    args: ['--when', 'hook.onStop'],
    stdin: JSON.stringify({ hook_event_name: 'Stop', session_id: 'sess-1' }),
    pathPrefix,
  });
const prompt = (scene: Scene): Run =>
  run({
    scene,
    args: ['--when', 'hook.onTalk'],
    stdin: JSON.stringify({
      hook_event_name: 'UserPromptSubmit',
      session_id: 'sess-1',
      prompt: 'tick',
    }),
  });

const due = (scene: Scene, env?: Record<string, string>): Run =>
  run({ scene, args: ['due'], env });
const open = (scene: Scene): Run => run({ scene, args: ['open'] });
const setStop = (scene: Scene, key: string, say?: string): Run =>
  run({ scene, args: ['set', '--stop', key, '--say', say ?? SAYS[key]!] });
const close = (scene: Scene, extra: string[] = []): Run =>
  run({ scene, args: ['close', ...extra] });
const get = (scene: Scene): Run => run({ scene, args: ['get'] });

const minsAgo = (mins: number): string =>
  new Date(Date.now() - mins * 60_000).toJSON();

const writeState = (scene: Scene, name: string, value: unknown): void => {
  fs.mkdirSync(path.join(scene.repo, DIR_WALK), { recursive: true });
  fs.writeFileSync(
    path.join(scene.repo, DIR_WALK, name),
    `${JSON.stringify(value, null, 2)}\n`,
  );
};
const seedActivity = (scene: Scene, activity: Record<string, unknown>): void =>
  writeState(scene, '.activity.json', activity);
const readActivity = (scene: Scene): Record<string, unknown> =>
  JSON.parse(
    fs.readFileSync(path.join(scene.repo, DIR_WALK, '.activity.json'), 'utf8'),
  );
const seedClosedWalk = (scene: Scene, closedMinsAgo: number): void =>
  writeState(scene, 'v2026_01_01.1.json', {
    id: 'v2026_01_01.1',
    openedAt: minsAgo(closedMinsAgo + 5),
    openedTurn: 0,
    lastPromptedAt: minsAgo(closedMinsAgo + 5),
    stops: [],
    stalls: 0,
    captured: null,
    closedAt: minsAgo(closedMinsAgo),
  });
const listWalks = (scene: Scene): string[] => {
  const dir = path.join(scene.repo, DIR_WALK);
  return fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((name) => /^v\d{4}_\d{2}_\d{2}\.\d+\.json$/.test(name))
    : [];
};
const seedReflection = (scene: Scene, closedAt: string | null): void => {
  const dir = path.join(scene.repo, DIR_REFLECT);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'slug.json'),
    JSON.stringify({
      slug: 'slug',
      about: 'a correction to reflect on',
      file: null,
      openedAt: minsAgo(60),
      openedTurn: 0,
      stalls: 0,
      depths: [],
      wides: [],
      closedAt,
    }),
  );
};

/** a seat first seen 4h ago, whose last turn ended `lastStopMins` ago */
const seedOldSeat = (scene: Scene, lastStopMins: number): void =>
  seedActivity(scene, {
    firstSeenAt: minsAgo(240),
    lastStopAt: minsAgo(lastStopMins),
  });

/** record stops from..upto, a Stop hook between each, so each lands in a turn of its own */
const climb = (scene: Scene, upto: number, from = 1): void => {
  Array.from({ length: upto - from + 1 }, (_, index) => from + index).forEach(
    (n) => {
      if (n > 1) stop(scene);
      const result = setStop(scene, STOP_KEYS[n - 1]!);
      if (result.status !== 0)
        throw new MalfunctionError(`setup: climb stop ${n} failed`, {
          stderr: result.stderr,
          hint: 'the setup set refused; rebuild (npm run build) so the suite reads a current dist, then read the stderr',
        });
    },
  );
};

/** a snapshot-stable render: the walk id, its date, and idle figures masked */
const asStable = (text: string): string => asLearnerRenderStable({ text });

describe('learn.via.walk', () => {
  given('[case1] the due test, on time and on idle', () => {
    const repoNone = genRepo({ slug: 'walk-due-none' });
    const repoOld = genRepo({ slug: 'walk-due-old' });
    const repoYoung = genRepo({ slug: 'walk-due-young' });
    const repoBusy = genRepo({ slug: 'walk-due-busy' });
    const repoNoHook = genRepo({ slug: 'walk-due-nohook' });
    const repoPrompt = genRepo({ slug: 'walk-due-prompt' });
    const repoPromptShort = genRepo({ slug: 'walk-due-prompt-short' });
    const repoWalked = genRepo({ slug: 'walk-due-walked' });
    const repoOpen = genRepo({ slug: 'walk-due-open' });
    when(
      '[t0] due is called on seats seeded old, young, busy, prompted, walked, and open',
      () => {
        const s = useBeforeAll(async () => {
          seedOldSeat(repoOld, 30);
          seedActivity(repoYoung, {
            firstSeenAt: minsAgo(120),
            lastStopAt: minsAgo(30),
          });
          seedOldSeat(repoBusy, 2);
          seedActivity(repoNoHook, { firstSeenAt: minsAgo(240) });
          // a prompt recorded after the last Stop: the gap before the turn is the idle read
          seedActivity(repoPrompt, {
            firstSeenAt: minsAgo(240),
            lastStopAt: minsAgo(50),
            promptAt: minsAgo(0),
            idleBeforeMins: 50,
          });
          seedActivity(repoPromptShort, {
            firstSeenAt: minsAgo(240),
            lastStopAt: minsAgo(50),
            promptAt: minsAgo(0),
            idleBeforeMins: 3,
          });
          seedActivity(repoWalked, {
            firstSeenAt: minsAgo(600),
            lastStopAt: minsAgo(30),
          });
          seedClosedWalk(repoWalked, 60);
          seedActivity(repoOpen, {
            firstSeenAt: minsAgo(240),
            lastStopAt: minsAgo(30),
          });
          open(repoOpen);
          return {
            none: due(repoNone),
            old: due(repoOld),
            young: due(repoYoung),
            youngEnv: due(repoYoung, { LEARN_WALK_EVERY_MINS: '30' }),
            busy: due(repoBusy),
            busyEnv: due(repoBusy, { LEARN_WALK_IDLE_MINS: '1' }),
            oldEnvIdle: due(repoOld, { LEARN_WALK_IDLE_MINS: '60' }),
            noHook: due(repoNoHook),
            prompt: due(repoPrompt),
            promptShort: due(repoPromptShort),
            walked: due(repoWalked),
            walkedEnv: due(repoWalked, { LEARN_WALK_EVERY_MINS: '30' }),
            open: due(repoOpen),
            badEnv: due(repoOld, { LEARN_WALK_EVERY_MINS: 'soon' }),
          };
        });

        then(
          'a seat the hooks never saw has no baseline: not due, exit 0',
          () => {
            expect(s.none.status).toEqual(0);
            expect(s.none.stdout).toContain('not due: no baseline');
            expect(s.none.stdout).not.toContain('walk due');
          },
        );
        then(
          '🔴 4h since the first activity and 30m idle: walk due, exit 0',
          () => {
            expect(s.old.status).toEqual(0);
            expect(s.old.stdout).toContain('walk due');
            expect(s.old.stdout).toContain('rhx learn.via.walk open');
          },
        );
        then('the due render matches the snapshot', () => {
          expect(asStable(s.old.stdout)).toMatchSnapshot();
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
        then(
          '🔴 2h since the first activity: not due, and the same seat is due once the interval is 30m',
          () => {
            expect(s.young.stdout).toContain('not due');
            expect(s.young.stdout).toContain('under the 3h');
            expect(s.young.stdout).not.toContain('walk due');
            expect(s.youngEnv.stdout).toContain('walk due');
          },
        );
        then(
          '🔴 4h on but idle only 2m: not due, and due once the idle bar is 1m',
          () => {
            // the seed is 2m back; a loaded box can tick a minute or two before the call
            expect(s.busy.stdout).toMatch(/not due: idle only [2-4]m/);
            expect(s.busy.stdout).not.toContain('walk due');
            expect(s.busyEnv.stdout).toContain('walk due');
          },
        );
        then('🔴 idle 30m under a 60m bar: not due', () => {
          // the seed is 30m back; a loaded box can tick a minute or two before the call
          expect(s.oldEnvIdle.stdout).toMatch(/not due: idle only 3[0-2]m/);
          expect(s.oldEnvIdle.stdout).not.toContain('walk due');
        });
        then(
          'with the hooks on and no turn recorded yet, idle is unknown: not due, wait a turn',
          () => {
            expect(s.noHook.stdout).toContain('idle unknown');
            expect(s.noHook.stdout).toContain('wait a turn');
            expect(s.noHook.stdout).not.toContain('learn.via.walk.hook set on'); // the hooks are on; to name the toggle would mislead
            expect(s.noHook.stdout).not.toContain('walk due');
          },
        );
        then(
          '🔴 a recorded prompt gap rules: 50m idle is due, 3m idle is not, with the same last Stop',
          () => {
            expect(s.prompt.stdout).toContain('walk due');
            expect(s.promptShort.stdout).toContain('not due: idle only 3m');
            expect(s.promptShort.stdout).not.toContain('walk due');
          },
        );
        then(
          '🔴 a walk closed 1h ago holds the next one off, and the same seat is due at a 30m interval',
          () => {
            expect(s.walked.stdout).toContain('not due');
            expect(s.walked.stdout).toContain('since the last walk');
            expect(s.walked.stdout).not.toContain('walk due');
            expect(s.walkedEnv.stdout).toContain('walk due');
          },
        );
        then(
          'an open walk prints `walk open` and its owed stop, never `walk due`',
          () => {
            expect(s.open.status).toEqual(0);
            expect(s.open.stdout).toContain('walk open');
            expect(s.open.stdout).toContain('owed stop 1 of 5, daydream');
            expect(s.open.stdout).not.toContain('walk due');
          },
        );
        then('a bad env value is refused, exit 2', () => {
          expect(s.badEnv.status).toEqual(2);
          expect(s.badEnv.stderr).toContain(
            '✋ ConstraintError: learn.via.walk:',
          );
          expect(s.badEnv.stderr).toContain('LEARN_WALK_EVERY_MINS');
        });
      },
    );
  });

  given('[case2] the stops, one per turn', () => {
    const scene = genRepo({ slug: 'walk-stops' });
    when(
      '[t0] a walk is opened, and stops are set, refused, and hooked',
      () => {
        const s = useBeforeAll(async () => {
          const noWalk = setStop(scene, 'daydream');
          const opened = open(scene);
          const reopened = open(scene);
          const thin = setStop(scene, 'daydream', 'I want a calm fleet.');
          const badStop = run({
            scene,
            args: ['set', '--stop', 'nap', '--say', SAYS.daydream!],
          });
          const outOfOrder = setStop(scene, 'zoomout');
          const d = setStop(scene, 'daydream');
          const feelSameTurn = setStop(scene, 'feel');
          const afterRefusal = get(scene);
          const hook = stop(scene);
          const repeat = setStop(
            scene,
            'feel',
            SAYS.daydream!.replace(
              'I would like to see',
              'I would love to see',
            ),
          );
          const f = setStop(scene, 'feel');
          const dAgain = setStop(scene, 'daydream');
          return {
            noWalk,
            opened,
            reopened,
            thin,
            badStop,
            outOfOrder,
            d,
            feelSameTurn,
            afterRefusal,
            hook,
            repeat,
            f,
            dAgain,
          };
        });

        then('set with no open walk is refused and says how to open', () => {
          expect(s.noWalk.status).toEqual(2);
          expect(s.noWalk.stderr).toContain('rhx learn.via.walk open');
        });
        then(
          'open prints the five stops and the first command; a second open is a findsert',
          () => {
            expect(s.opened.status).toEqual(0);
            expect(s.opened.stdout).toContain('5 stops');
            expect(s.opened.stdout).toContain('stop 1 of 5, daydream');
            expect(s.opened.stdout).toContain(
              "rhx learn.via.walk set --stop daydream --say '<text>'",
            );
            expect(s.reopened.status).toEqual(0);
            expect(s.reopened.stdout).toContain('already open');
          },
        );
        then('the open render matches the snapshot', () => {
          expect(asStable(s.opened.stdout)).toMatchSnapshot();
        });
        then('🔴 a thin --say is refused, naught recorded', () => {
          expect(s.thin.status).toEqual(2);
          expect(s.thin.stderr).toContain('--say is thin');
        });
        then(
          'an unknown stop and an out-of-order stop are refused; the order is named',
          () => {
            expect(s.badStop.status).toEqual(2);
            expect(s.badStop.stderr).toContain(
              '--stop takes daydream | feel | learn | zoomout | zoomin',
            );
            expect(s.outOfOrder.status).toEqual(2);
            expect(s.outOfOrder.stderr).toContain('out of order');
            expect(s.outOfOrder.stderr).toContain(
              "fix: rhx learn.via.walk set --stop daydream --say '<text>'",
            );
            expect(s.outOfOrder.stderr).toContain('owed: daydream');
          },
        );
        then(
          '🔴 stop 1 lands, and stop 2 in the same turn is refused with the turn edge named',
          () => {
            expect(s.d.status).toEqual(0);
            expect(s.feelSameTurn.status).toEqual(2);
            expect(s.feelSameTurn.stderr).toContain(
              "stop 'daydream' was recorded in this turn",
            );
            expect(s.feelSameTurn.stderr).toContain(
              'the Stop hook opens the next one',
            );
          },
        );
        then('the same-turn refusal matches the snapshot', () => {
          expect(s.feelSameTurn.stderr).toMatchSnapshot();
        });
        then('the refused sets recorded naught', () => {
          expect(s.afterRefusal.stdout).toContain('stops 1/5');
        });
        then('🔴 the Stop hook blocks with the feel stop as the reason', () => {
          expect(s.hook.status).toEqual(2);
          expect(s.hook.stderr).toContain('stop 2 of 5, feel');
          expect(s.hook.stderr).toContain('what do you notice in yourself');
        });
        then(
          '🔴 a say that repeats an earlier stop in near the same words is refused',
          () => {
            expect(s.repeat.status).toEqual(2);
            expect(s.repeat.stderr).toContain('repeats the daydream stop');
          },
        );
        then(
          'the same feel call lands once the hook has moved the turn, and a recorded stop is append-only',
          () => {
            expect(s.f.status).toEqual(0);
            expect(s.dAgain.status).toEqual(2);
            expect(s.dAgain.stderr).toContain('already recorded');
            expect(s.dAgain.stderr).toContain(
              'fix: see what is owed: rhx learn.via.walk get',
            );
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case3] the learn stop owes a tag per item', () => {
    const scene = genRepo({ slug: 'walk-learn' });
    when(
      '[t0] the learn stop is set with untagged, repair, thin, and bracket items',
      () => {
        const s = useBeforeAll(async () => {
          open(scene);
          climb(scene, 2);
          stop(scene);
          const untagged = setStop(
            scene,
            'learn',
            'The crew was slow because the prompt sat unread for a whole day.\nprotect: the refusal on a second record in one turn kept each answer honest and fresh.',
          );
          const repair = setStop(
            scene,
            'learn',
            'repair: the crew was slow because the prompt sat unread for a whole day with no check at all.',
          );
          const thinItem = setStop(
            scene,
            'learn',
            'prevent: slow crews.\nprotect: the refusal on a second record in one turn kept each answer honest and fresh.',
          );
          const bracket = setStop(
            scene,
            'learn',
            '[prevent] the crew sat parked a day behind a prompt that no check ever read aloud.; [protect] the refusal on a second record per turn kept each answer honest.',
          );
          return { untagged, repair, thinItem, bracket, view: get(scene) };
        });
        then(
          '🔴 an item with no tag is refused, and the tags are named',
          () => {
            expect(s.untagged.status).toEqual(2);
            expect(s.untagged.stderr).toContain('learn item is untagged');
            expect(s.untagged.stderr).toContain('`prevent:`');
            expect(s.untagged.stderr).toContain('`protect:`');
          },
        );
        then('🔴 the old `repair:` tag is not a tag', () => {
          expect(s.repair.status).toEqual(2);
          expect(s.repair.stderr).toContain('learn item is untagged');
        });
        then('🔴 a thin tagged item is refused', () => {
          expect(s.thinItem.status).toEqual(2);
          expect(s.thinItem.stderr).toContain('is thin');
        });
        then(
          'three refused sets spent no turn: the bracket form of both tags lands in that same turn',
          () => {
            expect(s.bracket.status).toEqual(0);
            expect(s.view.stdout).toContain('stops 3/5');
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case4] close', () => {
    const scene = genRepo({ slug: 'walk-close' });
    when('[t0] a walk is closed early, closed whole, and closed again', () => {
      const s = useBeforeAll(async () => {
        seedOldSeat(scene, 30);
        const dueBefore = due(scene);
        const closeNoWalk = close(scene);
        open(scene);
        climb(scene, 4);
        const closeAtFour = close(scene);
        stop(scene);
        const whole = setStop(scene, 'zoomin');
        const file = path.join(scene.repo, DIR_WALK, 'journal.md');
        fs.writeFileSync(file, '# my walks\n\nearlier text\n');
        const closed = close(scene, ['--captured', 'goal: fleet-edge-owners']);
        const again = close(scene);
        const dueAfter = due(scene);
        const afterStop = stop(scene);
        return {
          dueBefore,
          closeNoWalk,
          closeAtFour,
          whole,
          closed,
          again,
          dueAfter,
          afterStop,
          text: fs.readFileSync(file, 'utf8'),
          view: get(scene),
        };
      });
      then('before the walk, the seat is due', () => {
        expect(s.dueBefore.stdout).toContain('walk due');
      });
      then('close with no open walk is refused', () => {
        expect(s.closeNoWalk.status).toEqual(2);
      });
      then(
        '🔴 close with a stop absent is refused, and names the stop owed',
        () => {
          expect(s.closeAtFour.status).toEqual(2);
          expect(s.closeAtFour.stderr).toContain('incomplete');
          expect(s.closeAtFour.stderr).toContain('zoomin');
        },
      );
      then(
        '🔴 the fifth stop names the close call, so no seat must guess it',
        () => {
          expect(s.whole.status).toEqual(0);
          // the close is named by asWalkOwedStep, the one source get and open read too
          expect(s.whole.stdout).toContain('owed: close');
          expect(s.whole.stdout).toContain('ask: the walk is whole. close it');
          expect(s.whole.stdout).toContain(
            "run: rhx learn.via.walk close [--captured '<what you captured>'] [--file <journal md>]",
          );
        },
      );
      then(
        'a whole walk closes: its section lands after the earlier text, read back, with the items tagged',
        () => {
          expect(s.closed.status).toEqual(0);
          expect(s.closed.stdout).toContain('read back');
          expect(s.text).toContain('earlier text');
          expect(s.text).toMatch(
            /<!-- learn\.via\.walk:v\d{4}_\d{2}_\d{2}\.\d+:[0-9a-f]{8} -->/,
          );
          expect(s.text).toContain('### zoom in');
          expect(s.text).not.toContain('### zoomin');
          expect(s.text).toContain('- prevent: a crew sat parked for a day');
          expect(s.text).toContain(
            '- protect: the verb that refuses a second record',
          );
          expect(s.text).toContain('- captured: goal: fleet-edge-owners');
          expect(s.text.match(/learn\.via\.walk:/g)?.length).toEqual(1);
        },
      );
      then('the section carries dates only, never a clock time', () => {
        expect(s.text).toMatch(
          /- opened: \d{4}-\d{2}-\d{2} · closed: \d{4}-\d{2}-\d{2}\n/,
        );
        expect(s.text).not.toMatch(/\d{2}:\d{2}:\d{2}/);
      });
      then(
        'close prints how to capture an act: a goal, a brief, a dream',
        () => {
          expect(s.closed.stdout).toContain('rhx goal.memory.set');
          expect(s.closed.stdout).toContain('/briefs/rule.');
          expect(s.closed.stdout).toContain('.dream/v<date>');
        },
      );
      then('a second close is refused', () => {
        expect(s.again.status).toEqual(2);
      });
      then(
        '🔴 after the walk the same seat is not due, and the Stop hook is silent',
        () => {
          expect(s.dueAfter.stdout).toContain('not due');
          expect(s.dueAfter.stdout).not.toContain('walk due');
          expect(s.afterStop.stdout).toEqual('');
          expect(s.view.stdout).toContain('state = closed');
        },
      );
      then('every render of the case matches the snapshot', () => {
        expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
      });
    });
  });

  given('[case5] the prompt hook records the idle gap', () => {
    const repoHand = genRepo({ slug: 'walk-prompt-hand' });
    const repoSeen = genRepo({ slug: 'walk-prompt-seen' });
    when('[t0] the prompt hook is called by hand and with a payload', () => {
      const s = useBeforeAll(async () => {
        const byHand = run({
          scene: repoHand,
          args: ['--when', 'hook.onTalk'],
        });
        seedActivity(repoSeen, { lastStopAt: minsAgo(40) });
        const hooked = prompt(repoSeen);
        return { byHand, hooked, activity: readActivity(repoSeen) };
      });
      then('🔴 a call by hand, with no hook payload, moves naught', () => {
        expect(s.byHand.status).toEqual(0);
        expect(
          fs.existsSync(path.join(repoHand.repo, DIR_WALK, '.activity.json')),
        ).toEqual(false);
      });
      then(
        'the hook prints naught, since its stdout would enter the context',
        () => {
          expect(s.hooked.status).toEqual(0);
          expect(s.hooked.stdout).toEqual('');
        },
      );
      then(
        'it records the gap since the last Stop, the prompt time, and the first activity seen',
        () => {
          expect(Number(s.activity.idleBeforeMins)).toBeGreaterThan(39.5);
          expect(Number(s.activity.idleBeforeMins)).toBeLessThan(41);
          expect(typeof s.activity.promptAt).toEqual('string');
          expect(typeof s.activity.firstSeenAt).toEqual('string');
        },
      );
      then('every render of the case matches the snapshot', () => {
        expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
      });
    });
  });

  given('[case6] the Stop hook opens a walk when due', () => {
    const repoDue = genRepo({ slug: 'walk-hook-due' });
    const repoBusy = genRepo({ slug: 'walk-hook-busy' });
    const repoYoung = genRepo({ slug: 'walk-hook-young' });
    const repoNoPrompt = genRepo({ slug: 'walk-hook-noprompt' });
    const repoNone = genRepo({ slug: 'walk-hook-none' });
    const repoHand = genRepo({ slug: 'walk-hook-hand' });
    when(
      '[t0] the stop hook is called on seats that are due, busy, young, unprompted, new, and by hand',
      () => {
        const s = useBeforeAll(async () => {
          // due: 4h since first seen, woke after 45m idle
          seedOldSeat(repoDue, 45);
          prompt(repoDue);
          const opened = stop(repoDue);
          const walksAfterOpen = listWalks(repoDue);
          const dueView = due(repoDue);
          // busy: woke after only 2m idle
          seedOldSeat(repoBusy, 2);
          prompt(repoBusy);
          const busy = stop(repoBusy);
          // young: woke after idle, but the baseline is 2h old
          seedActivity(repoYoung, {
            firstSeenAt: minsAgo(120),
            lastStopAt: minsAgo(45),
          });
          prompt(repoYoung);
          const young = stop(repoYoung);
          // no prompt recorded: the hook never guesses idle, though `due` by hand would say due
          seedOldSeat(repoNoPrompt, 45);
          const noPrompt = stop(repoNoPrompt);
          seedOldSeat(repoNoPrompt, 45);
          const noPromptByHand = due(repoNoPrompt);
          const none = stop(repoNone);
          const byHand = run({
            scene: repoHand,
            args: ['--when', 'hook.onStop'],
          });
          return {
            opened,
            walksAfterOpen,
            dueView,
            busy,
            walksBusy: listWalks(repoBusy),
            young,
            noPrompt,
            noPromptByHand,
            none,
            byHand,
            activityNone: fs.existsSync(
              path.join(repoNone.repo, DIR_WALK, '.activity.json'),
            ),
            turnHand: fs.existsSync(
              path.join(repoHand.repo, DIR_WALK, '.turn.json'),
            ),
          };
        });

        then(
          '🔴 due and woke from idle: the Stop hook blocks once, with the five stops and the first question',
          () => {
            expect(s.opened.status).toEqual(2);
            const reason = s.opened.stderr;
            expect(reason).toContain('a walk is due');
            // one level of parentheses at most: the why already wraps its idle source
            expect(reason).not.toMatch(/\([^()]*\([^()]*\)[^()]*\)/);
            expect(reason).toContain('1. daydream');
            expect(reason).toContain('5. zoom in');
            expect(reason).toContain('stop 1 of 5, daydream');
            expect(reason).toContain(
              "rhx learn.via.walk set --stop daydream --say '<text>'",
            );
            expect(reason).toContain('rhx goal.memory.set');
            expect(s.walksAfterOpen.length).toEqual(1);
            expect(s.dueView.stdout).toContain('walk open');
          },
        );
        then(
          '🔴 woke after only 2m idle: the hook is silent and opens no walk',
          () => {
            expect(s.busy.status).toEqual(0);
            expect(s.busy.stdout).toEqual('');
            expect(s.walksBusy).toEqual([]);
          },
        );
        then('🔴 woke from idle but the baseline is 2h old: silent', () => {
          expect(s.young.stdout).toEqual('');
        });
        then(
          '🔴 with no prompt recorded the hook never guesses idle: silent, though `due` by hand says due',
          () => {
            expect(s.noPrompt.stdout).toEqual('');
            expect(s.noPromptByHand.stdout).toContain('walk due');
          },
        );
        then(
          'the hook still records the Stop on a seat the hooks never saw, and is silent',
          () => {
            expect(s.none.status).toEqual(0);
            expect(s.none.stdout).toEqual('');
            expect(s.activityNone).toEqual(true);
          },
        );
        then('🔴 a call by hand, with no hook payload, moves naught', () => {
          expect(s.byHand.status).toEqual(0);
          expect(s.byHand.stdout).toEqual('');
          expect(s.turnHand).toEqual(false);
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given(
    '[case7] a walk open: serve each next stop, lift on a stall, defer to a reflection, re-arm',
    () => {
      const scene = genRepo({ slug: 'walk-serve' });
      const repoReflect = genRepo({ slug: 'walk-reflect' });
      const repoRearm = genRepo({ slug: 'walk-rearm' });
      const repoHold = genRepo({ slug: 'walk-hold' });
      when(
        '[t0] the stop hook is called on an open walk, a reflection, and lifted walks',
        () => {
          const s = useBeforeAll(async () => {
            seedOldSeat(scene, 45);
            prompt(scene);
            const opened = stop(scene); // block 1 (the walk opens)
            const second = stop(scene); // block 2: the last hold, and it says so
            const lifted = stop(scene); // stalls 3: lifted, silent
            const liftedAgain = stop(scene); // stalls 4: still silent
            const rec = setStop(scene, 'daydream');
            const afterRecord = stop(scene);
            const recFeel = setStop(scene, 'feel');
            const afterFeel = stop(scene);

            // an open reflection outranks the walk
            seedOldSeat(repoReflect, 45);
            seedReflection(repoReflect, null);
            prompt(repoReflect);
            const underReflect = stop(repoReflect);
            seedReflection(repoReflect, minsAgo(1));
            // the seat wakes again after an idle gap, with the reflection closed
            seedOldSeat(repoReflect, 45);
            prompt(repoReflect);
            const afterReflect = stop(repoReflect);

            // a lifted walk re-arms after a full interval and a fresh idle wake
            const stalled = (promptedMinsAgo: number) => ({
              id: 'v2026_01_01.1',
              openedAt: minsAgo(promptedMinsAgo),
              openedTurn: 0,
              lastPromptedAt: minsAgo(promptedMinsAgo),
              stalls: 3,
              stops: [],
              captured: null,
              closedAt: null,
            });
            seedOldSeat(repoRearm, 45);
            writeState(repoRearm, 'v2026_01_01.1.json', stalled(240));
            prompt(repoRearm);
            const rearmed = stop(repoRearm);
            seedOldSeat(repoHold, 45);
            writeState(repoHold, 'v2026_01_01.1.json', stalled(30));
            prompt(repoHold);
            const held = stop(repoHold);
            return {
              opened,
              second,
              lifted,
              liftedAgain,
              rec,
              afterRecord,
              recFeel,
              afterFeel,
              underReflect,
              afterReflect,
              walksReflect: listWalks(repoReflect),
              rearmed,
              held,
            };
          });

          then(
            '🔴 a stop with no record is blocked twice in all, then lifted so a stuck walk never traps the seat',
            () => {
              expect(s.opened.status).toEqual(2);
              expect(s.second.status).toEqual(2);
              expect(s.second.stderr).toContain('stop 1 of 5, daydream');
            },
          );
          then(
            '🔴 the lift is loud once: the second hold says it is the last and how to resume, then silence',
            () => {
              expect(s.opened.stderr).toContain(
                'this block lifts after 2 stops',
              );
              expect(s.second.stderr).toContain('this is the last hold');
              expect(s.second.stderr).toContain('the next stop passes');
              expect(s.second.stderr).toContain('rhx learn.via.walk get');
              expect(s.lifted.status).toEqual(0);
              expect(s.lifted.stdout).toEqual('');
              expect(s.lifted.stderr).toEqual('');
              expect(s.liftedAgain.status).toEqual(0);
              expect(s.liftedAgain.stdout).toEqual('');
              expect(s.liftedAgain.stderr).toEqual('');
            },
          );
          then(
            'a record after a lift resets it: the next stops serve feel, then learn',
            () => {
              expect(s.rec.status).toEqual(0);
              expect(s.afterRecord.stderr).toContain('stop 2 of 5, feel');
              expect(s.recFeel.status).toEqual(0);
              expect(s.afterFeel.stderr).toContain('stop 3 of 5, learn');
              expect(s.afterFeel.stderr).toContain('prevent:');
            },
          );
          then(
            '🔴 an open reflection keeps the walk hook silent, and the walk opens once it is closed',
            () => {
              expect(s.underReflect.status).toEqual(0);
              expect(s.underReflect.stderr).toEqual('');
              expect(s.walksReflect.length).toEqual(1);
              expect(s.afterReflect.stderr).toContain('a walk is due');
            },
          );
          then(
            '🔴 a lifted walk re-arms after 4h and a fresh idle wake',
            () => {
              expect(s.rearmed.stderr).toContain('stop 1 of 5, daydream');
            },
          );
          then('🔴 a lifted walk prompted 30m ago stays lifted', () => {
            expect(s.held.status).toEqual(0);
            expect(s.held.stderr).toEqual('');
          });
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given('[case8] an unknown flag, verb, or hook event, and --help', () => {
    const scene = genRepo({ slug: 'walk-args' });
    when(
      '[t0] bad flags, verbs, and hook events are passed, and help is read',
      () => {
        const s = useBeforeAll(async () => ({
          badFlag: run({ scene, args: ['open', '--bogus', 'x'] }),
          badVerb: run({ scene, args: ['nuke'] }),
          noVerb: run({ scene, args: [] }),
          badWhen: run({ scene, args: ['--when', 'hook.onTool'] }),
          extraArg: run({ scene, args: ['due', 'now'] }),
          noValue: run({ scene, args: ['set', '--stop'] }),
          help: run({ scene, args: ['--help'] }),
          helpShort: run({ scene, args: ['-h'] }),
          stopTwice: run({
            scene,
            args: ['set', '--stop', 'feel', '--stop', 'learn'],
          }),
        }));
        then('-h is the same usage as --help', () => {
          expect(s.helpShort.status).toEqual(0);
          expect(s.helpShort.stdout).toEqual(s.help.stdout);
        });
        then('🔴 a flag given twice is refused, and names the fix', () => {
          expect(s.stopTwice.status).toEqual(2);
          expect(s.stopTwice.stderr).toContain(
            '--stop is given more than once',
          );
          expect(s.stopTwice.stderr).toContain('fix: pass --stop once');
        });
        then('each is refused, exit 2, and names its fix', () => {
          [
            s.badFlag,
            s.badVerb,
            s.noVerb,
            s.badWhen,
            s.extraArg,
            s.noValue,
          ].forEach((refused) => {
            expect(refused.status).toEqual(2);
            expect(refused.stderr).toContain(
              '✋ ConstraintError: learn.via.walk:',
            );
          });
          expect(s.noValue.stderr).toContain("pass it as --stop '<value>'");
          expect(s.extraArg.stderr).toContain('rhx learn.via.walk --help');
        });
        then(
          '--help documents the verbs, the idle signal, the turn, the toggle, and the cron line',
          () => {
            expect(s.help.status).toEqual(0);
            expect(s.help.stdout).toContain('rhx learn.via.walk due');
            expect(s.help.stdout).toContain('the idle signal:');
            expect(s.help.stdout).toContain('the turn, and one stop per turn:');
            expect(s.help.stdout).toContain('set refuses');
            expect(s.help.stdout).toContain('rhx learn.via.walk.hook set on');
            expect(s.help.stdout).toContain('LEARN_WALK_EVERY_MINS=180');
            expect(s.help.stdout).toContain('LEARN_WALK_IDLE_MINS=10');
            expect(s.help.stdout).toContain('session crons');
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case9] the walk hooks off, as they ship', () => {
    const scene = genRepo({ slug: 'walk-off', isOn: false });
    /**
     * .mock = a `node` on PATH that only touches a file
     * .why = the claim is that each hook exits in bash BEFORE node starts while the walk is off;
     *        only a spy at the node boundary can observe an absent spawn. the teeth half proves
     *        the same spy IS touched once the hooks are on
     * .real = every other given in this suite runs the real cli through the real shim
     */
    const dirStub = genTempDir({ slug: 'walk-off-stub' });
    const fileTouched = path.join(dirStub, 'node.touched');
    fs.writeFileSync(
      path.join(dirStub, 'node'),
      `#!/usr/bin/env bash\ntouch "${fileTouched}"\nexit 0\n`,
      { mode: 0o755 },
    );
    when(
      '[t0] get, the prompt hook, and the stop hook are called with the hooks off, then on',
      () => {
        const s = useBeforeAll(async () => {
          const getNone = get(scene);
          seedOldSeat(scene, 45);
          const talk = run({
            scene,
            args: ['--when', 'hook.onTalk'],
            stdin: JSON.stringify({
              hook_event_name: 'UserPromptSubmit',
              session_id: 'sess-1',
            }),
            pathPrefix: dirStub,
          });
          const stopOff = stop(scene, dirStub);
          const isNodeWhileOff = fs.existsSync(fileTouched);
          const activityOff = readActivity(scene);
          fs.writeFileSync(path.join(scene.repo, DIR_WALK, '.on'), '');
          stop(scene, dirStub);
          return {
            getNone,
            talk,
            stopOff,
            isNodeWhileOff,
            activityOff,
            isNodeWhileOn: fs.existsSync(fileTouched),
          };
        });
        then('get on a tree that never walked says so plainly', () => {
          expect(s.getNone.status).toEqual(0);
          expect(s.getNone.stdout).toContain('walks = none');
        });
        then(
          '🔴 each hook exits 0 before node starts, and writes naught',
          () => {
            expect(s.talk.status).toEqual(0);
            expect(s.talk.stdout).toEqual('');
            expect(s.stopOff.status).toEqual(0);
            expect(s.stopOff.stdout).toEqual('');
            expect(s.isNodeWhileOff).toEqual(false);
            expect(s.activityOff.promptAt).toBeUndefined();
          },
        );
        then(
          '🔴 the clamp has teeth: with the marker in place, the same stop starts node',
          () => {
            expect(s.isNodeWhileOn).toEqual(true);
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given(
    '[case10] a hookless seat walks with the hooks off: no hook moves the turn, so no turn gate',
    () => {
      const repoOff = genRepo({ slug: 'walk-hookless', isOn: false });
      const repoOn = genRepo({ slug: 'walk-hooked' });
      when(
        '[t0] two stops are set in one turn, with the hooks off, then on',
        () => {
          const s = useBeforeAll(async () => {
            open(repoOff);
            const daydreamOff = setStop(repoOff, 'daydream');
            const feelOff = setStop(repoOff, 'feel');
            // the same two calls with the hooks on: the turn gate refuses the second
            open(repoOn);
            const daydreamOn = setStop(repoOn, 'daydream');
            const feelOn = setStop(repoOn, 'feel');
            return {
              daydreamOff,
              feelOff,
              viewOff: get(repoOff),
              daydreamOn,
              feelOn,
            };
          });
          then(
            '🔴 with the hooks off, two stops in one turn both land, so a walk by hand can finish',
            () => {
              expect(s.daydreamOff.status).toEqual(0);
              expect(s.feelOff.status).toEqual(0);
              expect(s.viewOff.stdout).toContain('stops 2/5');
            },
          );
          then(
            '🔴 the clamp has teeth: with the hooks on, the same second stop is refused',
            () => {
              expect(s.daydreamOn.status).toEqual(0);
              expect(s.feelOn.status).toEqual(2);
              expect(s.feelOn.stderr).toContain('was recorded in this turn');
            },
          );
          then(
            '🔴 with the hooks off, set and get never tell the seat to end a turn no hook will move',
            () => {
              [
                s.daydreamOff.stdout,
                s.feelOff.stdout,
                s.viewOff.stdout,
              ].forEach((stdout) => {
                expect(stdout).not.toContain('end this turn');
                expect(stdout).not.toContain('a turn of its own');
              });
              expect(s.daydreamOff.stdout).toContain('no turn gate');
              expect(s.viewOff.stdout).toContain('no turn gate');
            },
          );
          then(
            'the clamp has teeth: with the hooks on, set names the turn edge',
            () => {
              expect(s.daydreamOn.stdout).toContain('end this turn');
            },
          );
          then(
            '🔴 with the hooks off, set prints the next stop: its question and its call, as open does',
            () => {
              expect(s.daydreamOff.stdout).toContain('owed: stop 2 of 5, feel');
              expect(s.daydreamOff.stdout).toContain(
                'ask: feel: what do you notice in yourself right now?',
              );
              expect(s.daydreamOff.stdout).toContain(
                "run: rhx learn.via.walk set --stop feel --say '<text>'",
              );
            },
          );
          then(
            'the clamp has teeth: with the hooks on, set asks no next stop, since the Stop hook asks it in its own turn',
            () => {
              expect(s.daydreamOn.stdout).not.toContain('owed: stop 2 of 5');
            },
          );
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given(
    '[case11] due on a tree with the hooks off: not due, and the hooks named',
    () => {
      const repoOff = genRepo({ slug: 'walk-due-off', isOn: false });
      const repoOn = genRepo({ slug: 'walk-due-on' });
      when(
        '[t0] due is called on the same old seat, with the hooks off, then on',
        () => {
          const s = useBeforeAll(async () => {
            // the same old seat in both trees; only the toggle differs
            seedOldSeat(repoOff, 45);
            seedOldSeat(repoOn, 45);
            return { dueOff: due(repoOff), dueOn: due(repoOn) };
          });
          then(
            '🔴 with the hooks off, due says not due and names the toggle, never a wait',
            () => {
              expect(s.dueOff.status).toEqual(0);
              expect(s.dueOff.stdout).toContain('not due');
              expect(s.dueOff.stdout).toContain(
                'rhx learn.via.walk.hook set on',
              );
              expect(s.dueOff.stdout).not.toContain('walk due');
            },
          );
          then(
            '🔴 the clamp has teeth: the same seat with the hooks on is due',
            () => {
              expect(s.dueOn.status).toEqual(0);
              expect(s.dueOn.stdout).toContain('walk due');
            },
          );
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given(
    '[case12] each malformed call is refused with its reason, and the walk survives it',
    () => {
      const scene = genRepo({ slug: 'walk-malformed', isOn: false });
      // the shim exits 0 before node while the hooks are off, so the verb refusal needs them on
      const sceneOn = genRepo({ slug: 'walk-malformed-on' });
      when(
        '[t0] set lacks a flag, the hook gets a verb, and close aims inside .claude',
        () => {
          const s = useBeforeAll(async () => {
            const opened = open(scene);
            const setNoStop = run({
              scene,
              args: ['set', '--say', SAYS.daydream!],
            });
            const setNoSay = run({
              scene,
              args: ['set', '--stop', 'daydream'],
            });
            const hookWithVerb = run({
              scene: sceneOn,
              args: ['get', '--when', 'hook.onStop'],
              stdin: JSON.stringify({
                hook_event_name: 'Stop',
                session_id: 'sess-1',
              }),
            });
            // hooks off, so no turn gate holds a stop back
            const stops = STOP_KEYS.map((key) => setStop(scene, key));
            const closeToHarness = close(scene, [
              '--file',
              '.claude/journal.md',
            ]);
            const viewAfterBadClose = get(scene);
            return {
              opened,
              setNoStop,
              setNoSay,
              hookWithVerb,
              stopsLast: stops[stops.length - 1]!,
              closeToHarness,
              viewAfterBadClose,
            };
          });
          then('a set with no --stop is refused and names the keys', () => {
            expect(s.setNoStop.status).toEqual(2);
            expect(s.setNoStop.stderr).toContain(
              '--stop <daydream|feel|learn|zoomout|zoomin> is required',
            );
          });
          then('a set with no --say is refused', () => {
            expect(s.setNoSay.status).toEqual(2);
            expect(s.setNoSay.stderr).toContain('--say is required');
          });
          then('a hook call with a verb is refused, the verb named', () => {
            expect(s.hookWithVerb.status).toEqual(2);
            expect(s.hookWithVerb.stderr).toContain(
              "--when takes no verb, got 'get'",
            );
          });
          then('the five stops still land after the refusals', () => {
            expect(s.stopsLast.status).toEqual(0);
            expect(s.stopsLast.stdout).toContain('owed: close');
          });
          then(
            '🔴 a close whose --file sits inside .claude/ is refused, and the walk stays open',
            () => {
              expect(s.closeToHarness.status).toEqual(2);
              expect(s.closeToHarness.stderr).toContain('sits inside .claude/');
              expect(
                fs.existsSync(path.join(scene.repo, '.claude', 'journal.md')),
              ).toEqual(false);
              expect(s.viewAfterBadClose.stdout).toContain(
                'state = open · stops 5/5',
              );
              expect(s.viewAfterBadClose.stdout).toContain('owed = close');
            },
          );
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given(
    '[case13] a cadence env that is not a number, read by a hook or a close',
    () => {
      const repoHook = genRepo({ slug: 'walk-badenv-hook' });
      const repoClose = genRepo({ slug: 'walk-badenv-close' });
      when(
        '[t0] the Stop hook fires on a due seat, and a whole walk closes, each under a bad env',
        () => {
          const s = useBeforeAll(async () => {
            // the hook: 4h since first seen, woke after 45m idle, so the default cadence says due
            seedOldSeat(repoHook, 45);
            prompt(repoHook);
            const hook = run({
              scene: repoHook,
              args: ['--when', 'hook.onStop'],
              stdin: JSON.stringify({
                hook_event_name: 'Stop',
                session_id: 'sess-1',
              }),
              env: { LEARN_WALK_EVERY_MINS: 'soon' },
            });
            // the close: a whole walk, closed with a bad idle bar in the env
            seedOldSeat(repoClose, 30);
            open(repoClose);
            climb(repoClose, 5);
            const closed = run({
              scene: repoClose,
              args: ['close'],
              env: { LEARN_WALK_IDLE_MINS: 'a while' },
            });
            return { hook, closed };
          });
          then(
            '🔴 the hook falls back to the default, says so on stderr, and still opens the walk',
            () => {
              expect(s.hook.status).toEqual(2);
              expect(s.hook.stderr).toContain(
                "LEARN_WALK_EVERY_MINS takes a number of minutes, got 'soon'; the default (180) is used",
              );
              expect(s.hook.stderr).toContain('a walk is due');
            },
          );
          then(
            '🔴 close lands the walk, then names the fallback on stderr',
            () => {
              expect(s.closed.status).toEqual(0);
              expect(s.closed.stdout).toContain('status = closed');
              expect(s.closed.stderr).toContain(
                "LEARN_WALK_IDLE_MINS takes a number of minutes, got 'a while'; the default (10) is used",
              );
            },
          );
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given(
    '[case14] a close that faulted after its section landed, before its record was marked',
    () => {
      const scene = genRepo({ slug: 'walk-close-retry' });
      when(
        '[t0] the close is run again over the section it already wrote',
        () => {
          const s = useBeforeAll(async () => {
            seedOldSeat(scene, 30);
            open(scene);
            climb(scene, 5);
            const closed = close(scene);

            // the fault: the section landed, but the record was never marked closed
            const fileRecord = path.join(
              scene.repo,
              DIR_WALK,
              listWalks(scene)[0]!,
            );
            fs.writeFileSync(
              fileRecord,
              JSON.stringify({
                ...JSON.parse(fs.readFileSync(fileRecord, 'utf8')),
                closedAt: null,
              }),
            );
            const retried = close(scene);
            return {
              closed,
              retried,
              text: fs.readFileSync(
                path.join(scene.repo, DIR_WALK, 'journal.md'),
                'utf8',
              ),
              closedAtAfter: JSON.parse(fs.readFileSync(fileRecord, 'utf8'))
                .closedAt,
            };
          });
          then('the first close appends the section', () => {
            expect(s.closed.status).toEqual(0);
            expect(s.closed.stdout).toContain('section appended, read back');
          });
          then(
            '🔴 the retry finds its section, writes naught, and says so',
            () => {
              expect(s.retried.status).toEqual(0);
              expect(s.retried.stdout).toContain(
                'section already there, naught written',
              );
            },
          );
          then('🔴 the journal holds the section once, never twice', () => {
            expect(s.text.match(/<!-- learn\.via\.walk:/g)?.length).toEqual(1);
          });
          then('the retry marks the record closed', () => {
            expect(typeof s.closedAtAfter).toEqual('string');
          });
          then('every render of the case matches the snapshot', () => {
            expect(
              asLearnerRunsStable({
                runs: { closed: s.closed, retried: s.retried },
              }),
            ).toMatchSnapshot();
          });
        },
      );
    },
  );
});
