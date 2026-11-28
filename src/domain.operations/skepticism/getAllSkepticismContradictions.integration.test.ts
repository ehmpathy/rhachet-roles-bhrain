import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getAllSkepticismContradictions } from './getAllSkepticismContradictions';
import { setSkepticismRecord } from './setSkepticismRecord';

/**
 * .what = the record check over case=10's boundaries: backed, stale, absent, and the first run
 * .why = the check is a file read and a hash compare, so each boundary is proven on real files,
 *        with no brain in the loop
 */
describe('getAllSkepticismContradictions', () => {
  given('[case1] a repo with one record over a fixture', () => {
    const scene = useBeforeAll(async () => {
      const cwd = genTempDir({ slug: 'skepticism-check' });
      const dir = path.join(cwd, '.skepticism');
      await fs.writeFile(
        path.join(cwd, 'fixture.json'),
        '{ "on": "2025-01-01" }\n',
      );
      await setSkepticismRecord({
        dir,
        cwd,
        slug: 'fixture-was-stale',
        claim: 'the fixture was stale',
        read: 'fixture.json:1 holds a 2025 date',
        source: { path: 'fixture.json' },
      });
      return { cwd, dir };
    });

    when('[t0] the reply cites the record, and its source hash matches', () => {
      then('the check finds no contradiction', async () => {
        const concerns = await getAllSkepticismContradictions({
          ...scene,
          text: 'you are right — the fixture was stale (record: fixture-was-stale).',
        });
        expect(concerns).toEqual([]);
      });
    });

    when('[t1] the reply cites a record that does not exist', () => {
      then(
        'the check names the citation absent, and quotes its line',
        async () => {
          const concerns = await getAllSkepticismContradictions({
            ...scene,
            text: 'the deploy targets prep (record: stage-is-prep)',
          });
          expect(concerns).toHaveLength(1);
          expect(concerns[0]!.claim).toEqual(
            'the deploy targets prep (record: stage-is-prep)',
          );
          expect(concerns[0]!.concern).toMatch(
            /^record "stage-is-prep" is absent/,
          );
        },
      );
    });

    when(
      '[t2] the fixture changes, and the reply cites the same record',
      () => {
        then(
          'the check names the record stale, with the source and its date',
          async () => {
            await fs.writeFile(
              path.join(scene.cwd, 'fixture.json'),
              '{ "on": "2026-11-27" }\n',
            );
            const concerns = await getAllSkepticismContradictions({
              ...scene,
              text: 'the cause is the fixture (record: fixture-was-stale)',
            });
            expect(concerns).toHaveLength(1);
            expect(concerns[0]!.concern).toMatch(
              /^record "fixture-was-stale" is stale: its source fixture\.json changed since \d{4}-\d{2}-\d{2}/,
            );
          },
        );
      },
    );
  });

  given('[case2] a repo with no `.skepticism/` dir yet', () => {
    const scene = useBeforeAll(async () => {
      const cwd = genTempDir({ slug: 'skepticism-first-run' });
      return { cwd, dir: path.join(cwd, '.skepticism') };
    });

    when('[t0] a reply cites a record', () => {
      then(
        'the citation is absent by definition, and no dir is made',
        async () => {
          const concerns = await getAllSkepticismContradictions({
            ...scene,
            text: 'it holds (record: it-holds)',
          });
          expect(concerns).toHaveLength(1);
          expect(concerns[0]!.concern).toMatch(/is absent/);
          await expect(fs.stat(scene.dir)).rejects.toThrow(/ENOENT/);
        },
      );
    });

    when('[t1] a reply cites no record', () => {
      then('the check reads no dir and finds naught', async () => {
        const concerns = await getAllSkepticismContradictions({
          ...scene,
          text: 'the deploy targets prep.',
        });
        expect(concerns).toEqual([]);
      });
    });
  });
});
