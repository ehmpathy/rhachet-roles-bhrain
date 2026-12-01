import { asIsoPrice } from 'iso-price';
import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctAskCacheCause } from './asInstinctAskCacheCause';
import { asInstinctCostAskStdout } from './asInstinctCostAskStdout';
import { asInstinctCostTotals } from './asInstinctCostTotals';
import { asInstinctCostTreeStdout } from './asInstinctCostTreeStdout';
import { getAllInstinctAskMeters } from './getAllInstinctAskMeters';
import { DIR_OF_INSTINCT_LOGS } from './InstinctAskRecord';

const DIR_OF_TRAIL_MIXED = path.join(
  __dirname,
  '.test',
  'assets',
  'trail=mixed',
);

/**
 * .what = each fixture ask, by its slug, and the minutes after the trail's first midnight it
 *         was minted at
 * .why = a minted dir name holds a clock stamp, and no committed file may; so the fixture dirs
 *        carry only their slug, and the test mints each name at copy time. the offsets keep the
 *        clock order and the gaps the cache causes read (20 min, then past the reach, then 3 min,
 *        clear inside the 5 min reach, so its strict `>` edge never decides the case)
 */
const ASKS_OF_TRAIL_MIXED: { slug: string; minutesAfter: number }[] = [
  { slug: 'ask-cold', minutesAfter: 600 },
  { slug: 'ask-warm', minutesAfter: 620 },
  { slug: 'ask-skip', minutesAfter: 630 },
  { slug: 'ask-lapsed', minutesAfter: 1980 },
  { slug: 'ask-unknown', minutesAfter: 1990 },
  { slug: 'ask-missed', minutesAfter: 1993 },
];

/**
 * .what = the dir name `genLogDirName` would mint for one fixture ask
 */
const asFixtureAskDirName = (input: {
  slug: string;
  minutesAfter: number;
}): string =>
  `${new Date(Date.parse('2026-11-25') + input.minutesAfter * 60_000)
    .toJSON()
    .replace(/[:.]/g, '-')}.pid101.${input.slug}`;

const DIRS_OF_TRAIL_MIXED: string[] =
  ASKS_OF_TRAIL_MIXED.map(asFixtureAskDirName);

/**
 * .what = the meter reads a real trail on disk: every grade, every cache cause, both levers
 * .why = the fixture trail is one json file per artifact, so a reviewer reads each ask as it was
 *        written; this test proves the meter grades each one as the trail's readme claims
 */
describe('getAllInstinctAskMeters', () => {
  given('[case1] a trail with a metered, a refused, and an unknown ask', () => {
    const scene = useBeforeAll(async () => {
      const repoRoot = genTempDir({ slug: 'instinct-meter' });
      const trail = path.join(repoRoot, DIR_OF_INSTINCT_LOGS);
      await fs.cp(DIR_OF_TRAIL_MIXED, trail, { recursive: true });

      // mint each fixture ask's dir name, as genLogDirName would have
      await Promise.all(
        ASKS_OF_TRAIL_MIXED.map((ask) =>
          fs.rename(
            path.join(trail, ask.slug),
            path.join(trail, asFixtureAskDirName(ask)),
          ),
        ),
      );

      // tear the unknown ask's reply here, since a torn json in the fixture fails the lint scan
      await fs.writeFile(
        path.join(trail, DIRS_OF_TRAIL_MIXED[4]!, 'output.response.json'),
        '{ "concerns": [',
      );
      const asks = await getAllInstinctAskMeters({ repoRoot });
      return { repoRoot, asks };
    });

    when('[t0] the trail is metered', () => {
      then(
        'each minted dir is one ask, oldest first; scratch is skipped',
        () => {
          expect(scene.asks.map((ask) => path.basename(ask.dir))).toEqual(
            DIRS_OF_TRAIL_MIXED,
          );
        },
      );

      then('each ask is graded by which artifacts hold', () => {
        expect(scene.asks.map((ask) => ask.grade)).toEqual([
          'metered',
          'metered',
          'refused',
          'metered',
          'unknown',
          'metered',
        ]);
      });

      then('the torn reply is named as a defect, never read as absent', () => {
        const unknown = scene.asks[4]!;
        expect(unknown.flags).toEqual(null);
        expect(unknown.defect).toContain('output.response.json');
      });
    });

    when('[t1] each ask is asked why its cache read naught', () => {
      then('cold, then a read, then lapsed past the reach, then missed', () => {
        const causes = scene.asks.map((ask, index) =>
          asInstinctAskCacheCause({
            ask,
            asksBefore: scene.asks.slice(0, index),
          }),
        );
        expect(causes).toEqual(['cold', null, null, 'lapsed', null, 'missed']);
      });
    });

    when('[t2] the trail is totaled', () => {
      const totals = useThen('it totals', async () =>
        asInstinctCostTotals({ asks: scene.asks }),
      );

      then('the spend sums only metered asks; the unknown is counted', () => {
        expect(totals.asks).toEqual(6);
        expect(totals.metered).toEqual(4);
        expect(totals.refused).toEqual(1);
        expect(totals.unknown).toEqual(1);
        expect(totals.cash).toEqual(asIsoPrice('$0.0034'));
        expect(totals.tokens).toEqual({
          input: 4100,
          cacheRead: 1000,
          cacheWrite: 2000,
          output: 310,
        });
        expect(totals.cacheRate).toBeCloseTo(1000 / 7100);
      });

      then('the yield counts flags per answered ask, and the skip', () => {
        expect(totals.flags).toEqual(3);
        expect(totals.flagsPerAsk).toEqual(0.75);
        expect(totals.contradictions).toEqual(1);
      });
    });

    when('[t3] the tree breadth is rendered', () => {
      then('it shows both levers, the trend, the locus, and the caveat', () => {
        const stdout = asInstinctCostTreeStdout({
          asks: scene.asks,
          trailShown: DIR_OF_INSTINCT_LOGS,
        });
        expect(stdout).toContain('asks: 6 (4 metered, 1 refused, 1 unknown)');
        expect(stdout).toContain('2026-11-25:');
        expect(stdout).toContain('2026-11-26:');
        expect(stdout).toContain('briefs/instincts/unread-claims.md');
        expect(stdout).toContain('spend is unknown, not $0');
        expect(stdout).toMatchSnapshot();
      });
    });

    when('[t4] the ask breadth is rendered for the missed ask', () => {
      then('it names why the cache read naught', () => {
        const stdout = asInstinctCostAskStdout({
          ask: scene.asks[5]!,
          asksBefore: scene.asks.slice(0, 5),
          atShown: 'fixture/ask-missed',
        });
        expect(stdout).toContain('entry: (hand run)');
        expect(stdout).toContain('0% read (missed:');
        expect(stdout).toMatchSnapshot();
      });
    });

    when('[t5] the ask breadth is rendered for the refused ask', () => {
      then(
        'its cache reads as refused, and its contradiction is counted',
        () => {
          const stdout = asInstinctCostAskStdout({
            ask: scene.asks[2]!,
            asksBefore: scene.asks.slice(0, 2),
            atShown: 'fixture/ask-skip',
          });
          expect(stdout).toContain('cache: — (refused)');
          expect(stdout).toContain('1 recorded contradiction');
          expect(stdout).toMatchSnapshot();
        },
      );
    });

    when('[t6] the ask breadth is rendered for each other cache cause', () => {
      const asShown = (input: { index: number; slug: string }): string =>
        asInstinctCostAskStdout({
          ask: scene.asks[input.index]!,
          asksBefore: scene.asks.slice(0, input.index),
          atShown: `fixture/${input.slug}`,
        });

      then('the first ask reads as cold', () => {
        const stdout = asShown({ index: 0, slug: 'ask-cold' });
        expect(stdout).toContain('cache: 0% read (');
        expect(stdout).toMatchSnapshot('ask breadth - cold');
      });

      then('the warm ask names the share of input it read', () => {
        const stdout = asShown({ index: 1, slug: 'ask-warm' });
        expect(stdout).toContain('of input tokens read');
        expect(stdout).toMatchSnapshot('ask breadth - a cache read');
      });

      then('the ask past the reach reads as lapsed', () => {
        const stdout = asShown({ index: 3, slug: 'ask-lapsed' });
        expect(stdout).toContain('cache: 0% read (');
        expect(stdout).toMatchSnapshot('ask breadth - lapsed');
      });
    });
  });

  given('[case2] a repo whose trail was never written', () => {
    const scene = useBeforeAll(async () => ({
      repoRoot: genTempDir({ slug: 'instinct-meter-none' }),
    }));

    when('[t0] the trail is metered', () => {
      then('it holds no ask, and the tree says so', async () => {
        const asks = await getAllInstinctAskMeters(scene);
        expect(asks).toEqual([]);
        expect(
          asInstinctCostTreeStdout({ asks, trailShown: DIR_OF_INSTINCT_LOGS }),
        ).toContain('asks: 0 (no instinct has asked in this tree)');
      });
    });
  });
});
