import * as fs from 'node:fs';
import * as path from 'node:path';
import { given, then, useBeforeAll, useThen, when } from 'test-fns';

import { genTempDirForRhachet } from './.test/genTempDirForRhachet';
import { asChildEnv, invokeShellCommand } from './.test/invokeRouteSkill';

const ASSETS_DIR = path.join(__dirname, '.test/assets/route-driver');
const SLUG = 'read-before-order';
const ABOUT = 'an order was sent before the pane was read';

const WHYS = [
  'I sent the order before I read the pane because the cycle prompt cast the tick as a sweep to finish, so speed felt like the duty and a read felt like delay on the sweep.',
  'That cast held because my boot lists acts to run each tick yet carries no refusal that fires when an act lacks evidence, so the cue to look first never competes with the cue to move.',
  'The habit formed since the measures I am graded on count orders dispatched and rows touched, never claims checked, which pays the quick mover and leaves the careful reader unrewarded.',
  'No signal stopped the act at the moment because the send verb accepts any text and prints a success line, which looks identical whether the claim behind the order was verified or guessed.',
  'No mechanism refused it since the verb layer was designed around delivery and never around the premise, so an absent precheck was never flagged as a defect worth a build anywhere.',
  'Earlier misses never exposed the gap because each was cured in the single instance by a brief that I read once, and a brief leaves no trace in any later measure when it fails to fire.',
  'A role that depends on a reader to recall a brief at the moment of action will fail whenever the pull toward speed is stronger than the recall, so every such principle owes a gate that refuses the act without a brain in agreement.',
];
const SKEPS = [
  'Strongest case against: the prompt may truly have ordered speed, so the cause is the order and not my habit. Revision: the order never forbade a read, so the habit still stands.',
  'Strongest case against: an absent refusal is a tool gap rather than a flaw of my cue order. Revision: both hold, but the cue order is the one I control this turn.',
  'Strongest case against: the measures merely describe the work and never reward an act by themselves. Revision: they steer attention anyway, since only counted acts get reported.',
  'Strongest case against: the success line is accurate, because the verb did deliver. Revision: delivery is the narrow claim, and the line lets a reader infer more than it proves.',
  'Strongest case against: a precheck could block valid urgent orders and cost more than it saves. Revision: scope the refusal to claims about live state, which urgent orders can still cite fast.',
  'Strongest case against: briefs do fire often, so the gap may be a rare event rather than a loop failure. Revision: a rare miss is still unmeasured, which is the loop failure itself.',
  'Strongest case against: any gate can be bypassed by a determined brain, so the law overstates. Revision: a gate need not be perfect, only cheaper to obey than to evade.',
];
const FIXES: { fix: string; kind: 'solid' | 'fluid'; owner: string }[] = [
  {
    kind: 'solid',
    owner: 'role=director',
    fix: 'A send verb precheck that refuses any order whose text cites a live state without a read of that state from the same turn.',
  },
  {
    kind: 'fluid',
    owner: 'role=director',
    fix: 'A brief in the director role that names the read-before-order law with the pane read as the worked case beside it.',
  },
  {
    kind: 'solid',
    owner: 'role=any',
    fix: 'A Stop hook that scans the turn transcript for dispatch verbs that lack a prior read verb and blocks the stop with the read named.',
  },
  {
    kind: 'solid',
    owner: 'role=any',
    fix: 'A daily timer that samples ten orders from the log and fails loud when any carries no evidence record before it.',
  },
  {
    kind: 'fluid',
    owner: 'role=director',
    fix: 'A checklist line in the cycle report template that asks which claim each order rests on and how it was verified.',
  },
  {
    kind: 'solid',
    owner: 'role=any',
    fix: 'A test fixture in the verb suite that sends an order with a stale claim and asserts the refusal, clamped red without the precheck.',
  },
  {
    kind: 'fluid',
    owner: 'role=coach',
    fix: 'A coach drill that replays one past order each cycle and asks the director to name the read that should have come first.',
  },
];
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

const PAYLOAD_STOP = JSON.stringify({
  hook_event_name: 'Stop',
  session_id: 'sess-1',
});
const PAYLOAD_TALK = JSON.stringify({
  hook_event_name: 'UserPromptSubmit',
  session_id: 'sess-1',
  prompt: 'tick',
});

/**
 * .what = one argument quoted for a posix shell
 * .why = each say and fix is free prose; a quote inside it must never end the argument
 */
const asShellArg = (value: string): string =>
  `'${value.replace(/'/g, `'\\''`)}'`;

/**
 * .what = runs one shell command in the fixture, with HOME pointed at the fixture's own home
 * .why = rhachet's grove settings layer links to $HOME/.claude/settings.json; a temp home keeps
 *        the host's settings out of reach, both as input and as a write target
 */
const runSh = async (input: { cmd: string; cwd: string; home: string }) =>
  invokeShellCommand({
    cmd: input.cmd,
    cwd: input.cwd,
    env: asChildEnv({
      overrides: { HOME: input.home, CLAUDE_CONFIG_DIR: undefined },
    }),
  });

type Scene = { tempDir: string; home: string };

/** one `npx rhx <skill> <args>` call, each arg quoted */
const rhx = (scene: Scene, skill: string, args: string[]) =>
  runSh({
    cmd: ['npx rhx', skill, ...args.map(asShellArg)].join(' '),
    cwd: scene.tempDir,
    home: scene.home,
  });

/**
 * .what = fire one hook command as claude would: its json payload on stdin
 * .why = the command is the one `rhx init --hooks` wrote into the repo layer, so the run proves
 *        the registered command works, not a copy of it. the braces keep the payload on the
 *        guarded command's stdin, past its `[ ! -e … ] ||` prefix
 */
const fire = (scene: Scene, input: { command: string; payload: string }) =>
  runSh({
    cmd: `printf '%s' ${asShellArg(input.payload)} | { ${input.command}; }`,
    cwd: scene.tempDir,
    home: scene.home,
  });

const ANSI_COLOR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

/**
 * .what = one stream of a command's output, with the bytes that vary per run tokenized
 * .why = the snapshot pins what a human sees. the temp repo and home, today's date (in a walk id
 *        and in a section), a marker digest (keyed on the open instant), and an age in minutes
 *        vary per run, and no other byte does
 */
const asFramedOutput = (input: { text: string; scene: Scene }): string =>
  input.text
    .replace(ANSI_COLOR, '')
    .split(fs.realpathSync(input.scene.tempDir))
    .join('$REPO')
    .split(input.scene.tempDir)
    .join('$REPO')
    .split(fs.realpathSync(input.scene.home))
    .join('$HOME')
    .split(input.scene.home)
    .join('$HOME')
    .replace(/(?:\.\.\/)+\S*?\/dist\//g, '$PACKAGE/dist/')
    .replace(/v\d{4}_\d\d_\d\d/g, 'v$DATE')
    .replace(/\d{4}-\d\d-\d\d/g, '$DATE')
    .replace(/:[0-9a-f]{8} -->/g, ':$DIGEST -->')
    // only the measured idle gap ticks; a threshold such as `more than 10m` stays literal
    .replace(/\bidle \d+m\b/g, 'idle $MINS');

/**
 * .what = a fresh temp repo rhachet laid out, with its own temp home
 * .why = each given owns its repo, so no scene inherits another's state
 */
const genScene = (input: { slug: string }): Scene => {
  const tempDir = genTempDirForRhachet({ slug: input.slug, clone: ASSETS_DIR });
  const home = path.join(tempDir, '.home');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
  return { tempDir, home };
};

/**
 * .what = the hook commands the learner role declares, verbatim
 * .why = the journey fires the exact strings the role declares, so the guard prefix, the shim
 *        path, and the flag all run as a consumer's claude runs them. the declaration itself is
 *        pinned by getLearnerRole.test and getLearnerRoleHookRegistration; how rhachet places
 *        them into a consumer's settings is rhachet's contract, not this package's
 */
const HOOK = {
  reflectStop:
    '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.reflect.sh --when hook.onStop',
  walkStop:
    '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.walk.sh --when hook.onStop',
  walkTalk:
    '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.walk.sh --when hook.onTalk',
};

/**
 * .what = acceptance journey: a correction reflected seven deep and seven wide, and a walk of
 *         five stops, each driven through the published cli and the hook commands the role declares
 * .why = the integration suites spawn the shim against this package's dist; this drives the real
 *        `npx rhx` in a repo rhachet laid out, so skill discovery, the cli subpaths, the linked
 *        skills, and each declared hook command as claude fires it are all real
 * .note = the journey walks the critipath end to end, plus one refusal and the stall lift through
 *         `npx rhx` ([t6]) and a walk the Stop hook serves on an idle wake ([case2]). every other
 *         refusal and edge (thin answers, a stray marker, two reflections, a corrupt record) is
 *         clamped at the integration grain, where the clock and the cache can be seeded
 */
describe('learner.reflect-walk.journey.acceptance', () => {
  given('[case1] a repo that links the learner', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-reflect-walk-journey' }),
    );

    when('[t0] rhx init --roles learner --hooks runs', () => {
      const out = useThen('init runs', async () => {
        const init = await runSh({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const skills = ['learn.via.reflect.sh', 'learn.via.walk.sh'].map(
          (name) =>
            fs.existsSync(
              path.join(
                scene.tempDir,
                '.agent/repo=bhrain/role=learner/skills',
                name,
              ),
            ),
        );
        return { init, skills };
      });

      then('it exits 0', () => {
        expect(out.init.code).toEqual(0);
      });

      then('the reflect and walk skills are linked, where each hook command runs them', () => {
        expect(out.skills).toEqual([true, true]);
      });
    });

    when('[t1] each declared hook fires on a quiet seat', () => {
      const out = useThen('the three hooks fire', async () => {
        const reflectStop = await fire(scene, {
          command: HOOK.reflectStop,
          payload: PAYLOAD_STOP,
        });
        const walkStop = await fire(scene, {
          command: HOOK.walkStop,
          payload: PAYLOAD_STOP,
        });
        const walkTalk = await fire(scene, {
          command: HOOK.walkTalk,
          payload: PAYLOAD_TALK,
        });
        const isCacheWritten = fs.existsSync(
          path.join(scene.tempDir, '.agent/.cache/repo=bhrain/role=learner'),
        );
        return { reflectStop, walkStop, walkTalk, isCacheWritten };
      });

      then('🔴 a quiet hook writes no learner state', () => {
        expect(out.isCacheWritten).toEqual(false);
      });

      then(
        'each exits 0 and says naught: no reflection is open, and the walk ships off',
        () => {
          [out.reflectStop, out.walkStop, out.walkTalk].forEach((fired) => {
            expect(fired.code).toEqual(0);
            expect(fired.stdout).toEqual('');
            expect(fired.stderr).toEqual('');
          });
        },
      );
    });

    when('[t2] a correction is opened, and the Stop hook fires', () => {
      const out = useThen('open, then the stop fires', async () => {
        const opened = await rhx(scene, 'learn.via.reflect', [
          'open',
          '--slug',
          SLUG,
          '--about',
          ABOUT,
          '--file',
          'notes/reflect.md',
        ]);
        const held = await fire(scene, {
          command: HOOK.reflectStop,
          payload: PAYLOAD_STOP,
        });
        return { opened, held };
      });

      then('open exits 0 and asks for depth 1', () => {
        expect(out.opened.code).toEqual(0);
        expect(out.opened.stdout).toContain('owed: depth 1');
      });

      then('🔴 the stop is held, exit 2, with the depth 1 question', () => {
        expect(out.held.code).toEqual(2);
        expect(out.held.stderr).toContain('why1, the act');
      });

      then('the depth 1 hold asks for why1, never for a deeper answer', () => {
        expect(out.held.stderr).toContain('answer why1 first');
        expect(out.held.stderr).not.toContain('deeper');
      });

      then('the open and the held stop match the snapshot', () => {
        expect({
          '1.open': asFramedOutput({ text: out.opened.stdout, scene }),
          '2.held': asFramedOutput({ text: out.held.stderr, scene }),
        }).toMatchSnapshot('reflect - open, then the stop held');
      });
    });

    when('[t3] seven depths and seven wides are set, then the reflection closes', () => {
      const out = useThen('climb, widen, close, read', async () => {
        const depths = [];
        for (const [index, why] of WHYS.entries())
          depths.push(
            await rhx(scene, 'learn.via.reflect', [
              'set',
              '--slug',
              SLUG,
              '--depth',
              String(index + 1),
              '--why',
              why,
              '--skepticized',
              SKEPS[index]!,
            ]),
          );
        const wides = [];
        for (const [index, fix] of FIXES.entries())
          wides.push(
            await rhx(scene, 'learn.via.reflect', [
              'set',
              '--slug',
              SLUG,
              '--wide',
              String(index + 1),
              '--fix',
              fix.fix,
              '--kind',
              fix.kind,
              '--owner',
              fix.owner,
            ]),
          );
        const closed = await rhx(scene, 'learn.via.reflect', [
          'close',
          '--slug',
          SLUG,
        ]);
        const quiet = await fire(scene, {
          command: HOOK.reflectStop,
          payload: PAYLOAD_STOP,
        });
        const text = fs.readFileSync(
          path.join(scene.tempDir, 'notes', 'reflect.md'),
          'utf8',
        );
        return { depths, wides, closed, quiet, text };
      });

      then('every depth and every wide lands, exit 0', () => {
        expect(out.depths.map((run) => run.code)).toEqual(Array(7).fill(0));
        expect(out.wides.map((run) => run.code)).toEqual(Array(7).fill(0));
      });

      then('🔴 close exits 0 and its section lands in the file, once', () => {
        expect(out.closed.code).toEqual(0);
        expect(out.text).toContain('#### why7');
        expect(out.text).toContain('#### fix7 · fluid · owner: role=coach');
        expect(out.text.match(/learn\.via\.reflect:/g)?.length).toEqual(1);
        expect(out.text).not.toMatch(/T\d{2}:\d{2}/);
      });

      then('the stop after close passes silent', () => {
        expect(out.quiet.code).toEqual(0);
        expect(out.quiet.stderr).toEqual('');
      });

      then('one depth, one wide, the close, and the section match the snapshot', () => {
        expect({
          '1.depth1': asFramedOutput({ text: out.depths[0]!.stdout, scene }),
          '2.wide1': asFramedOutput({ text: out.wides[0]!.stdout, scene }),
          '3.close': asFramedOutput({ text: out.closed.stdout, scene }),
          '4.section': asFramedOutput({ text: out.text, scene }),
        }).toMatchSnapshot('reflect - a depth, a wide, the close, the section');
      });
    });

    when('[t4] the walk hooks are turned on, and the toggle is read', () => {
      const out = useThen('get, set on, get', async () => {
        const before = await rhx(scene, 'learn.via.walk.hook', ['get']);
        const setOn = await rhx(scene, 'learn.via.walk.hook', ['set', 'on']);
        const after = await rhx(scene, 'learn.via.walk.hook', ['get']);
        return { before, setOn, after };
      });

      then('get reports off and names how to turn it on', () => {
        expect(out.before.code).toEqual(0);
        expect(out.before.stdout).toContain('rhx learn.via.walk.hook set on');
      });

      then('set on exits 0, and get then names how to turn it off', () => {
        expect(out.setOn.code).toEqual(0);
        expect(out.after.code).toEqual(0);
        expect(out.after.stdout).toContain('rhx learn.via.walk.hook set off');
      });

      then('the toggle frames match the snapshot', () => {
        expect({
          '1.before': asFramedOutput({ text: out.before.stdout, scene }),
          '2.setOn': asFramedOutput({ text: out.setOn.stdout, scene }),
          '3.after': asFramedOutput({ text: out.after.stdout, scene }),
        }).toMatchSnapshot('walk hook - off, set on, on');
      });
    });

    when('[t5] a walk is opened and its five stops are set, one per turn', () => {
      const out = useThen('open, then each stop with a Stop hook between', async () => {
        const opened = await rhx(scene, 'learn.via.walk', ['open']);
        const sets = [];
        const holds = [];
        for (const key of STOP_KEYS) {
          sets.push(
            await rhx(scene, 'learn.via.walk', [
              'set',
              '--stop',
              key,
              '--say',
              SAYS[key]!,
            ]),
          );
          holds.push(
            await fire(scene, { command: HOOK.walkStop, payload: PAYLOAD_STOP }),
          );
        }
        const closed = await rhx(scene, 'learn.via.walk', [
          'close',
          '--file',
          'notes/journal.md',
        ]);
        const text = fs.readFileSync(
          path.join(scene.tempDir, 'notes', 'journal.md'),
          'utf8',
        );
        return { opened, sets, holds, closed, text };
      });

      then('open exits 0 and names the daydream stop', () => {
        expect(out.opened.code).toEqual(0);
        expect(out.opened.stdout).toContain('daydream');
      });

      then('every stop lands, exit 0', () => {
        expect(out.sets.map((run) => run.code)).toEqual(Array(5).fill(0));
      });

      then(
        '🔴 the Stop hook holds each turn until the walk is whole, and serves the next stop',
        () => {
          expect(out.holds[0]?.code).toEqual(2);
          expect(out.holds[0]?.stderr).toContain('stop 2 of 5, feel');
          expect(out.holds[2]?.stderr).toContain('stop 4 of 5, zoom out');
        },
      );

      then('🔴 close lands the walk in the journal file, once', () => {
        expect(out.closed.code).toEqual(0);
        expect(out.text).toContain('prevent:');
        expect(out.text.match(/learn\.via\.walk:/g)?.length).toEqual(1);
        expect(out.text).not.toMatch(/T\d{2}:\d{2}/);
      });

      then('the walk frames match the snapshot', () => {
        expect({
          '1.open': asFramedOutput({ text: out.opened.stdout, scene }),
          '2.heldFirst': asFramedOutput({ text: out.holds[0]?.stderr ?? '', scene }),
          '3.heldClose': asFramedOutput({ text: out.holds[4]?.stderr ?? '', scene }),
          '4.close': asFramedOutput({ text: out.closed.stdout, scene }),
          '5.journal': asFramedOutput({ text: out.text, scene }),
        }).toMatchSnapshot('walk - open, held, close, the journal');
      });
    });

    when('[t6] a second correction is opened, a depth is skipped, and it stalls', () => {
      const slugStuck = 'pane-unread-again';
      const out = useThen('open, a skipped depth, three stops, del', async () => {
        const opened = await rhx(scene, 'learn.via.reflect', [
          'open',
          '--slug',
          slugStuck,
          '--about',
          'the pane went unread once more',
        ]);
        const refused = await rhx(scene, 'learn.via.reflect', [
          'set',
          '--slug',
          slugStuck,
          '--depth',
          '2',
          '--why',
          WHYS[1]!,
          '--skepticized',
          SKEPS[1]!,
        ]);
        const thin = await rhx(scene, 'learn.via.reflect', [
          'set',
          '--slug',
          slugStuck,
          '--depth',
          '1',
          '--why',
          'I was in a rush',
          '--skepticized',
          'maybe not',
        ]);
        const held = await fire(scene, {
          command: HOOK.reflectStop,
          payload: PAYLOAD_STOP,
        });
        const heldLast = await fire(scene, {
          command: HOOK.reflectStop,
          payload: PAYLOAD_STOP,
        });
        const passed = await fire(scene, {
          command: HOOK.reflectStop,
          payload: PAYLOAD_STOP,
        });
        const dropped = await rhx(scene, 'learn.via.reflect', [
          'del',
          '--slug',
          slugStuck,
        ]);
        return { opened, refused, thin, held, heldLast, passed, dropped };
      });

      then('🔴 a thin answer is refused through rhx, each thin field named, naught recorded', () => {
        expect(out.thin.code).toEqual(2);
        expect(out.thin.stderr).toContain('depth 1 refused, naught recorded (retry it at once)');
        expect(out.thin.stderr).toContain('--why is thin');
        expect(out.thin.stderr).toContain('--skepticized is thin');
      });

      then('🔴 a skipped depth is refused through rhx, exit 2, and names its fix', () => {
        expect(out.opened.code).toEqual(0);
        expect(out.refused.code).toEqual(2);
        expect(out.refused.stderr).toContain('✋ ConstraintError: learn.via.reflect:');
        expect(out.refused.stderr).toContain('owed: depth 1');
        expect(out.refused.stderr).toContain(
          'fix: rhx learn.via.reflect set --slug pane-unread-again --depth 1',
        );
      });

      then(
        '🔴 a stuck reflection never traps the seat: two holds, the second names itself the last, the third stop passes',
        () => {
          expect(out.held.code).toEqual(2);
          expect(out.heldLast.code).toEqual(2);
          expect(out.heldLast.stderr).toContain('this is the last hold');
          expect(out.passed.code).toEqual(0);
          expect(out.passed.stderr).toEqual('');
        },
      );

      then('del drops the stuck reflection', () => {
        expect(out.dropped.code).toEqual(0);
        expect(out.dropped.stdout).toContain('status = dropped');
      });

      then('the refusal and the stall frames match the snapshot', () => {
        expect({
          '1.refused': asFramedOutput({ text: out.refused.stderr, scene }),
          '2.thin': asFramedOutput({ text: out.thin.stderr, scene }),
          '3.held': asFramedOutput({ text: out.held.stderr, scene }),
          '4.heldLast': asFramedOutput({ text: out.heldLast.stderr, scene }),
          '5.passed': asFramedOutput({ text: out.passed.stderr, scene }),
        }).toMatchSnapshot(
          'reflect - a skipped depth and a thin answer refused, then the stall lifted',
        );
      });
    });
  });

  given('[case2] a long-run seat whose walk hooks are on wakes from idle', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-walk-hook-journey' }),
    );

    when('[t0] the prompt hook and then the Stop hook fire on a due seat', () => {
      const out = useThen('init, set on, seed the seat, fire both hooks', async () => {
        const init = await runSh({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const setOn = await rhx(scene, 'learn.via.walk.hook', ['set', 'on']);

        // a seat first seen 4h ago, whose last turn ended 45m ago: due on time and on idle
        const dirWalk = path.join(
          scene.tempDir,
          '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk',
        );
        fs.mkdirSync(dirWalk, { recursive: true });
        fs.writeFileSync(
          path.join(dirWalk, '.activity.json'),
          JSON.stringify({
            firstSeenAt: new Date(Date.now() - 240 * 60_000).toJSON(),
            lastStopAt: new Date(Date.now() - 45 * 60_000).toJSON(),
          }),
        );
        const talk = await fire(scene, {
          command: HOOK.walkTalk,
          payload: PAYLOAD_TALK,
        });
        const opened = await fire(scene, {
          command: HOOK.walkStop,
          payload: PAYLOAD_STOP,
        });
        const due = await rhx(scene, 'learn.via.walk', ['due']);
        return { init, setOn, talk, opened, due };
      });

      then('init and set on exit 0, and the prompt hook says naught', () => {
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(0);
        expect(out.talk.code).toEqual(0);
        expect(out.talk.stdout).toEqual('');
        expect(out.talk.stderr).toEqual('');
      });

      then(
        '🔴 the Stop hook serves the walk: exit 2, the five stops, and the first question',
        () => {
          expect(out.opened.code).toEqual(2);
          expect(out.opened.stderr).toContain('a walk is due');
          expect(out.opened.stderr).toContain('stop 1 of 5, daydream');
        },
      );

      then('due then reads the walk the hook opened', () => {
        expect(out.due.code).toEqual(0);
        expect(out.due.stdout).toContain('walk open');
      });

      then('the hook-served walk frames match the snapshot', () => {
        expect({
          '1.opened': asFramedOutput({ text: out.opened.stderr, scene }),
          '2.due': asFramedOutput({ text: out.due.stdout, scene }),
        }).toMatchSnapshot('walk - served by the Stop hook on an idle wake');
      });
    });

    when('[t1] the walk stalls and lifts, then a second stop in one turn is refused', () => {
      const out = useThen('stop twice, then record two stops in one turn', async () => {
        const heldLast = await fire(scene, {
          command: HOOK.walkStop,
          payload: PAYLOAD_STOP,
        });
        const lifted = await fire(scene, {
          command: HOOK.walkStop,
          payload: PAYLOAD_STOP,
        });
        const recorded = await rhx(scene, 'learn.via.walk', [
          'set',
          '--stop',
          'daydream',
          '--say',
          SAYS.daydream!,
        ]);
        const refused = await rhx(scene, 'learn.via.walk', [
          'set',
          '--stop',
          'feel',
          '--say',
          SAYS.feel!,
        ]);
        const view = await rhx(scene, 'learn.via.walk', ['get']);
        return { heldLast, lifted, recorded, refused, view };
      });

      then(
        '🔴 a stuck walk never traps the seat: the second block names itself the last, the third stop passes',
        () => {
          expect(out.heldLast.code).toEqual(2);
          expect(out.heldLast.stderr).toContain('this is the last hold');
          expect(out.lifted.code).toEqual(0);
          expect(out.lifted.stderr).toEqual('');
        },
      );

      then(
        '🔴 a second stop in one turn is refused through rhx, exit 2, naught recorded',
        () => {
          expect(out.recorded.code).toEqual(0);
          expect(out.refused.code).toEqual(2);
          expect(out.refused.stderr).toContain('✋ ConstraintError: learn.via.walk:');
          expect(out.refused.stderr).toContain(
            "stop 'daydream' was recorded in this turn",
          );
          expect(out.view.stdout).toContain('stops 1/5');
        },
      );

      then('the stall, the refusal, and the get frames match the snapshot', () => {
        expect({
          '1.heldLast': asFramedOutput({ text: out.heldLast.stderr, scene }),
          '2.lifted': asFramedOutput({ text: out.lifted.stderr, scene }),
          '3.refused': asFramedOutput({ text: out.refused.stderr, scene }),
          '4.view': asFramedOutput({ text: out.view.stdout, scene }),
        }).toMatchSnapshot('walk - a stall lifted, then a second stop in one turn refused');
      });
    });
  });
});
