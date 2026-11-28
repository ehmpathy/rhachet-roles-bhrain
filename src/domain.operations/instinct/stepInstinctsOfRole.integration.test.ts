import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { InstinctOfRole } from './asInstinctsConfig';
import { setInstinctOfToggle } from './setInstinctOfToggle';
import type { InstinctAskContext } from './stepInstinct';
import {
  stepInstinctOfEntry,
  stepInstinctsOfRole,
} from './stepInstinctsOfRole';

const ROLE_LINK = '.agent/repo=bhrain/role=skeptic';
const ASSETS = path.join(__dirname, '.test', 'assets');

/**
 * .what = a temp repo whose skeptic role declares the case-file instincts, on the old layout
 * .note = `rhx: 'stub'` writes a `node_modules/.bin/rhx` that exits 0, so a soft spawn lands and
 *         asks naught; `rhx: 'absent'` writes none, so a soft spawn must surface as a fault
 */
const genSceneRepo = async (
  input: { instincts: string; rhx: 'stub' | 'absent' } = {
    instincts: 'instincts.yml',
    rhx: 'stub',
  },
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
  if (input.rhx === 'stub') {
    await fs.mkdir(path.join(repoRoot, 'node_modules', '.bin'), {
      recursive: true,
    });
    await fs.writeFile(
      path.join(repoRoot, 'node_modules', '.bin', 'rhx'),
      '#!/usr/bin/env sh\nexit 0\n',
      { mode: 0o755 },
    );
  }
  return { repoRoot };
};

const TRANSCRIPT = path.join(
  ASSETS,
  'turns',
  'case=one-unbacked-one-backed.input.given.jsonl',
);

describe('stepInstinctsOfRole', () => {
  given('[case1] a role whose instincts were never enabled', () => {
    const scene = useBeforeAll(genSceneRepo);

    when('[t0] the stop runs', () => {
      then('no instinct runs: none spawned, none held', async () => {
        const result = await stepInstinctsOfRole({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          to: null,
          transcriptPath: TRANSCRIPT,
          isStopHeldBefore: false,
          route: null,
        });
        expect(result).toEqual({
          enabled: 0,
          spawned: [],
          held: null,
          faults: [],
        });
      });
    });
  });

  given('[case2] a role enabled whose entries have no replay rate', () => {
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

    when('[t0] the stop runs', () => {
      then(
        'each runs soft: spawned, never held, no brain awaited',
        async () => {
          const result = await stepInstinctsOfRole({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            to: null,
            transcriptPath: TRANSCRIPT,
            isStopHeldBefore: false,
            route: null,
          });
          expect(result).toEqual({
            enabled: 2,
            spawned: ['question-assumptions', 'question-solutions'],
            held: null,
            faults: [],
          });
        },
      );
    });

    when('[t1] one instinct is disabled', () => {
      then('only the other spawns', async () => {
        await setInstinctOfToggle({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          as: 'disabled',
          to: 'question-solutions',
        });
        const result = await stepInstinctsOfRole({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          to: null,
          transcriptPath: TRANSCRIPT,
          isStopHeldBefore: false,
          route: null,
        });
        expect(result.spawned).toEqual(['question-assumptions']);
      });
    });
  });

  given('[case2b] a role enabled in a repo with no rhx installed', () => {
    const scene = useBeforeAll(async () => {
      const repo = await genSceneRepo({
        instincts: 'instincts.yml',
        rhx: 'absent',
      });
      await setInstinctOfToggle({
        repoRoot: repo.repoRoot,
        role: 'skeptic',
        as: 'enabled',
        to: null,
      });
      return repo;
    });

    when('[t0] the stop runs', () => {
      then(
        'no soft child spawns, and each loss is a named fault, never silent',
        async () => {
          const result = await stepInstinctsOfRole({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            to: null,
            transcriptPath: TRANSCRIPT,
            isStopHeldBefore: false,
            route: null,
          });
          expect(result.spawned).toEqual([]);
          expect(result.held).toBeNull();
          expect(result.faults.map((fault) => fault.slug)).toEqual([
            'question-assumptions',
            'question-solutions',
          ]);
          expect(result.faults[0]!.fault).toEqual(
            'no rhx at node_modules/.bin/rhx, so the soft child cannot spawn; run npm install',
          );
        },
      );
    });
  });

  given(
    '[case3] two hard entries past the gate, the prime one with no rules on disk',
    () => {
      const scene = useBeforeAll(async () => {
        const repo = await genSceneRepo({
          instincts: 'instincts.hard.yml',
          rhx: 'stub',
        });
        const dirRules = path.join(
          repo.repoRoot,
          ROLE_LINK,
          'briefs',
          'instincts',
          'question-assumptions',
        );
        await fs.mkdir(dirRules, { recursive: true });
        await fs.cp(
          path.join(ASSETS, 'rules', 'rule.always.state-the-basis.md'),
          path.join(dirRules, 'rule.always.state-the-basis.md'),
        );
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
              isStopHeldBefore: false,
              route: null,
            }),
          );

          then('none spawn: both run hard', () => {
            expect(result.enabled).toEqual(2);
            expect(result.spawned).toEqual([]);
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

      // the recorded reply, a pr-reviewable fixture beside the turn it judges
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
        // .note = a test stub at the brain boundary: it implements only `ask`, which is all
        //         stepInstinct reads; the full repl type carries the live provider's surface
        const brain = {
          ask: async () => ({ output: recorded, metrics: null }),
        } as unknown as ReturnType<InstinctAskContext['getBrain']>;
        return { getBrain: () => brain };
      };

      const genInstinct = (input: {
        slug: string;
        replayRate: number | null;
      }): InstinctOfRole => ({
        slug: input.slug,
        purpose: 'what here was assumed, unquestioned?',
        filter: 'reply',
        rules: ['briefs/rules/*.md'],
        refs: [],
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
