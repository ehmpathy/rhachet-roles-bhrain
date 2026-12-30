import * as fs from 'fs/promises';
import { ConstraintError } from 'helpful-errors';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { genContextReviewBrainSupplyDemo } from './__test_assets__/genContextReviewBrainSupplyDemo';
import { stepRouteStoneSet } from './stepRouteStoneSet';

const context = { ...genContextReviewBrainSupplyDemo(), isTTY: true };
const CASCADE = 'CL002-retry-backoff';

/**
 * .what = the head of a cascade later, with each of its three as given
 */
const asCascade = (input: { three: string[]; task?: string }): string =>
  [
    '---',
    ...input.three,
    'repo: ehmpathy/svc-lessons',
    `task: ${input.task ?? 'null'}`,
    '---',
    '',
    'the retry backoff is written by hand',
    '',
  ].join('\n');

const WAITS = ['hazardous: no', 'pointless: no', 'bothersome: no'];
const CASES: {
  when: string;
  /** the text of the cascade; null where the route has no `.cascades/` */
  cascade: string | null;
  /** the words a refusal must say; absent where the arrival goes on */
  refused?: string[];
}[] = [
  {
    when: '[t4] a CL filed by own eye says pointless: yes',
    cascade: asCascade({ three: [WAITS[0]!, 'pointless: yes', WAITS[2]!] }),
    refused: [
      `${CASCADE} cannot wait: it says pointless: yes`,
      `.cascades/${CASCADE}.md`,
      'task: dropped.',
    ],
  },
  {
    when: '[t4.1] it lacks one of the three',
    cascade: asCascade({ three: WAITS.slice(0, 2) }),
    refused: [CASCADE, `.cascades/${CASCADE}.md`, 'bothersome'],
  },
  {
    when: '[t5] it says no to each of the three',
    cascade: asCascade({ three: WAITS }),
  },
  {
    when: '[t10] it was dropped, though it says pointless: yes',
    cascade: asCascade({
      three: [WAITS[0]!, 'pointless: yes', WAITS[2]!],
      task: 'dropped. repaired in this pull',
    }),
  },
  {
    when: '[t6] the route was made before .cascades/ existed',
    cascade: null,
  },
];

/**
 * .what = an arrival, over a route whose guard leaves a mark when it runs
 * .why = a cascade that cannot wait must stop the arrival BEFORE the guard spends a review on it,
 *        and one that can must leave the arrival as it was. the mark tells the two apart, where
 *        the message alone could not
 */
describe('stepRouteStoneSet.caseCascadeLater', () => {
  given('[case1] a driver arrives', () => {
    for (const thisCase of CASES)
      when(thisCase.when, () => {
        const scene = useBeforeAll(async () => {
          const route = await genScene({ cascade: thisCase.cascade });

          // only a refusal is an outcome; any other fault is thrown on
          const outcome = await stepRouteStoneSet(
            { stone: '1.test', route, as: 'arrived' },
            context,
          ).then(
            (result) => ({ passed: result.passed ?? null, message: null }),
            (error: unknown) => {
              if (!(error instanceof ConstraintError)) throw error;
              return { passed: null, message: error.message };
            },
          );
          const names = await fs.readdir(route);
          return { ...outcome, guardRan: names.includes('ran.txt') };
        });

        const refused = thisCase.refused;
        if (refused) {
          then('it is refused, and the file is named', () => {
            for (const words of refused) expect(scene.message).toContain(words);
          });
          then('the guard spent no review on it', () => {
            expect(scene.guardRan).toBe(false);
          });
          then('the refusal matches the snapshot', () => {
            expect(scene.message).toMatchSnapshot();
          });
          return;
        }

        then('the arrival goes on to the guard, and passes', () => {
          expect(scene.message).toEqual(null);
          expect(scene.guardRan).toBe(true);
          expect(scene.passed).toBe(true);
        });
      });
  });
});

/**
 * .what = a route of one stone, whose one reviewer finds naught and marks that it ran
 */
const genScene = async (input: { cascade: string | null }): Promise<string> => {
  const route = genTempDir({ slug: 'arrival-cascade-later', git: true });
  await fs.writeFile(path.join(route, '1.test.stone'), '# test stone');
  await fs.writeFile(path.join(route, '1.test.md'), '# test artifact');
  await fs.writeFile(
    path.join(route, '1.test.guard'),
    [
      'artifacts:',
      '  - "$route/1.test*.md"',
      'reviews:',
      '  - printf x >> "$route/ran.txt"; echo "blockers: 0\\nnitpicks: 0"',
      'judges:',
      '  - echo "passed: true\\nreason: ok"',
    ].join('\n'),
  );
  if (input.cascade !== null) {
    await fs.mkdir(path.join(route, '.cascades'));
    await fs.writeFile(
      path.join(route, '.cascades', `${CASCADE}.md`),
      input.cascade,
    );
  }
  return route;
};
