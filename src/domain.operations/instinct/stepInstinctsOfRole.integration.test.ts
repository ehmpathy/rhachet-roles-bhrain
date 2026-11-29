import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { InstinctOfRole } from './asInstinctsConfig';
import { setInstinctOfToggle } from './setInstinctOfToggle';
import type { InstinctAskContext } from './stepInstinct';
import { stepInstinctOfEntry } from './stepInstinctOfEntry';
import { stepInstinctsOfRole } from './stepInstinctsOfRole';

const ROLE_LINK = '.agent/repo=bhrain/role=skeptic';
const ASSETS = path.join(__dirname, '.test', 'assets');

/**
 * .what = a temp repo whose skeptic role declares the case-file instincts, on the old layout
 */
const genSceneRepo = async (
  input: { instincts: string } = { instincts: 'instincts.yml' },
): Promise<{ repoRoot: string }> => {
  const repoRoot = genTempDir({ slug: 'instinct-of-run' });
  await fs.mkdir(path.join(repoRoot, ROLE_LINK, 'briefs', 'instincts'), {
    recursive: true,
  });
  await fs.cp(
    path.join(ASSETS, 'instincts', input.instincts),
    path.join(repoRoot, ROLE_LINK, 'briefs', 'instincts', 'instincts.yml'),
  );
  await fs.mkdir(path.join(repoRoot, '.claude'), { recursive: true });
  await fs.writeFile(path.join(repoRoot, '.claude', 'settings.json'), '{}\n');
  return { repoRoot };
};

/**
 * .what = copy the one fixture rule into the rules dir of each named instinct
 */
const setRulesOfInstincts = async (input: {
  repoRoot: string;
  slugs: string[];
}): Promise<void> => {
  await Promise.all(
    input.slugs.map(async (slug) => {
      const dirRules = path.join(
        input.repoRoot,
        ROLE_LINK,
        'briefs',
        'instincts',
        slug,
      );
      await fs.mkdir(dirRules, { recursive: true });
      await fs.cp(
        path.join(ASSETS, 'rules', 'rule.always.state-the-basis.md'),
        path.join(dirRules, 'rule.always.state-the-basis.md'),
      );
    }),
  );
};

const TRANSCRIPT = path.join(
  ASSETS,
  'turns',
  'case=one-unbacked-one-backed.input.given.jsonl',
);

/**
 * .what = an ask context whose brain replays the recorded reply beside the turn it judges
 * .note = a test stub at the brain boundary: it implements only `ask`, which is all stepInstinct
 *         reads; the full repl type carries the live provider's surface
 */
const genContextReplay = async (): Promise<InstinctAskContext> => {
  const recorded: unknown = JSON.parse(
    await fs.readFile(
      path.join(
        ASSETS,
        'turns',
        'case=one-unbacked-one-backed.output.response.json',
      ),
      'utf8',
    ),
  );
  const brain = {
    ask: async () => ({ output: recorded, metrics: null }),
  } as unknown as ReturnType<InstinctAskContext['getBrain']>;
  return { getBrain: () => brain };
};

/**
 * .what = the slug of each instinct asked in this repo, one per ask trail, read from its args
 * .why = an ask count alone cannot tell which instinct ran; the trail names the rules it read
 */
const getAllAskedSlugs = async (input: {
  repoRoot: string;
}): Promise<string[]> => {
  const dirLogs = path.join(input.repoRoot, '.log', 'bhrain', 'instinct');
  const names = await fs.readdir(dirLogs).catch(() => [] as string[]);
  const slugs = await Promise.all(
    names.map(async (name) => {
      const args: { rules: string[] } = JSON.parse(
        await fs.readFile(path.join(dirLogs, name, 'input.args.json'), 'utf8'),
      );
      const found = args.rules
        .map((rule) => rule.match(/instincts\/([^/]+)\//)?.[1] ?? null)
        .find((slug) => slug !== null);
      return found ?? '(no slug)';
    }),
  );
  return slugs.sort();
};

describe('stepInstinctsOfRole', () => {
  given('[case1] a role whose instincts were never enabled', () => {
    const scene = useBeforeAll(genSceneRepo);

    when('[t0] the stop runs', () => {
      then('no instinct runs: none asked, none held', async () => {
        const result = await stepInstinctsOfRole({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          to: null,
          transcriptPath: TRANSCRIPT,
          route: null,
        });
        expect(result).toEqual({
          enabled: 0,
          nudges: [],
          held: null,
          faults: [],
        });
      });
    });
  });

  given('[case2] a role enabled whose entries have no replay rate', () => {
    const scene = useBeforeAll(async () => {
      const repo = await genSceneRepo();
      await setRulesOfInstincts({
        repoRoot: repo.repoRoot,
        slugs: ['question-assumptions', 'question-solutions'],
      });
      await setInstinctOfToggle({
        repoRoot: repo.repoRoot,
        role: 'skeptic',
        as: 'enabled',
        to: null,
      });
      return repo;
    });

    when('[t0] the hand run asks them', () => {
      then(
        'each is asked soft, in-process: no nudge and no hold, and each leaves one ask trail by name',
        async () => {
          const result = await stepInstinctsOfRole(
            {
              repoRoot: scene.repoRoot,
              role: 'skeptic',
              to: null,
              transcriptPath: TRANSCRIPT,
              route: null,
            },
            await genContextReplay(),
          );
          expect(result).toEqual({
            enabled: 2,
            nudges: [],
            held: null,
            faults: [],
          });

          // each enabled instinct left exactly one ask trail, by name
          expect(await getAllAskedSlugs({ repoRoot: scene.repoRoot })).toEqual([
            'question-assumptions',
            'question-solutions',
          ]);
        },
      );
    });

    when('[t1] one instinct is disabled', () => {
      then('only the other is asked', async () => {
        const askedBefore = await getAllAskedSlugs({
          repoRoot: scene.repoRoot,
        });
        await setInstinctOfToggle({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          as: 'disabled',
          to: 'question-solutions',
        });
        const result = await stepInstinctsOfRole(
          {
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            to: null,
            transcriptPath: TRANSCRIPT,
            route: null,
          },
          await genContextReplay(),
        );
        expect(result.enabled).toEqual(1);
        expect(result.faults).toEqual([]);

        // the one new ask trail is the instinct still enabled; the disabled one is never asked
        const askedAfter = await getAllAskedSlugs({ repoRoot: scene.repoRoot });
        const askedNew = [...askedAfter];
        askedBefore.forEach((slug) =>
          askedNew.splice(askedNew.indexOf(slug), 1),
        );
        expect(askedNew).toEqual(['question-assumptions']);
      });
    });

    when('[t2] the brain never answers, under a caller clock of 50ms', () => {
      then(
        "the ask faults at the caller's clock, not the hook's 25s default",
        async () => {
          const silent = {
            ask: () => new Promise<never>(() => undefined),
          } as unknown as ReturnType<InstinctAskContext['getBrain']>; // .note = a test stub: a brain that never settles
          const startedAt = Date.now();
          const result = await stepInstinctsOfRole(
            {
              repoRoot: scene.repoRoot,
              role: 'skeptic',
              to: null,
              transcriptPath: TRANSCRIPT,
              route: null,
            },
            { getBrain: () => silent, askTimeoutMs: 50 },
          );
          expect(Date.now() - startedAt).toBeLessThan(10_000);
          expect(JSON.stringify(result.faults)).toContain('timed out');
        },
      );
    });
  });

  given(
    '[case2b] a role enabled whose soft entries have no rules on disk',
    () => {
      const scene = useBeforeAll(async () => {
        const repo = await genSceneRepo();
        await setInstinctOfToggle({
          repoRoot: repo.repoRoot,
          role: 'skeptic',
          as: 'enabled',
          to: null,
        });
        return repo;
      });

      when('[t0] the hand run asks them', () => {
        then(
          'each loss is a named fault, never silent, and naught holds',
          async () => {
            const result = await stepInstinctsOfRole(
              {
                repoRoot: scene.repoRoot,
                role: 'skeptic',
                to: null,
                transcriptPath: TRANSCRIPT,
                route: null,
              },
              await genContextReplay(),
            );
            expect(result.nudges).toEqual([]);
            expect(result.held).toBeNull();
            expect(result.faults.map((fault) => fault.slug)).toEqual([
              'question-assumptions',
              'question-solutions',
            ]);
            // each fault is the review's exact refusal, which names the glob it could not match
            const genFaultOfNoRules = (slug: string): string =>
              [
                '✋ ConstraintError: no rules matched',
                '',
                JSON.stringify(
                  {
                    rules: [
                      `.agent/repo=bhrain/role=skeptic/briefs/instincts/${slug}/rule.*.md`,
                    ],
                    hint: 'pass --rules <glob> that matches at least one brief, or --optional rules',
                  },
                  null,
                  2,
                ),
              ].join('\n');
            expect(result.faults.map((fault) => fault.fault)).toEqual([
              genFaultOfNoRules('question-assumptions'),
              genFaultOfNoRules('question-solutions'),
            ]);
          },
        );
      });
    },
  );

  given(
    '[case2c] one soft entry declared first, one hard entry declared second, each with no rules on disk',
    () => {
      const scene = useBeforeAll(async () => {
        const repo = await genSceneRepo({ instincts: 'instincts.mixed.yml' });
        await setInstinctOfToggle({
          repoRoot: repo.repoRoot,
          role: 'skeptic',
          as: 'enabled',
          to: null,
        });
        return repo;
      });

      when('[t0] the stop runs', () => {
        then('the faults list the hard one before the soft one', async () => {
          const result = await stepInstinctsOfRole({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            to: null,
            transcriptPath: TRANSCRIPT,
            route: null,
          });
          expect(result.enabled).toEqual(2);
          expect(result.faults.map((fault) => fault.slug)).toEqual([
            'question-solutions',
            'question-assumptions',
          ]);
        });
      });
    },
  );

  given(
    '[case3] two hard entries past the gate, the prime one with no rules on disk',
    () => {
      const scene = useBeforeAll(async () => {
        const repo = await genSceneRepo({ instincts: 'instincts.hard.yml' });
        await setRulesOfInstincts({
          repoRoot: repo.repoRoot,
          slugs: ['question-assumptions'],
        });
        await setInstinctOfToggle({
          repoRoot: repo.repoRoot,
          role: 'skeptic',
          as: 'enabled',
          to: null,
        });
        return repo;
      });

      when(
        '[t0] the stop runs on a turn that cites a record never written',
        () => {
          // the cited line is the only one, so the prefilter leaves naught: the pour asks no brain,
          // and the absent record still lands as a concern
          const result = useBeforeAll(async () =>
            stepInstinctsOfRole({
              repoRoot: scene.repoRoot,
              role: 'skeptic',
              to: null,
              transcriptPath: path.join(
                ASSETS,
                'turns',
                'case=cites-an-absent-record.input.given.jsonl',
              ),
              route: null,
            }),
          );

          then('both run hard: no soft nudge', () => {
            expect(result.enabled).toEqual(2);
            expect(result.nudges).toEqual([]);
          });

          then('the prime ask faults, named, and fails open', () => {
            expect(result.faults).toHaveLength(1);
            expect(result.faults[0]?.slug).toEqual('question-solutions');
            expect(result.faults[0]?.fault).toMatch(
              /ConstraintError: no rules matched/,
            );
            expect(result.faults[0]?.fault).toMatch(/--optional rules/);
          });

          then(
            'the pour still runs after it, takes over the record check the faulted owner never read, and holds the stop',
            () => {
              expect(result.held).toMatch(
                /🫧 records: a cited record does not hold/,
              );
              expect(result.held).toMatch(/stage-is-prep/);
              expect(result.held).not.toMatch(/🫧 instinct/);
            },
          );

          then('the hold text a held stop prints matches the snapshot', () => {
            expect(
              (result.held ?? '').split(scene.repoRoot).join('$REPO'),
            ).toMatchSnapshot('held - a cited record does not hold');
          });
        },
      );
    },
  );

  given(
    '[case4] one entry asked through a brain that replays a recorded response',
    () => {
      const scene = useBeforeAll(async () => {
        const repo = await genSceneRepo();
        const dirRules = path.join(repo.repoRoot, ROLE_LINK, 'briefs', 'rules');
        await fs.mkdir(dirRules, { recursive: true });
        await fs.cp(
          path.join(ASSETS, 'rules', 'rule.always.state-the-basis.md'),
          path.join(dirRules, 'rule.always.state-the-basis.md'),
        );
        return repo;
      });

      const genInstinct = (input: {
        slug: string;
        replayRate: number | null;
      }): InstinctOfRole => ({
        slug: input.slug,
        purpose: 'what here was assumed, unquestioned?',
        filter: 'reply',
        rules: ['briefs/rules/*.md'],
        refs: [],
        cites: [],
        nudge: 'hard',
        requires: null,
        replayRate: input.replayRate,
      });

      when('[t0] the entry has earned its replay (0.95)', () => {
        then(
          'the judged concern is voiced, and the loop guard marks it fresh once',
          async () => {
            const context = await genContextReplay();
            const ask = () =>
              stepInstinctOfEntry(
                {
                  repoRoot: scene.repoRoot,
                  roleLink: ROLE_LINK,
                  role: 'skeptic',
                  instinct: genInstinct({
                    slug: 'earned-entry',
                    replayRate: 0.95,
                  }),
                  transcriptPath: TRANSCRIPT,
                  route: null,
                  nudge: 'hard',
                  isRecordsOwner: true,
                  logDir: null,
                  entries: null,
                  askKey: null,
                },
                context,
              );
            const first = await ask();
            expect(first.status).toEqual('asked');
            if (first.status !== 'asked') return;
            expect(first.concerns.map((concern) => concern.claim)).toEqual([
              'the token expired.',
            ]);

            // the same claim asked again is never said twice
            const second = await ask();
            if (second.status !== 'asked') return;
            expect(second.concerns).toEqual([]);
          },
        );
      });

      when('[t1] the entry has no replay', () => {
        then(
          'the same judged concern stays in the trail and is not voiced',
          async () => {
            const context = await genContextReplay();
            const result = await stepInstinctOfEntry(
              {
                repoRoot: scene.repoRoot,
                roleLink: ROLE_LINK,
                role: 'skeptic',
                instinct: genInstinct({
                  slug: 'mute-entry',
                  replayRate: null,
                }),
                transcriptPath: TRANSCRIPT,
                route: null,
                nudge: 'soft',
                isRecordsOwner: true,
                logDir: null,
                entries: null,
                askKey: null,
              },
              context,
            );
            expect(result.status).toEqual('asked');
            if (result.status !== 'asked') return;
            expect(result.concerns).toEqual([]);
            const response = JSON.parse(
              await fs.readFile(
                path.join(result.logDir, 'output.response.json'),
                'utf8',
              ),
            );
            expect(response.concerns).toHaveLength(1);
          },
        );
      });
    },
  );
});
