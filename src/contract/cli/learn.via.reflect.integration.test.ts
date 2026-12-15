import { MalfunctionError } from 'helpful-errors';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { asLearnerRunsStable } from './.test/asLearnerRunsStable';

/**
 * .what = integration clamps for `rhx learn.via.reflect open | set | get | close | del | --when hook.onStop`
 * .why = a seven-deep reflection is worth its cost only if each depth builds on the last. the
 *        verb drives itself: each accepted set prints the next question, and a depth that shares
 *        no cause word with the last is refused as sideways. every refusal here is clamped: the
 *        same call that is refused lands once its guard condition is met, which proves the guard
 *        is the cause of the refusal and not a verb that is broken
 *
 * .note = the real skill shim, in temp git repos that link this package's built cli through
 *         node_modules, so this suite reads a built dist, as ci builds before it
 * .note = ported from the nheuron learner suite; its init.learn.hooks given does not port, since
 *         here the learner role declares the hook and rhachet syncs it
 */
const REPO_ROOT: string = path.join(__dirname, '..', '..', '..');
const SHIM: string = path.join(
  REPO_ROOT,
  'src/domain.roles/learner/skills/learn.via.reflect.sh',
);
const DIR_STATE =
  '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.reflect';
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
/** a depth 2 that shares no cause word with depth 1's why or skepticized revision */
const WHY_SIDEWAYS =
  'Tea leaves settle slowly inside quiet ponds whenever autumn winds drop beneath tall cedars, so herons find calm water at dusk.';

type Run = { stdout: string; stderr: string; status: number | null };

/**
 * .what = a temp git repo that links this package, and an empty claude config dir
 * .why = the shim imports the built cli through node_modules; the empty config dir keeps the
 *        host's own claude state out of every run
 */
const genRepo = (input: { slug: string }): { repo: string; config: string } => {
  const repo = genTempDir({ slug: input.slug, git: true });
  fs.mkdirSync(path.join(repo, 'node_modules'), { recursive: true });
  fs.symlinkSync(
    REPO_ROOT,
    path.join(repo, 'node_modules', 'rhachet-roles-bhrain'),
  );
  const config = genTempDir({ slug: `${input.slug}-config` });
  return { repo, config };
};

const run = (input: {
  scene: { repo: string; config: string };
  args: string[];
  stdin?: string;
  pathPrefix?: string;
}): Run => {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    CLAUDE_CONFIG_DIR: input.scene.config,
    ...(input.pathPrefix
      ? { PATH: `${input.pathPrefix}:${process.env.PATH}` }
      : {}),
  };
  const result = spawnSync('bash', [SHIM, ...input.args], {
    cwd: input.scene.repo,
    env,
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

type Scene = { repo: string; config: string };

/** the Stop hook, as claude runs it: a json payload on stdin */
const stop = (scene: Scene): Run =>
  run({
    scene,
    args: ['--when', 'hook.onStop'],
    stdin: JSON.stringify({ hook_event_name: 'Stop', session_id: 'sess-1' }),
  });

const getOneTurnOf = (scene: Scene): number =>
  JSON.parse(
    fs.readFileSync(path.join(scene.repo, DIR_STATE, '.turn.json'), 'utf8'),
  ).turn;

const open = (scene: Scene, slug = SLUG, extra: string[] = []): Run =>
  run({ scene, args: ['open', '--slug', slug, '--about', ABOUT, ...extra] });
const setDepth = (
  scene: Scene,
  n: number,
  over?: { why?: string; skepticized?: string },
  slug = SLUG,
): Run =>
  run({
    scene,
    args: [
      'set',
      '--slug',
      slug,
      '--depth',
      String(n),
      '--why',
      over?.why ?? WHYS[n - 1]!,
      '--skepticized',
      over?.skepticized ?? SKEPS[n - 1]!,
    ],
  });
const setWide = (
  scene: Scene,
  k: number,
  over?: Partial<(typeof FIXES)[number]>,
): Run => {
  const fix = { ...FIXES[k - 1]!, ...over };
  return run({
    scene,
    args: [
      'set',
      '--slug',
      SLUG,
      '--wide',
      String(k),
      '--fix',
      fix.fix,
      '--kind',
      fix.kind,
      '--owner',
      fix.owner,
    ],
  });
};
const get = (scene: Scene, slug = SLUG): Run =>
  run({ scene, args: ['get', '--slug', slug] });

/** record depths from..upto, each at once after the last, as the verb's own prompts drive it */
const climb = (scene: Scene, upto: number, from = 1): void => {
  Array.from({ length: upto - from + 1 }, (_, index) => from + index).forEach(
    (n) => {
      const result = setDepth(scene, n);
      if (result.status !== 0)
        throw new MalfunctionError(`setup: climb depth ${n} failed`, {
          stderr: result.stderr,
          hint: 'the setup set refused; rebuild (npm run build) so the suite reads a current dist, then read the stderr',
        });
    },
  );
};

describe('learn.via.reflect', () => {
  given('[case1] a reflection just opened', () => {
    const scene = genRepo({ slug: 'learn-reflect-open' });
    when('[t0] open is called with bad and good args, and help is read', () => {
      const s = useBeforeAll(async () => ({
        noAbout: run({ scene, args: ['open', '--slug', SLUG] }),
        opened: open(scene),
        reopened: open(scene),
        badSlug: run({
          scene,
          args: ['open', '--slug', 'Bad Slug', '--about', ABOUT],
        }),
        noOpen: setDepth(scene, 1, undefined, 'never-opened'),
        help: run({ scene, args: ['--help'] }),
        helpShort: run({ scene, args: ['-h'] }),
        slugTwice: run({
          scene,
          args: ['open', '--slug', 'a', '--slug', 'b', '--about', ABOUT],
        }),
        argExtra: run({ scene, args: ['get', 'extra'] }),
      }));
      then('-h is the same usage as --help', () => {
        expect(s.helpShort.status).toEqual(0);
        expect(s.helpShort.stdout).toEqual(s.help.stdout);
      });
      then(
        '🔴 a flag given twice is refused, so the run never keeps the last value silently',
        () => {
          expect(s.slugTwice.status).toEqual(2);
          expect(s.slugTwice.stderr).toContain(
            '--slug is given more than once',
          );
          expect(s.slugTwice.stderr).toContain('fix: pass --slug once');
        },
      );
      then('an extra argument is refused, and names --help as the fix', () => {
        expect(s.argExtra.status).toEqual(2);
        expect(s.argExtra.stderr).toContain("unexpected argument 'extra'");
        expect(s.argExtra.stderr).toContain('rhx learn.via.reflect --help');
      });
      then('open without --about is refused', () => {
        expect(s.noAbout.status).toEqual(2);
        expect(s.noAbout.stderr).toContain('✋ ConstraintError:');
        expect(s.noAbout.stderr).toContain('--about');
      });
      then(
        'open prints the depth-1 question and the command to answer it',
        () => {
          expect(s.opened.status).toEqual(0);
          expect(s.opened.stdout).toContain('why1, the act');
          expect(s.opened.stdout).toContain(
            `rhx learn.via.reflect set --slug ${SLUG} --depth 1`,
          );
          expect(
            fs.existsSync(path.join(scene.repo, DIR_STATE, `${SLUG}.json`)),
          ).toEqual(true);
          expect(
            fs.existsSync(path.join(scene.repo, DIR_STATE, `${SLUG}.open`)),
          ).toEqual(true);
        },
      );
      then(
        'a second open is a findsert: it exits 0 and names the same owed step',
        () => {
          expect(s.reopened.status).toEqual(0);
          expect(s.reopened.stdout).toContain('already open');
          expect(s.reopened.stdout).toContain('owed: depth 1');
        },
      );
      then('a slug with spaces or capitals is refused', () => {
        expect(s.badSlug.status).toEqual(2);
      });
      then('set on a slug never opened is refused and says how to open', () => {
        expect(s.noOpen.status).toEqual(2);
        expect(s.noOpen.stderr).toContain('open it first');
        expect(s.noOpen.stderr).toContain(
          'rhx learn.via.reflect open --slug never-opened',
        );
      });
      then('--help documents the verbs, the loop, and the refusals', () => {
        expect(s.help.status).toEqual(0);
        expect(s.help.stdout).toContain('learn.via.reflect open');
        expect(s.help.stdout).toContain('the loop');
        expect(s.help.stdout).toContain('sideways');
        expect(s.help.stdout).toContain('set refuses');
      });
      then('the open renders as a tree', () => {
        expect(s.opened.stdout).toMatchSnapshot();
      });
      then('every render of the case matches the snapshot', () => {
        expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
      });
    });
  });

  given(
    '[case2] the loop drives itself, and a sideways depth is refused',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-loop' });
      when(
        '[t0] a reflection is opened, answered at depth 1 and 2, and stopped',
        () => {
          const s = useBeforeAll(async () => {
            open(scene);
            const d1 = setDepth(scene, 1);
            const d2Sideways = setDepth(scene, 2, { why: WHY_SIDEWAYS });
            const afterRefusal = get(scene);
            const d2 = setDepth(scene, 2);
            const d2Again = setDepth(scene, 2);
            const hook = stop(scene);
            return { d1, d2Sideways, afterRefusal, d2, d2Again, hook };
          });
          then(
            '🔴 depth 1 lands and prints the depth-2 question, with the command to answer it',
            () => {
              expect(s.d1.status).toEqual(0);
              expect(s.d1.stdout).toContain('why2, the habit');
              expect(s.d1.stdout).toContain(
                `rhx learn.via.reflect set --slug ${SLUG} --depth 2`,
              );
            },
          );
          then(
            '🔴 a depth 2 that shares no cause word with depth 1 is refused as sideways',
            () => {
              expect(s.d2Sideways.status).toEqual(2);
              expect(s.d2Sideways.stderr).toContain('depth 2 goes sideways');
            },
          );
          then('the refused set recorded naught', () => {
            expect(s.afterRefusal.stdout).toContain('deep 1/7');
          });
          then(
            '🔴 a depth 2 that builds on depth 1 lands at once, with no stop between',
            () => {
              expect(s.d2.status).toEqual(0);
              expect(s.d2.stdout).toContain('--depth 3');
            },
          );
          then(
            'a depth already recorded is refused: records are append-only, and the refusal names how to see what is owed',
            () => {
              expect(s.d2Again.status).toEqual(2);
              expect(s.d2Again.stderr).toContain('already recorded');
              expect(s.d2Again.stderr).toContain(
                'fix: see what is owed: rhx learn.via.reflect get --slug read-before-order',
              );
            },
          );
          then(
            '🔴 the Stop hook holds the stop via exit 2, the next question on stderr',
            () => {
              // exit 2 + stderr: the one block channel a peer Stop hook's exit 2 cannot drop
              expect(s.hook.status).toEqual(2);
              expect(s.hook.stdout).toEqual('');
              expect(s.hook.stderr).toContain('depth 3 is owed');
            },
          );
          then(
            'the next question and the sideways refusal render as trees',
            () => {
              expect(s.d1.stdout).toMatchSnapshot();
              expect(s.d2Sideways.stderr).toMatchSnapshot();
            },
          );
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given('[case3] a depth skipped', () => {
    const scene = genRepo({ slug: 'learn-reflect-skip' });
    when(
      '[t0] depth 3 is set before depth 2, then depth 2 is set in order',
      () => {
        const s = useBeforeAll(async () => {
          open(scene);
          setDepth(scene, 1);
          const skip = setDepth(scene, 3);
          const inOrder = setDepth(scene, 2);
          return { skip, inOrder };
        });
        then('🔴 depth 3 with depth 2 absent is refused', () => {
          expect(s.skip.status).toEqual(2);
          expect(s.skip.stderr).toContain('depth 2 is absent');
          expect(s.skip.stderr).toContain(
            'fix: rhx learn.via.reflect set --slug read-before-order --depth 2',
          );
        });
        then('depth 2, in order, lands', () => {
          expect(s.inOrder.status).toEqual(0);
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case4] a thin or repeated answer', () => {
    const scene = genRepo({ slug: 'learn-reflect-thin' });
    when(
      '[t0] thin and repeated depth 2 answers are set, then a good one',
      () => {
        const s = useBeforeAll(async () => {
          open(scene);
          setDepth(scene, 1);
          const thinWhy = setDepth(scene, 2, {
            why: 'I was in a hurry and did not check.',
          });
          const thinSkep = setDepth(scene, 2, { skepticized: 'maybe not' });
          const sameWhy = setDepth(scene, 2, { why: WHYS[0] });
          const nearWhy = setDepth(scene, 2, {
            why: WHYS[0]!.replace('I sent the order', 'I dispatched the order'),
          });
          const good = setDepth(scene, 2);
          return { thinWhy, thinSkep, sameWhy, nearWhy, good };
        });
        then('🔴 a thin --why is refused', () => {
          expect(s.thinWhy.status).toEqual(2);
          expect(s.thinWhy.stderr).toContain('--why is thin');
        });
        then('🔴 a thin --skepticized is refused', () => {
          expect(s.thinSkep.status).toEqual(2);
          expect(s.thinSkep.stderr).toContain('--skepticized is thin');
        });
        then(
          '🔴 a why that repeats depth 1, verbatim or near it, is refused',
          () => {
            expect(s.sameWhy.status).toEqual(2);
            expect(s.sameWhy.stderr).toContain('repeats depth 1');
            expect(s.nearWhy.status).toEqual(2);
            expect(s.nearWhy.stderr).toContain('repeats depth 1');
          },
        );
        then(
          '🔴 four refused sets recorded naught: a good depth 2 then lands',
          () => {
            expect(s.good.status).toEqual(0);
          },
        );
        then('the thin refusal renders its reasons as leaves', () => {
          expect(s.thinWhy.stderr).toMatchSnapshot();
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case5] depth 7 and the class', () => {
    const scene = genRepo({ slug: 'learn-reflect-class' });
    when(
      '[t0] depth 7 is set with a pr, a file, a date, and then as the class',
      () => {
        const s = useBeforeAll(async () => {
          open(scene);
          climb(scene, 6);
          const withPr = setDepth(scene, 7, {
            why: `${WHYS[6]} See #4821 for how it failed.`,
          });
          const withPrWord = setDepth(scene, 7, {
            why: `${WHYS[6]} It shipped in PR 77 too.`,
          });
          const withFile = setDepth(scene, 7, {
            why: `${WHYS[6]} The rule.always.check.md brief never fired.`,
          });
          const withPath = setDepth(scene, 7, {
            why: `${WHYS[6]} Look under .agent/repo=.this/role=any/briefs for it.`,
          });
          const withDate = setDepth(scene, 7, {
            why: `${WHYS[6]} It first failed on 2026-11-04 at noon.`,
          });
          const withMonth = setDepth(scene, 7, {
            why: `${WHYS[6]} It first failed on Nov 4 at noon.`,
          });
          const asClass = setDepth(scene, 7);
          return {
            withPr,
            withPrWord,
            withFile,
            withPath,
            withDate,
            withMonth,
            asClass,
          };
        });
        then('🔴 depth 7 that names a pr number is refused', () => {
          expect(s.withPr.status).toEqual(2);
          expect(s.withPr.stderr).toContain('a pr number');
          expect(s.withPrWord.status).toEqual(2);
          expect(s.withPrWord.stderr).toContain('a pr number');
        });
        then('🔴 depth 7 that names a file or a path is refused', () => {
          expect(s.withFile.status).toEqual(2);
          expect(s.withFile.stderr).toContain('a file or path');
          expect(s.withPath.status).toEqual(2);
          expect(s.withPath.stderr).toContain('a file or path');
        });
        then('🔴 depth 7 that names a date is refused', () => {
          expect(s.withDate.status).toEqual(2);
          expect(s.withDate.stderr).toContain('a date');
          expect(s.withMonth.status).toEqual(2);
          expect(s.withMonth.stderr).toContain('a date');
        });
        then('depth 7 stated as the class lands', () => {
          expect(s.asClass.status).toEqual(0);
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case6] the wide fixes', () => {
    const scene = genRepo({ slug: 'learn-reflect-wide' });
    when('[t0] wide fixes are set early, out of order, and in order', () => {
      const s = useBeforeAll(async () => {
        open(scene, SLUG, ['--file', 'reflect.md']);
        climb(scene, 6);
        const wideEarly = setWide(scene, 1);
        setDepth(scene, 7);
        const w1 = setWide(scene, 1);
        const w1Again = setWide(scene, 1);
        const w3Skip = setWide(scene, 3);
        const w2Repeat = setWide(scene, 2, { fix: FIXES[0]!.fix });
        const promise = setWide(scene, 2, {
          kind: 'solid',
          fix: 'Next time I will check the pane and remember to read it first, every single tick of the loop.',
        });
        const w2 = setWide(scene, 2);
        const w3 = setWide(scene, 3, { kind: 'fluid', fix: FIXES[4]!.fix });
        // w1 solid, w2 fluid, w3 fluid: 1 solid so far. a fluid at w4 leaves 1 + 3 = 4 within reach: ok. a fluid at w5 leaves 1 + 2 = 3: refused
        const w4 = setWide(scene, 4, { kind: 'fluid', fix: FIXES[6]!.fix });
        const w5Fluid = setWide(scene, 5, {
          kind: 'fluid',
          fix: 'A weekly review row where the commander skims ten orders and flags any that rest on a stale claim.',
        });
        const state = get(scene);
        return {
          wideEarly,
          w1,
          w1Again,
          w3Skip,
          w2Repeat,
          promise,
          w2,
          w3,
          w4,
          w5Fluid,
          state,
        };
      });
      then('🔴 a wide before depth 7 is refused', () => {
        expect(s.wideEarly.status).toEqual(2);
        expect(s.wideEarly.stderr).toContain('wide comes after depth 7');
        expect(s.wideEarly.stderr).toContain(
          'fix: see what is owed: rhx learn.via.reflect get --slug',
        );
      });
      then(
        'wide 1 lands once depth 7 is recorded, and prints the wide-2 call',
        () => {
          expect(s.w1.status).toEqual(0);
          expect(s.w1.stdout).toContain('--wide 2');
        },
      );
      then(
        '🔴 a wide already recorded is refused: records are append-only, and the refusal names how to see what is owed',
        () => {
          expect(s.w1Again.status).toEqual(2);
          expect(s.w1Again.stderr).toContain(
            'wide 1 is already recorded; records are append-only',
          );
          expect(s.w1Again.stderr).toContain(
            'fix: see what is owed: rhx learn.via.reflect get --slug read-before-order',
          );
        },
      );
      then(
        '🔴 a skipped wide, a repeated fix, and a solid fix that is a promise are each refused',
        () => {
          expect(s.w3Skip.stderr).toContain('wide 2 is absent');
          expect(s.w3Skip.stderr).toContain(
            'fix: rhx learn.via.reflect set --slug read-before-order --wide 2',
          );
          expect(s.w2Repeat.stderr).toContain('repeats wide 1');
          expect(s.promise.stderr).toContain('promise held in memory');
        },
      );
      then(
        'three refused sets recorded naught: wide 2, 3, and 4 then land in order',
        () => {
          expect(s.w2.status).toEqual(0);
          expect(s.w3.status).toEqual(0);
          expect(s.w4.status).toEqual(0);
        },
      );
      then('🔴 a fluid fix that puts 4 solid out of reach is refused', () => {
        expect(s.w5Fluid.status).toEqual(2);
        expect(s.w5Fluid.stderr).toContain('out of reach');
        expect(s.state.stdout).toContain('wide 4/7');
      });
      then('every render of the case matches the snapshot', () => {
        expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
      });
    });
  });

  given('[case7] close', () => {
    const scene = genRepo({ slug: 'learn-reflect-close' });
    const file = path.join(scene.repo, 'notes', 'reflect.md');
    when(
      '[t0] a whole reflection is closed, then reopened, set, and read',
      () => {
        const s = useBeforeAll(async () => {
          open(scene, SLUG, ['--file', 'notes/reflect.md']);
          climb(scene, 7);
          const closeAtDeep = run({ scene, args: ['close', '--slug', SLUG] });
          Array.from({ length: 7 }, (_, index) => index + 1).forEach((k) => {
            const result = setWide(scene, k);
            if (result.status !== 0)
              throw new MalfunctionError(`setup: wide ${k} failed`, {
                stderr: result.stderr,
                hint: 'the setup set refused; rebuild (npm run build) so the suite reads a current dist, then read the stderr',
              });
          });
          fs.mkdirSync(path.join(scene.repo, 'notes'), { recursive: true });
          fs.writeFileSync(file, '# my reflections\n\nearlier text\n');
          const closed = run({ scene, args: ['close', '--slug', SLUG] });
          const again = run({ scene, args: ['close', '--slug', SLUG] });
          const afterStop = stop(scene);
          const reopen = open(scene, SLUG);
          const setOnClosed = setDepth(scene, 1);
          const openToHarness = open(scene, 'bad-target-harness', [
            '--file',
            '.claude/reflect.md',
          ]);
          const openToText = open(scene, 'bad-target-text', [
            '--file',
            'notes/reflect.txt',
          ]);
          const isBadTargetUnrecorded = !fs.existsSync(
            path.join(scene.repo, DIR_STATE, 'bad-target-harness.json'),
          );
          return {
            closeAtDeep,
            closed,
            again,
            afterStop,
            reopen,
            setOnClosed,
            openToHarness,
            openToText,
            isBadTargetUnrecorded,
            text: fs.readFileSync(file, 'utf8'),
            view: get(scene),
            isMarkerGone: !fs.existsSync(
              path.join(scene.repo, DIR_STATE, `${SLUG}.open`),
            ),
          };
        });
        then(
          '🔴 close on an incomplete reflection is refused, and names what is owed',
          () => {
            expect(s.closeAtDeep.status).toEqual(2);
            expect(s.closeAtDeep.stderr).toContain('incomplete');
            expect(s.closeAtDeep.stderr).toContain('wides 1..7');
          },
        );
        then(
          'a whole reflection closes: its section lands after the earlier text, read back',
          () => {
            expect(s.closed.status).toEqual(0);
            expect(s.text).toContain('earlier text');
            expect(s.text).toMatch(
              new RegExp(`<!-- learn\\.via\\.reflect:${SLUG}:[0-9a-f]{8} -->`),
            );
            expect(s.text).toContain('#### why7');
            expect(s.text).toContain(WHYS[3]);
            expect(s.text).toContain('#### fix7 · fluid · owner: role=coach');
            expect(s.text.match(/learn\.via\.reflect:/g)?.length).toEqual(1);
          },
        );
        then('the section carries dates, never hours', () => {
          expect(s.text).not.toMatch(/T\d{2}:\d{2}/);
        });
        then('a second close is refused, and appends naught', () => {
          expect(s.again.status).toEqual(2);
          expect(s.again.stderr).toContain('already closed');
        });
        then(
          '🔴 a closed slug refuses open and set, and names the fix: a new slug for a class that returns',
          () => {
            expect(s.reopen.status).toEqual(2);
            expect(s.reopen.stderr).toContain('is closed');
            expect(s.reopen.stderr).toContain(`open --slug ${SLUG}-again`);
            expect(s.setOnClosed.status).toEqual(2);
            expect(s.setOnClosed.stderr).toContain(`open --slug ${SLUG}-again`);
          },
        );
        then(
          '🔴 a bad --file target refuses at open, before any answer is recorded',
          () => {
            expect(s.openToHarness.status).toEqual(2);
            expect(s.openToHarness.stderr).toContain('sits inside .claude/');
            expect(s.openToHarness.stderr).toContain('pass a --file .md path');
            expect(s.openToText.status).toEqual(2);
            expect(s.openToText.stderr).toContain('is not a .md file');
            expect(s.isBadTargetUnrecorded).toEqual(true);
          },
        );
        then('get renders the whole reflection', () => {
          expect(s.view.stdout).toContain('state = closed');
          expect(s.view.stdout).toContain('solid 4 (4+ needed)');
        });
        then('🔴 get closes each list with a last-child glyph', () => {
          expect(s.view.stdout).toContain('│  └─ 7 (turn');
          expect(s.view.stdout).toMatch(/│ {2}└─ 7 · \w+ · owner/);
        });
        then(
          '🔴 a closed reflection drops its marker, so the Stop hook lets the stop pass silent',
          () => {
            expect(s.isMarkerGone).toEqual(true);
            expect(s.afterStop.status).toEqual(0);
            expect(s.afterStop.stdout).toEqual('');
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case8] the Stop hook', () => {
    const sceneNone = genRepo({ slug: 'learn-reflect-hook-none' });
    const sceneOpen = genRepo({ slug: 'learn-reflect-hook-open' });
    when(
      '[t0] the stop hook is called with none open, by hand, and across records',
      () => {
        const s = useBeforeAll(async () => {
          const noReflection = stop(sceneNone);
          open(sceneOpen);
          const byHand = run({
            scene: sceneOpen,
            args: ['--when', 'hook.onStop'],
          });
          const turnAfterHand = getOneTurnOf(sceneOpen);
          const blocks = [
            stop(sceneOpen),
            stop(sceneOpen),
            stop(sceneOpen),
            stop(sceneOpen),
          ];
          const lifted = setDepth(sceneOpen, 1);
          const afterRecord = stop(sceneOpen);
          const badWhen = run({
            scene: sceneOpen,
            args: ['--when', 'hook.onPrompt'],
          });
          return {
            noReflection,
            byHand,
            turnAfterHand,
            blocks,
            lifted,
            afterRecord,
            badWhen,
          };
        });
        then(
          'with no reflection open the hook is silent and writes no state',
          () => {
            expect(s.noReflection.status).toEqual(0);
            expect(s.noReflection.stdout).toEqual('');
            expect(fs.existsSync(path.join(sceneNone.repo, DIR_STATE))).toEqual(
              false,
            );
          },
        );
        then('🔴 a call by hand, with no hook payload, moves no turn', () => {
          expect(s.byHand.status).toEqual(0);
          expect(s.byHand.stdout).toEqual('');
          expect(s.turnAfterHand).toEqual(0);
        });
        then(
          '🔴 a stop with no record is blocked twice, then lifted so a stuck reflection never traps the seat',
          () => {
            expect(s.blocks[0]!.status).toEqual(2);
            expect(s.blocks[0]!.stderr).toContain('depth 1 is owed');
            expect(s.blocks[0]!.stderr).toContain(
              'this block lifts after 2 stops',
            );
            expect(s.blocks[1]!.status).toEqual(2);
            expect(s.blocks[1]!.stderr).toContain('depth 1 is owed');
          },
        );
        then(
          '🔴 the lift is loud: the second hold says it is the last, and how to resume or drop it',
          () => {
            expect(s.blocks[1]!.stderr).toContain('this is the last hold');
            expect(s.blocks[1]!.stderr).toContain('the next stop passes');
            expect(s.blocks[1]!.stderr).toContain(
              `rhx learn.via.reflect get --slug ${SLUG}`,
            );
            expect(s.blocks[1]!.stderr).toContain(
              `rhx learn.via.reflect del --slug ${SLUG}`,
            );
          },
        );
        then(
          '🔴 the third stop passes silent, and so does every stop after it',
          () => {
            expect(s.blocks[2]!.status).toEqual(0);
            expect(s.blocks[2]!.stdout).toEqual('');
            expect(s.blocks[2]!.stderr).toEqual('');
            expect(s.blocks[3]!.status).toEqual(0);
            expect(s.blocks[3]!.stderr).toEqual('');
          },
        );
        then(
          'a record after a lift resets it: the next stop blocks again with depth 2',
          () => {
            expect(s.lifted.status).toEqual(0);
            expect(s.afterRecord.status).toEqual(2);
            expect(s.afterRecord.stderr).toContain('depth 2 is owed');
          },
        );
        then('--when takes only hook.onStop', () => {
          expect(s.badWhen.status).toEqual(2);
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
    const sceneLate = genRepo({ slug: 'learn-reflect-hook-late' });
    when(
      '[t1] the stop hook fires once a wide is owed, then once the close is owed, and the list reads each row',
      () => {
        const s = useBeforeAll(async () => {
          open(sceneLate);
          climb(sceneLate, 7);
          const listWideOwed = run({ scene: sceneLate, args: ['get'] });
          const holdWide = stop(sceneLate);
          Array.from({ length: 7 }, (_, index) => index + 1).forEach((k) => {
            const result = setWide(sceneLate, k);
            if (result.status !== 0)
              throw new MalfunctionError(`setup: wide ${k} failed`, {
                stderr: result.stderr,
                hint: 'the setup set refused; rebuild (npm run build), then read the stderr',
              });
          });
          const listCloseOwed = run({ scene: sceneLate, args: ['get'] });
          const holdClose = stop(sceneLate);
          const closed = run({
            scene: sceneLate,
            args: ['close', '--slug', SLUG, '--file', 'notes/late.md'],
          });
          const listClosed = run({ scene: sceneLate, args: ['get'] });
          const delClosed = run({
            scene: sceneLate,
            args: ['del', '--slug', SLUG],
          });
          return {
            listWideOwed,
            holdWide,
            listCloseOwed,
            holdClose,
            closed,
            listClosed,
            delClosed,
          };
        });
        then('🔴 with a wide owed, the hold asks for one more fix', () => {
          expect(s.holdWide.status).toEqual(2);
          expect(s.holdWide.stderr).toContain('wide 1 is owed');
          expect(s.holdWide.stderr).toContain(
            'name one more fix, unlike the fixes so far',
          );
          expect(s.holdWide.stderr).toContain('--wide 1');
        });
        then(
          '🔴 with the close owed, the hold names close and asks for the file none was given',
          () => {
            expect(s.holdClose.status).toEqual(2);
            expect(s.holdClose.stderr).toContain('the reflection is whole');
            expect(s.holdClose.stderr).toContain(
              `rhx learn.via.reflect close --slug ${SLUG} --file '<reflection md>'`,
            );
          },
        );
        then('the list names the owed wide, then the owed close', () => {
          expect(s.listWideOwed.status).toEqual(0);
          expect(s.listWideOwed.stdout).toContain('wide 1');
          expect(s.listCloseOwed.status).toEqual(0);
          expect(s.listCloseOwed.stdout).toContain('close');
        });
        then(
          'a closed reflection lists as closed, and del over it says what it was',
          () => {
            expect(s.closed.status).toEqual(0);
            expect(s.listClosed.status).toEqual(0);
            expect(s.listClosed.stdout).toContain(SLUG);
            expect(s.delClosed.status).toEqual(0);
            expect(s.delClosed.stdout).toContain('status = dropped');
            expect(s.delClosed.stdout).toContain('was = closed');
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case9] an unknown flag or verb', () => {
    const scene = genRepo({ slug: 'learn-reflect-args' });
    when('[t0] a bad flag, a bad verb, and a bare slug flag are passed', () => {
      const s = useBeforeAll(async () => ({
        badFlag: run({ scene, args: ['open', '--slug', SLUG, '--bogus', 'x'] }),
        badVerb: run({ scene, args: ['nuke'] }),
        noVerb: run({ scene, args: [] }),
        noValue: run({ scene, args: ['open', '--slug'] }),
      }));
      then('each is refused, exit 2, and names its fix', () => {
        [s.badFlag, s.badVerb, s.noVerb, s.noValue].forEach((refused) => {
          expect(refused.status).toEqual(2);
          expect(refused.stderr).toContain(
            '✋ ConstraintError: learn.via.reflect:',
          );
        });
        expect(s.noValue.stderr).toContain("pass it as --slug '<value>'");
      });
      then('every render of the case matches the snapshot', () => {
        expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
      });
    });
  });

  given(
    '[case10] a stop with no reflection open, on a seat that pays per stop',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-no-node' });
      /**
       * .mock = a `node` on PATH that only touches a file
       * .why = the claim is that a stop with no reflection open exits in bash BEFORE node starts;
       *        only a spy at the node boundary can observe an absent spawn. the teeth half proves
       *        the same spy IS touched once a reflection is open
       * .real = every other given in this suite runs the real cli through the real shim
       */
      const dirStub = genTempDir({ slug: 'learn-reflect-no-node-stub' });
      const fileTouched = path.join(dirStub, 'node.touched');
      fs.writeFileSync(
        path.join(dirStub, 'node'),
        `#!/usr/bin/env bash\ntouch "${fileTouched}"\nexit 0\n`,
        { mode: 0o755 },
      );
      when(
        '[t0] the stop hook is called with none open, then with one open',
        () => {
          const s = useBeforeAll(async () => {
            const none = run({
              scene,
              args: ['--when', 'hook.onStop'],
              stdin: JSON.stringify({
                hook_event_name: 'Stop',
                session_id: 'sess-1',
              }),
              pathPrefix: dirStub,
            });
            const isNodeAfterNone = fs.existsSync(fileTouched);
            open(scene);
            const withOpen = run({
              scene,
              args: ['--when', 'hook.onStop'],
              stdin: JSON.stringify({
                hook_event_name: 'Stop',
                session_id: 'sess-1',
              }),
              pathPrefix: dirStub,
            });
            return {
              none,
              withOpen,
              isNodeAfterNone,
              isNodeAfterOpen: fs.existsSync(fileTouched),
            };
          });
          then('🔴 the shim exits 0 before node starts', () => {
            expect(s.none.status).toEqual(0);
            expect(s.none.stdout).toEqual('');
            expect(s.isNodeAfterNone).toEqual(false);
          });
          then(
            '🔴 the clamp has teeth: with a reflection open, the same stop starts node',
            () => {
              expect(s.isNodeAfterOpen).toEqual(true);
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
    '[case11] two reflections open: the oldest holds the stop, the other waits its turn',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-two-open' });
      when(
        '[t0] two reflections are opened, answered, stopped, and the head is dropped',
        () => {
          const s = useBeforeAll(async () => {
            open(scene, 'alpha');
            open(scene, 'beta');
            const stops = [1, 2, 3, 4].map((n) => {
              setDepth(scene, n, undefined, 'alpha');
              return stop(scene);
            });
            const isBetaMarkerKept = fs.existsSync(
              path.join(scene.repo, DIR_STATE, 'beta.open'),
            );
            const betaStalls = JSON.parse(
              fs.readFileSync(
                path.join(scene.repo, DIR_STATE, 'beta.json'),
                'utf8',
              ),
            ).stalls;
            const dropped = run({ scene, args: ['del', '--slug', 'alpha'] });
            const afterDrop = stop(scene);
            return {
              stops,
              isBetaMarkerKept,
              betaStalls,
              dropped,
              afterDrop,
            };
          });
          then(
            '🔴 every stop asks the head only; the peer is named as queued, never asked',
            () => {
              s.stops.forEach((thisStop, index) => {
                expect(thisStop.status).toEqual(2);
                expect(thisStop.stderr).toContain(
                  `alpha: depth ${index + 2} is owed`,
                );
                expect(thisStop.stderr).toContain('1 more reflection open');
                expect(thisStop.stderr).not.toContain('beta:');
              });
            },
          );
          then(
            '🔴 the peer that was never asked never stalls: it stays live, its marker kept',
            () => {
              expect(s.betaStalls).toEqual(0);
              expect(s.isBetaMarkerKept).toEqual(true);
            },
          );
          then('once the head is dropped, the peer holds the next stop', () => {
            expect(s.dropped.status).toEqual(0);
            expect(s.afterDrop.status).toEqual(2);
            expect(s.afterDrop.stderr).toContain('beta: depth 1 is owed');
            expect(s.afterDrop.stderr).not.toContain('more reflection');
          });
          then(
            'the held stop is snapped, so a reviewer sees the block as a human would',
            () => {
              expect(s.stops[2]!.stderr).toMatchSnapshot();
            },
          );
        },
      );
    },
  );

  given('[case12] del drops a reflection opened by mistake', () => {
    const scene = genRepo({ slug: 'learn-reflect-del' });
    when('[t0] a reflection is opened, dropped, and dropped again', () => {
      const s = useBeforeAll(async () => {
        open(scene, 'typo-slug');
        const listRows = run({ scene, args: ['get'] });
        const dropped = run({ scene, args: ['del', '--slug', 'typo-slug'] });
        const isGone =
          !fs.existsSync(path.join(scene.repo, DIR_STATE, 'typo-slug.json')) &&
          !fs.existsSync(path.join(scene.repo, DIR_STATE, 'typo-slug.open'));
        const afterStop = stop(scene);
        const again = run({ scene, args: ['del', '--slug', 'typo-slug'] });
        const listEmpty = run({ scene, args: ['get'] });
        return { listRows, dropped, isGone, afterStop, again, listEmpty };
      });
      then('get with no slug, while one is live, lists it as a row', () => {
        expect(s.listRows.status).toEqual(0);
        expect(s.listRows.stdout).toContain('typo-slug');
      });
      then('get with no slug, once none is left, says so plainly', () => {
        expect(s.listEmpty.status).toEqual(0);
        expect(s.listEmpty.stdout).toContain('reflections = none');
      });
      then('🔴 del removes the record and the marker, and says so', () => {
        expect(s.dropped.status).toEqual(0);
        expect(s.dropped.stdout).toContain('status = dropped');
        expect(s.isGone).toEqual(true);
      });
      then('the next stop passes silent: naught is left to block it', () => {
        expect(s.afterStop.stdout).toEqual('');
      });
      then(
        'a del of a slug that is not there is refused, exit 2, with how to list',
        () => {
          expect(s.again.status).toEqual(2);
          expect(s.again.stderr).toContain("no reflection 'typo-slug'");
        },
      );
      then('every render of the case matches the snapshot', () => {
        expect(
          asLearnerRunsStable({
            runs: {
              listRows: s.listRows,
              dropped: s.dropped,
              again: s.again,
              listEmpty: s.listEmpty,
            },
          }),
        ).toMatchSnapshot();
      });
    });
  });

  given(
    '[case13] a stray marker with no record behind it, as a crash or a hand rm leaves',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-stray-marker' });
      /**
       * .mock = a `node` on PATH that only touches a file, for the second stop alone
       * .why = the claim is that the shim exits in bash BEFORE node starts; only a spy at the
       *        node boundary can observe an absent spawn. the first stop runs the real cli
       * .real = every other given in this suite runs the real cli through the real shim
       */
      const dirStub = genTempDir({ slug: 'learn-reflect-stray-marker-stub' });
      const fileTouched = path.join(dirStub, 'node.touched');
      fs.writeFileSync(
        path.join(dirStub, 'node'),
        `#!/usr/bin/env bash\ntouch "${fileTouched}"\nexit 0\n`,
        { mode: 0o755 },
      );
      when('[t0] the stop hook is called twice over a stray marker', () => {
        const s = useBeforeAll(async () => {
          fs.mkdirSync(path.join(scene.repo, DIR_STATE), { recursive: true });
          fs.writeFileSync(path.join(scene.repo, DIR_STATE, 'ghost.open'), '');
          const healed = stop(scene);
          const isMarkerGone = !fs.existsSync(
            path.join(scene.repo, DIR_STATE, 'ghost.open'),
          );
          const after = run({
            scene,
            args: ['--when', 'hook.onStop'],
            stdin: JSON.stringify({
              hook_event_name: 'Stop',
              session_id: 'sess-1',
            }),
            pathPrefix: dirStub,
          });
          return {
            healed,
            isMarkerGone,
            after,
            isNodeAfter: fs.existsSync(fileTouched),
          };
        });
        then('🔴 the stop that finds it passes silent and clears it', () => {
          expect(s.healed.status).toEqual(0);
          expect(s.healed.stderr).toEqual('');
          expect(s.isMarkerGone).toEqual(true);
        });
        then(
          '🔴 so the next stop exits before node, as if none was ever open',
          () => {
            expect(s.after.status).toEqual(0);
            expect(s.after.stdout).toEqual('');
            expect(s.isNodeAfter).toEqual(false);
          },
        );
        then('every render of the case matches the snapshot', () => {
          expect(
            asLearnerRunsStable({ runs: { healed: s.healed, after: s.after } }),
          ).toMatchSnapshot();
        });
      });
    },
  );

  given('[case14] a reflection opened with no --file', () => {
    const scene = genRepo({ slug: 'learn-reflect-file-late' });
    const file = path.join(scene.repo, 'notes', 'late.md');
    when(
      '[t0] a reflection is opened, answered, and closed with no file, then with a file',
      () => {
        const s = useBeforeAll(async () => {
          const opened = open(scene);
          const viewNoFile = get(scene);
          climb(scene, 7);
          Array.from({ length: 7 }, (_, index) => index + 1).forEach((k) => {
            const result = setWide(scene, k);
            if (result.status !== 0)
              throw new MalfunctionError(`setup: wide ${k} failed`, {
                stderr: result.stderr,
                hint: 'the setup set refused; rebuild (npm run build) so the suite reads a current dist, then read the stderr',
              });
          });
          const closeNoFile = run({ scene, args: ['close', '--slug', SLUG] });
          fs.mkdirSync(path.join(scene.repo, 'notes'), { recursive: true });
          fs.writeFileSync(file, '# notes\n');
          const closeWithFile = run({
            scene,
            args: ['close', '--slug', SLUG, '--file', 'notes/late.md'],
          });
          return {
            opened,
            viewNoFile,
            closeNoFile,
            closeWithFile,
            text: fs.readFileSync(file, 'utf8'),
          };
        });
        then('🔴 open says up front that close still owes a file', () => {
          expect(s.opened.status).toEqual(0);
          expect(s.opened.stdout).toContain(
            'file = none yet: close owes --file <reflection md>',
          );
        });
        then('get names the absent file in the same words open used', () => {
          expect(s.viewNoFile.status).toEqual(0);
          expect(s.viewNoFile.stdout).toContain(
            'file = none yet: close owes --file <reflection md>',
          );
        });
        then(
          '🔴 get on a fresh reflection says none yet, never an empty label',
          () => {
            expect(s.viewNoFile.stdout).toContain('├─ deep = none yet');
            expect(s.viewNoFile.stdout).toContain('├─ wide = none yet');
          },
        );
        then(
          'a whole reflection with no file is refused at close, and the refusal names the fix',
          () => {
            expect(s.closeNoFile.status).toEqual(2);
            expect(s.closeNoFile.stderr).toContain('no reflection file');
            expect(s.closeNoFile.stderr).toContain(
              "fix: pass --file '<reflection md>' (here, or at open)",
            );
          },
        );
        then('🔴 a --file given at close lands the section', () => {
          expect(s.closeWithFile.status).toEqual(0);
          expect(s.text).toContain(`<!-- learn.via.reflect:${SLUG}:`);
        });
        then('every render of the case matches the snapshot', () => {
          expect(
            asLearnerRunsStable({
              runs: {
                opened: s.opened,
                viewNoFile: s.viewNoFile,
                closeNoFile: s.closeNoFile,
                closeWithFile: s.closeWithFile,
              },
            }),
          ).toMatchSnapshot();
        });
      },
    );
  });

  given(
    '[case15] each malformed call is refused with its fix, and get lists every reflection',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-malformed' });
      when(
        '[t0] malformed open, set, close, and hook calls are made around two open reflections',
        () => {
          const s = useBeforeAll(async () => {
            const openNoSlug = run({ scene, args: ['open', '--about', ABOUT] });
            const openAboutTwoLines = run({
              scene,
              args: [
                'open',
                '--slug',
                'two-lines',
                '--about',
                'an order was sent\nbefore the pane was read',
              ],
            });
            open(scene);
            open(scene, 'peer-class');
            const list = run({ scene, args: ['get'] });
            const setNoWhy = run({
              scene,
              args: ['set', '--slug', SLUG, '--depth', '1'],
            });
            const setNoSkep = run({
              scene,
              args: ['set', '--slug', SLUG, '--depth', '1', '--why', WHYS[0]!],
            });
            const setNeither = run({ scene, args: ['set', '--slug', SLUG] });
            const setBoth = run({
              scene,
              args: ['set', '--slug', SLUG, '--depth', '1', '--wide', '1'],
            });
            const setDepthPastRange = setDepth(scene, 8, {
              why: WHYS[0],
              skepticized: SKEPS[0],
            });
            const setDepthNotInteger = run({
              scene,
              args: [
                'set',
                '--slug',
                SLUG,
                '--depth',
                'abc',
                '--why',
                WHYS[0]!,
                '--skepticized',
                SKEPS[0]!,
              ],
            });
            const getAbsent = get(scene, 'no-such-class');
            const closeAbsent = run({
              scene,
              args: ['close', '--slug', 'no-such-class'],
            });
            climb(scene, 7);
            const asWideArgs = (input: { k: string; drop: string | null }) =>
              [
                'set',
                '--slug',
                SLUG,
                '--wide',
                input.k,
                '--fix',
                FIXES[0]!.fix,
                '--kind',
                FIXES[0]!.kind,
                '--owner',
                FIXES[0]!.owner,
              ].filter(
                // drop the named flag and the value right after it
                (arg, index, all) =>
                  input.drop === null ||
                  (arg !== input.drop && all[index - 1] !== input.drop),
              );
            const setWidePastRange = run({
              scene,
              args: asWideArgs({ k: '8', drop: null }),
            });
            const setWideKindWet = run({
              scene,
              args: [
                ...asWideArgs({ k: '1', drop: '--kind' }),
                '--kind',
                'wet',
              ],
            });
            const setWideFixThin = setWide(scene, 1, { fix: 'tidy it' });
            const setWideNoOwner = run({
              scene,
              args: asWideArgs({ k: '1', drop: '--owner' }),
            });
            const setWideNoFix = run({
              scene,
              args: [
                'set',
                '--slug',
                SLUG,
                '--wide',
                '1',
                '--kind',
                'solid',
                '--owner',
                'role=any',
              ],
            });
            Array.from({ length: 7 }, (_, index) => index + 1).forEach((k) => {
              const result = setWide(scene, k);
              if (result.status !== 0)
                throw new MalfunctionError(`setup: wide ${k} failed`, {
                  stderr: result.stderr,
                  hint: 'the setup set refused; rebuild (npm run build) so the suite reads a current dist, then read the stderr',
                });
            });
            const closeToHarness = run({
              scene,
              args: ['close', '--slug', SLUG, '--file', '.claude/notes.md'],
            });
            const viewAfterBadClose = get(scene);
            const hookWithVerb = run({
              scene,
              args: ['get', '--when', 'hook.onStop'],
              stdin: JSON.stringify({
                hook_event_name: 'Stop',
                session_id: 'sess-1',
              }),
            });
            return {
              openNoSlug,
              openAboutTwoLines,
              list,
              setNoWhy,
              setNoSkep,
              setNeither,
              setBoth,
              setDepthPastRange,
              setDepthNotInteger,
              getAbsent,
              closeAbsent,
              setWidePastRange,
              setWideKindWet,
              setWideFixThin,
              setWideNoOwner,
              setWideNoFix,
              closeToHarness,
              viewAfterBadClose,
              hookWithVerb,
            };
          });
          then('an open with no --slug is refused and names --help', () => {
            expect(s.openNoSlug.status).toEqual(2);
            expect(s.openNoSlug.stderr).toContain('--slug <class> is required');
            expect(s.openNoSlug.stderr).toContain(
              'fix: rhx learn.via.reflect --help',
            );
          });
          then('an --about of two lines is refused', () => {
            expect(s.openAboutTwoLines.status).toEqual(2);
            expect(s.openAboutTwoLines.stderr).toContain('--about is one line');
          });
          then(
            '🔴 a bare get lists each reflection on its own row, with the turn as a leaf',
            () => {
              expect(s.list.status).toEqual(0);
              expect(s.list.stdout).toContain('📜 learn.via.reflect get\n');
              expect(s.list.stdout).toContain('├─ turn = 0');
              expect(s.list.stdout).toContain(SLUG);
              expect(s.list.stdout).toContain('peer-class');
            },
          );
          then('a depth with no --why, or no --skepticized, is refused', () => {
            expect(s.setNoWhy.status).toEqual(2);
            expect(s.setNoWhy.stderr).toContain('--why is required');
            expect(s.setNoSkep.status).toEqual(2);
            expect(s.setNoSkep.stderr).toContain('--skepticized is required');
          });
          then(
            'a set with neither --depth nor --wide, or with both, is refused',
            () => {
              expect(s.setNeither.status).toEqual(2);
              expect(s.setNeither.stderr).toContain(
                'set takes --depth N (with --why, --skepticized) or --wide K',
              );
              expect(s.setBoth.status).toEqual(2);
              expect(s.setBoth.stderr).toContain(
                '--depth and --wide are separate records: one per call',
              );
            },
          );
          then(
            '🔴 a --depth or --wide out of 1..7, or not an integer, is refused and names the range',
            () => {
              expect(s.setDepthPastRange.status).toEqual(2);
              expect(s.setDepthPastRange.stderr).toContain(
                '--depth takes an integer 1..7, not 8',
              );
              expect(s.setDepthNotInteger.status).toEqual(2);
              expect(s.setDepthNotInteger.stderr).toContain(
                '--depth takes an integer 1..7',
              );
              expect(s.setWidePastRange.status).toEqual(2);
              expect(s.setWidePastRange.stderr).toContain(
                '--wide takes an integer 1..7, not 8',
              );
            },
          );
          then(
            '🔴 get or close of a slug that names no reflection is refused',
            () => {
              expect(s.getAbsent.status).toEqual(2);
              expect(s.getAbsent.stderr).toContain(
                "no reflection 'no-such-class'",
              );
              expect(s.closeAbsent.status).toEqual(2);
              expect(s.closeAbsent.stderr).toContain(
                "no reflection 'no-such-class'",
              );
            },
          );
          then(
            'a wide with an unknown --kind, a thin --fix, or no --owner is refused, and naught lands',
            () => {
              expect(s.setWideKindWet.status).toEqual(2);
              expect(s.setWideKindWet.stderr).toContain(
                "--kind takes solid | fluid, not 'wet'",
              );
              expect(s.setWideFixThin.status).toEqual(2);
              expect(s.setWideFixThin.stderr).toContain('wide 1 refused');
              expect(s.setWideNoOwner.status).toEqual(2);
              expect(s.setWideNoOwner.stderr).toContain('wide 1 refused');
            },
          );
          then('a wide with no --fix is refused', () => {
            expect(s.setWideNoFix.status).toEqual(2);
            expect(s.setWideNoFix.stderr).toContain('--fix is required');
          });
          then(
            '🔴 a bad --file at close is refused, and the whole reflection stays open',
            () => {
              expect(s.closeToHarness.status).toEqual(2);
              expect(s.closeToHarness.stderr).toContain('sits inside .claude/');
              expect(s.viewAfterBadClose.stdout).toContain(
                'state = whole, close owed',
              );
              expect(s.viewAfterBadClose.stdout).toContain(
                'file = none yet: close owes --file <reflection md>',
              );
            },
          );
          then('a verb beside --when is refused', () => {
            expect(s.hookWithVerb.status).toEqual(2);
            expect(s.hookWithVerb.stderr).toContain(
              "--when takes no verb, got 'get'",
            );
          });
          then('every render of the case matches the snapshot', () => {
            expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
          });
        },
      );
    },
  );

  given('[case16] a seat whose cwd sits outside any git work tree', () => {
    const scene = useBeforeAll(async () => {
      const repo = genTempDir({ slug: 'learn-reflect-no-git' });
      fs.mkdirSync(path.join(repo, 'node_modules'), { recursive: true });
      fs.symlinkSync(
        REPO_ROOT,
        path.join(repo, 'node_modules', 'rhachet-roles-bhrain'),
      );
      const config = genTempDir({ slug: 'learn-reflect-no-git-config' });
      return { repo, config };
    });
    when('[t0] a reflection is opened there', () => {
      const s = useBeforeAll(async () => {
        const gitProbe = spawnSync('git', ['rev-parse', '--show-toplevel'], {
          cwd: scene.repo,
          encoding: 'utf-8',
        });
        const opened = open(scene);
        const isStateUnderCwd = fs.existsSync(
          path.join(scene.repo, DIR_STATE, `${SLUG}.json`),
        );
        return { gitProbe, opened, isStateUnderCwd };
      });
      then('the scene is truly outside git: rev-parse exits 128', () => {
        expect(s.gitProbe.status).toEqual(128);
      });
      then('open succeeds, with the cwd taken as the root', () => {
        expect(s.opened.status).toEqual(0);
        expect(s.isStateUnderCwd).toEqual(true);
      });
      then('every render of the case matches the snapshot', () => {
        expect(
          asLearnerRunsStable({ runs: { opened: s.opened } }),
        ).toMatchSnapshot();
      });
    });
  });

  given(
    '[case17] a record that does not read, as a write cut short leaves',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-corrupt-record' });
      when('[t0] the Stop hook fires over it, then it is dropped', () => {
        const s = useBeforeAll(async () => {
          fs.mkdirSync(path.join(scene.repo, DIR_STATE), { recursive: true });
          fs.writeFileSync(
            path.join(scene.repo, DIR_STATE, 'cut-short.json'),
            '{"slug": "cut-short", "depths": [',
          );
          fs.writeFileSync(
            path.join(scene.repo, DIR_STATE, 'cut-short.open'),
            '',
          );
          const stopped = stop(scene);
          const isMarkerKept = fs.existsSync(
            path.join(scene.repo, DIR_STATE, 'cut-short.open'),
          );
          const dropped = run({ scene, args: ['del', '--slug', 'cut-short'] });
          const isGone =
            !fs.existsSync(
              path.join(scene.repo, DIR_STATE, 'cut-short.json'),
            ) &&
            !fs.existsSync(path.join(scene.repo, DIR_STATE, 'cut-short.open'));
          return { stopped, isMarkerKept, dropped, isGone };
        });
        then(
          '🔴 the stop passes, names the record that does not read, and names its del',
          () => {
            expect(s.stopped.status).toEqual(0);
            expect(s.stopped.stderr).toContain(
              'skipped a record that does not read',
            );
            expect(s.stopped.stderr).toContain(
              'rhx learn.via.reflect del --slug cut-short',
            );
          },
        );
        then('its marker is kept, so each stop names it until a del', () => {
          expect(s.isMarkerKept).toEqual(true);
        });
        then('🔴 del drops it and says it was a corrupt record', () => {
          expect(s.dropped.status).toEqual(0);
          expect(s.dropped.stdout).toContain(
            'was = unreadable (a corrupt record)',
          );
          expect(s.isGone).toEqual(true);
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      });
    },
  );

  given(
    '[case18] a close that faulted after its section landed, before its record was marked',
    () => {
      const scene = genRepo({ slug: 'learn-reflect-close-retry' });
      const file = path.join(scene.repo, 'notes', 'retry.md');
      when(
        '[t0] the close is run again over the section it already wrote',
        () => {
          const s = useBeforeAll(async () => {
            fs.mkdirSync(path.join(scene.repo, 'notes'), { recursive: true });
            fs.writeFileSync(file, '# notes\n');
            open(scene, SLUG, ['--file', 'notes/retry.md']);
            climb(scene, 7);
            Array.from({ length: 7 }, (_, index) => index + 1).forEach((k) => {
              const result = setWide(scene, k);
              if (result.status !== 0)
                throw new MalfunctionError(`setup: wide ${k} failed`, {
                  stderr: result.stderr,
                  hint: 'the setup set refused; rebuild (npm run build) so the suite reads a current dist, then read the stderr',
                });
            });
            const closed = run({ scene, args: ['close', '--slug', SLUG] });

            // the fault: the section landed, but the record was never marked closed
            const fileRecord = path.join(scene.repo, DIR_STATE, `${SLUG}.json`);
            fs.writeFileSync(
              fileRecord,
              JSON.stringify({
                ...JSON.parse(fs.readFileSync(fileRecord, 'utf8')),
                closedAt: null,
              }),
            );
            const retried = run({ scene, args: ['close', '--slug', SLUG] });
            return {
              closed,
              retried,
              text: fs.readFileSync(file, 'utf8'),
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
          then('🔴 the file holds the section once, never twice', () => {
            expect(
              s.text.split(`<!-- learn.via.reflect:${SLUG}:`).length - 1,
            ).toEqual(1);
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
