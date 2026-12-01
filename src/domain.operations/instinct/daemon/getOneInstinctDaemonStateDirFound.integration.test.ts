import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, when } from 'test-fns';

import { getOneInstinctDaemonStateDirFound } from './getOneInstinctDaemonStateDirFound';

describe('getOneInstinctDaemonStateDirFound', () => {
  given('[case1] the state dir is on disk', () => {
    const dir = genTempDir({ slug: 'instinct-daemon-state-found' });

    when('[t0] it is checked', () => {
      then('it is found', () => {
        expect(getOneInstinctDaemonStateDirFound({ dir })).toEqual(true);
      });
    });
  });

  given('[case2] a human removed the state dir', () => {
    const dir = genTempDir({ slug: 'instinct-daemon-state-gone' });
    const state = path.join(dir, 'state');
    fs.mkdirSync(state);
    fs.rmSync(state, { recursive: true });

    when('[t0] it is checked', () => {
      then('it is not found, which tells the loop to exit', () => {
        expect(getOneInstinctDaemonStateDirFound({ dir: state })).toEqual(
          false,
        );
      });
    });
  });
});
