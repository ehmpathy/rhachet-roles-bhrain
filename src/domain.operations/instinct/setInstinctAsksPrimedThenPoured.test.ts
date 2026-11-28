import { given, then, useThen, when } from 'test-fns';

import { setInstinctAsksPrimedThenPoured } from './setInstinctAsksPrimedThenPoured';

describe('setInstinctAsksPrimedThenPoured', () => {
  given('[case1] three slugs, every ask succeeds', () => {
    when('[t0] the asks are primed then poured', () => {
      const result = useThen('it settles', async () => {
        const order: string[] = [];
        const settled = await setInstinctAsksPrimedThenPoured({
          slugs: ['alpha', 'beta', 'gamma'],
          ask: async ({ slug }) => {
            order.push(`start:${slug}`);
            await new Promise((done) => setImmediate(done));
            order.push(`end:${slug}`);
            return slug;
          },
        });
        return { order, settled };
      });

      then('the prime ends before any pour ask starts', () => {
        expect(result.order.slice(0, 2)).toEqual(['start:alpha', 'end:alpha']);
      });

      then('every ask settles fulfilled, in slug order', () => {
        expect(result.settled).toEqual([
          { status: 'fulfilled', value: 'alpha' },
          { status: 'fulfilled', value: 'beta' },
          { status: 'fulfilled', value: 'gamma' },
        ]);
      });
    });
  });

  given('[case2] the prime ask faults', () => {
    when('[t0] the asks are primed then poured', () => {
      const result = useThen('it settles', async () => {
        const asked: string[] = [];
        const settled = await setInstinctAsksPrimedThenPoured({
          slugs: ['alpha', 'beta', 'gamma'],
          ask: async ({ slug }) => {
            asked.push(slug);
            if (slug === 'alpha') throw new Error('brain fault on the prime');
            return slug;
          },
        });
        return { asked, settled };
      });

      then('the pour still asks every other slug', () => {
        expect(result.asked).toEqual(['alpha', 'beta', 'gamma']);
      });

      then('the prime settles rejected, the pour fulfilled', () => {
        expect(result.settled.map((each) => each.status)).toEqual([
          'rejected',
          'fulfilled',
          'fulfilled',
        ]);
      });
    });
  });

  given('[case3] one slug alone', () => {
    when('[t0] the asks are primed then poured', () => {
      const result = useThen('it settles', async () => ({
        settled: await setInstinctAsksPrimedThenPoured({
          slugs: ['alpha'],
          ask: async ({ slug }) => slug,
        }),
      }));

      then('only the prime runs', () => {
        expect(result.settled).toEqual([
          { status: 'fulfilled', value: 'alpha' },
        ]);
      });
    });
  });
});
