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
import { getAllSkepticismRecordVerdicts } from './getAllSkepticismRecordVerdicts';
import { setSkepticismRecord } from './setSkepticismRecord';

/**
 * .what = `get` reads each record with its verdict, and each case that does not parse
 * .why = a named slug narrows the faults too: the fault of a neighbour is not the caller's to read
 */
describe('getAllSkepticismRecordVerdicts', () => {
  given('[case1] a dir of one good record and one torn case', () => {
    const scene = useBeforeAll(async () => {
      const cwd = genTempDir({ slug: 'skepticism-verdicts' });
      const dir = path.join(cwd, '.skepticism');
      await setSkepticismRecord({
        dir,
        cwd,
        slug: 'whole-case',
        claim: 'the suite passes',
        read: 'the run reported all green',
        source: { command: 'true', exit: 0 },
      });
      await fs.writeFile(
        path.join(dir, 'inventory.of=skepticism.case=torn-case.md'),
        'a case with no fields\n',
      );
      return { cwd, dir };
    });

    when('[t0] no slug is named', () => {
      then('the good record is read, and the torn case is named', async () => {
        const found = await getAllSkepticismRecordVerdicts({
          ...scene,
          slug: null,
        });
        expect(found.verdicts.map((one) => one.record.slug)).toEqual([
          'whole-case',
        ]);
        expect(found.faults.map((one) => one.slug)).toEqual(['torn-case']);
      });
    });

    when('[t1] the good slug is named', () => {
      then('its record is read, and no neighbour fault shows', async () => {
        const found = await getAllSkepticismRecordVerdicts({
          ...scene,
          slug: 'whole-case',
        });
        expect(found.verdicts.map((one) => one.record.slug)).toEqual([
          'whole-case',
        ]);
        expect(found.faults).toEqual([]);
      });
    });

    when('[t2] the torn slug is named', () => {
      then('it is refused as a case that does not parse', async () => {
        const error = await getError(
          getAllSkepticismRecordVerdicts({ ...scene, slug: 'torn-case' }),
        );
        expect(error.message).toContain(
          'skepticism.record: record "torn-case" does not parse',
        );
      });
    });
  });
});
