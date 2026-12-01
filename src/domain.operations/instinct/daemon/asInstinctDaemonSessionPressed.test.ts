import { given, then, when } from 'test-fns';

import { asInstinctDaemonSessionPressed } from './asInstinctDaemonSessionPressed';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';

const PRESS = {
  sessionKey: 'session-a',
  transcriptPath: '/tmp/a.jsonl',
  repoRoot: '/tmp/repo',
  roles: ['skeptic'],
  brainEnv: null,
  cloneAddr: '@:7',
  version: '0.45.0',
};
const PRIOR: InstinctDaemonSession = {
  ...PRESS,
  schema: 1,
  version: '0.44.1',
  generation: 3,
};

describe('asInstinctDaemonSessionPressed', () => {
  given('[case1] no prior record', () => {
    when('[t0] pressed', () => {
      then('the record starts at generation 1', () => {
        const result = asInstinctDaemonSessionPressed({
          prior: null,
          press: PRESS,
        });
        expect(result.session.generation).toEqual(1);
        expect(result.isCursorsReset).toEqual(false);
      });
    });
  });

  given('[case2] a prior record of the same version', () => {
    when('[t0] pressed by a second role', () => {
      then('the generation holds and both roles are kept', () => {
        const result = asInstinctDaemonSessionPressed({
          prior: { ...PRIOR, version: '0.45.0', roles: ['other'] },
          press: PRESS,
        });
        expect(result.session.generation).toEqual(3);
        expect(result.session.roles).toEqual(['other', 'skeptic']);
      });
    });
  });

  given('[case3] a prior record of an older version', () => {
    when('[t0] pressed by the upgraded tree', () => {
      then('the session is handed up: generation + 1, cursors kept', () => {
        const result = asInstinctDaemonSessionPressed({
          prior: PRIOR,
          press: PRESS,
        });
        expect(result.session.version).toEqual('0.45.0');
        expect(result.session.generation).toEqual(4);
        expect(result.isCursorsReset).toEqual(false);
      });
    });
  });

  given('[case4] a prior record of a newer version', () => {
    when('[t0] pressed by a downgraded tree', () => {
      then('generation + 1, and the cursors start fresh', () => {
        const result = asInstinctDaemonSessionPressed({
          prior: { ...PRIOR, version: '0.46.0' },
          press: PRESS,
        });
        expect(result.session.generation).toEqual(4);
        expect(result.isCursorsReset).toEqual(true);
      });
    });
  });
});
