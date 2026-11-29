import {
  genTempDir,
  getError,
  given,
  then,
  useBeforeAll,
  when,
} from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneInstinctOfStatus } from './getOneInstinctOfStatus';
import { setInstinctOfToggle } from './setInstinctOfToggle';

const ROLE_LINK = '.agent/repo=bhrain/role=skeptic';

/**
 * .what = a temp repo whose skeptic role declares two instincts, on the old settings layout
 * .why = the declaration is the case file `.test/assets/instincts/instincts.yml`, so a reviewer
 *        reads it whole in the pr
 */
const genSceneRepo = async (): Promise<{ repoRoot: string }> => {
  const repoRoot = genTempDir({ slug: 'instinct-of-toggle' });
  await fs.mkdir(path.join(repoRoot, ROLE_LINK, 'briefs', 'instincts'), {
    recursive: true,
  });
  await fs.cp(
    path.join(__dirname, '.test', 'assets', 'instincts', 'instincts.yml'),
    path.join(repoRoot, ROLE_LINK, 'briefs', 'instincts', 'instincts.yml'),
  );
  await fs.mkdir(path.join(repoRoot, '.claude'), { recursive: true });
  await fs.writeFile(path.join(repoRoot, '.claude', 'settings.json'), '{}\n');
  return { repoRoot };
};

/**
 * .what = every Stop command in the scene's settings file
 */
const getStopCommands = async (input: {
  repoRoot: string;
}): Promise<string[]> => {
  const settings: {
    hooks?: { Stop?: Array<{ hooks: Array<{ command: string }> }> };
  } = JSON.parse(
    await fs.readFile(
      path.join(input.repoRoot, '.claude', 'settings.json'),
      'utf8',
    ),
  );
  return (settings.hooks?.Stop ?? []).flatMap((block) =>
    block.hooks.map((hook) => hook.command),
  );
};

describe('setInstinctOfToggle', () => {
  given('[case1] a repo whose skeptic role was never toggled', () => {
    const scene = useBeforeAll(genSceneRepo);

    when('[t0] get reads it', () => {
      then('every instinct reads disabled', async () => {
        const status = await getOneInstinctOfStatus({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          to: null,
        });
        expect(status.roleLink).toEqual(ROLE_LINK);
        expect(
          status.instincts.map(({ slug, toggle }) => ({ slug, toggle })),
        ).toEqual([
          { slug: 'question-assumptions', toggle: 'disabled' },
          { slug: 'question-solutions', toggle: 'disabled' },
        ]);
      });
    });

    when('[t1] set --as enabled runs, then reruns', () => {
      then(
        'the state reads enabled, the rerun converges, and the settings stay untouched',
        async () => {
          const first = await setInstinctOfToggle({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            as: 'enabled',
            to: null,
          });
          const again = await setInstinctOfToggle({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            as: 'enabled',
            to: null,
          });
          expect(first).toEqual(again);
          expect(first.stateShown).toEqual('.meter/instinct.of.json');
          // the role declares the Stop hook; the toggle never writes one (fulcrum F063)
          expect(await getStopCommands(scene)).toEqual([]);
          const status = await getOneInstinctOfStatus({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            to: null,
          });
          expect(status.instincts.every((i) => i.toggle === 'enabled')).toBe(
            true,
          );
        },
      );
    });

    when('[t2] one instinct is set disabled via --to', () => {
      then('only that instinct reads disabled', async () => {
        const result = await setInstinctOfToggle({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          as: 'disabled',
          to: 'question-solutions',
        });
        expect(result.slugs).toEqual(['question-solutions']);
        expect(await getStopCommands(scene)).toEqual([]);
        const status = await getOneInstinctOfStatus({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          to: null,
        });
        expect(
          status.instincts.map(({ slug, toggle }) => ({ slug, toggle })),
        ).toEqual([
          { slug: 'question-assumptions', toggle: 'enabled' },
          { slug: 'question-solutions', toggle: 'disabled' },
        ]);
      });
    });

    when('[t3] del runs', () => {
      then(
        'the role state is gone, and the settings stay untouched',
        async () => {
          const result = await setInstinctOfToggle({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            as: 'absent',
            to: null,
          });
          expect(result.slugs).toEqual([
            'question-assumptions',
            'question-solutions',
          ]);
          expect(await getStopCommands(scene)).toEqual([]);
          const state = JSON.parse(
            await fs.readFile(
              path.join(scene.repoRoot, '.meter', 'instinct.of.json'),
              'utf8',
            ),
          );
          expect(state).toEqual({});
        },
      );
    });

    when('[t4] del reruns on a role that holds no state', () => {
      then('it converges and reports no slug removed', async () => {
        const result = await setInstinctOfToggle({
          repoRoot: scene.repoRoot,
          role: 'skeptic',
          as: 'absent',
          to: null,
        });
        expect(result.slugs).toEqual([]);
      });
    });
  });

  given('[case3] two set calls on one clone race, each on its own slug', () => {
    const scene = useBeforeAll(genSceneRepo);

    when('[t0] twenty rounds each pour both calls at once', () => {
      then(
        'every round keeps both toggles; neither write drops the other',
        async () => {
          const rounds: Array<'enabled' | 'disabled'> = Array.from(
            { length: 20 },
            (_, index) => (index % 2 === 0 ? 'enabled' : 'disabled'),
          );
          const none = async (): Promise<
            Array<Array<{ slug: string; toggle: string }>>
          > => [];
          const kept = await rounds.reduce(async (prior, as) => {
            const seen = await prior;
            await Promise.all(
              ['question-assumptions', 'question-solutions'].map((to) =>
                setInstinctOfToggle({
                  repoRoot: scene.repoRoot,
                  role: 'skeptic',
                  as,
                  to,
                }),
              ),
            );
            const status = await getOneInstinctOfStatus({
              repoRoot: scene.repoRoot,
              role: 'skeptic',
              to: null,
            });
            return [
              ...seen,
              status.instincts.map(({ slug, toggle }) => ({ slug, toggle })),
            ];
          }, none());
          expect(kept).toEqual(
            rounds.map((as) => [
              { slug: 'question-assumptions', toggle: as },
              { slug: 'question-solutions', toggle: as },
            ]),
          );
        },
      );
    });
  });

  given('[case2] a call that names what the role does not hold', () => {
    const scene = useBeforeAll(genSceneRepo);

    when('[t0] --to names an undeclared slug', () => {
      then('it fails loud with the declared slugs', async () => {
        const error = await getError(
          setInstinctOfToggle({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            as: 'enabled',
            to: 'question-the-moon',
          }),
        );
        expect(error.message).toContain('declares no instinct');
        expect(error.message).toContain('question-assumptions');
      });
    });

    when('[t1] del is given a --to', () => {
      then('it fails loud and names the disable call instead', async () => {
        const error = await getError(
          setInstinctOfToggle({
            repoRoot: scene.repoRoot,
            role: 'skeptic',
            as: 'absent',
            to: 'question-solutions',
          }),
        );
        expect(error.message).toContain('takes no --to');
        expect(error.message).toContain('set --as disabled');
      });
    });

    when('[t2] the role is not linked', () => {
      then('it fails loud and names the enroll', async () => {
        const error = await getError(
          setInstinctOfToggle({
            repoRoot: scene.repoRoot,
            role: 'learner',
            as: 'enabled',
            to: null,
          }),
        );
        expect(error.message).toContain('no linked role "learner"');
        expect(error.message).toContain('rhx init --roles learner');
      });
    });
  });
});
