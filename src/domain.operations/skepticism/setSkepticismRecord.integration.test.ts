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
import { setSkepticismRecord } from './setSkepticismRecord';

/**
 * .what = the writer sets a case and its index row together, and refuses a record it cannot back
 * .why = the index is derived from the cases each write, so it can never drift from them
 */
describe('setSkepticismRecord', () => {
  given('[case1] a repo with no `.skepticism/` dir yet', () => {
    const scene = useBeforeAll(async () => {
      const cwd = genTempDir({ slug: 'skepticism-set' });
      await fs.writeFile(path.join(cwd, 'serverless.yml'), 'stage: prep\n');
      return { cwd, dir: path.join(cwd, '.skepticism') };
    });

    when('[t0] the first record is set', () => {
      then(
        'the dir is made, the case holds each field, the index counts one',
        async () => {
          const result = await setSkepticismRecord({
            ...scene,
            slug: 'stage-is-prep',
            claim: 'the deploy targets prep',
            read: 'serverless.yml sets stage: prep',
            source: { path: 'serverless.yml' },
          });
          const caseText = await fs.readFile(result.caseFile, 'utf-8');
          expect(path.basename(result.caseFile)).toEqual(
            'inventory.of=skepticism.case=stage-is-prep.md',
          );
          expect(caseText).toContain('source.path = serverless.yml');
          expect(caseText).toMatch(/source\.sha256 = [0-9a-f]{64}/);
          const indexText = await fs.readFile(result.indexFile, 'utf-8');
          expect(indexText).toContain('records: 1');
        },
      );
    });

    when('[t1] a second record, of a command, and the first again', () => {
      then(
        'the index counts two, and the repeat upserts its case',
        async () => {
          await setSkepticismRecord({
            ...scene,
            slug: 'tests-pass',
            claim: 'the unit suite passes',
            read: 'the run reported 51 passed',
            source: { command: 'rhx git.repo.test --what unit', exit: 0 },
          });
          const result = await setSkepticismRecord({
            ...scene,
            slug: 'stage-is-prep',
            claim: 'the deploy targets prep, per serverless.yml',
            read: 'serverless.yml sets stage: prep',
            source: { path: 'serverless.yml' },
          });
          const indexText = await fs.readFile(result.indexFile, 'utf-8');
          expect(indexText).toContain('records: 2');
          expect(indexText).toContain(
            'the deploy targets prep, per serverless.yml',
          );
          expect(indexText).toContain('`rhx git.repo.test --what unit` → 0');
        },
      );
    });

    when('[t2] a record names a source that is absent', () => {
      then('the write is refused, with the fix', async () => {
        const error = await getError(
          setSkepticismRecord({
            ...scene,
            slug: 'cache-is-warm',
            claim: 'the cache is warm',
            read: 'the hit rate',
            source: { path: 'absent.json' },
          }),
        );
        expect(error.message).toMatch(/--source-path is absent/);
      });
    });

    when('[t2a] a record names a source above the repo root', () => {
      then(
        'the write is refused: it would read gone on every other clone',
        async () => {
          const error = await getError(
            setSkepticismRecord({
              ...scene,
              slug: 'cache-is-warm',
              claim: 'the cache is warm',
              read: 'the hit rate',
              source: { path: '../outside.json' },
            }),
          );
          expect(error.message).toMatch(/--source-path leaves the repo root/);
        },
      );
    });

    when('[t3] a record names an ordinal for its slug', () => {
      then('the write is refused: a slug names the claim', async () => {
        const error = await getError(
          setSkepticismRecord({
            ...scene,
            slug: 'Record 1',
            claim: 'a',
            read: 'b',
            source: { command: 'c', exit: 0 },
          }),
        );
        expect(error.message).toMatch(/--slug is not kebab-case/);
      });
    });

    when('[t4] eight records are set in the same instant', () => {
      then(
        'the index holds every row: the hold serializes each re-render',
        async () => {
          const slugs = [...Array(8).keys()].map((i) => `claim-${i}`);
          const results = await Promise.all(
            slugs.map((slug) =>
              setSkepticismRecord({
                ...scene,
                slug,
                claim: `the claim ${slug}`,
                read: 'a read',
                source: { command: 'true', exit: 0 },
              }),
            ),
          );
          const indexText = await fs.readFile(results[0]!.indexFile, 'utf-8');
          expect(indexText).toContain('records: 10');
          slugs.map((slug) => expect(indexText).toContain(`the claim ${slug}`));
        },
      );
    });
  });
});
