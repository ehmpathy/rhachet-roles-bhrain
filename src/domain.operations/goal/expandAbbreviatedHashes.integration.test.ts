import * as fs from 'fs/promises';
import { ConstraintError } from 'helpful-errors';
import * as os from 'os';
import * as path from 'path';
import { getError, given, then, when } from 'test-fns';

import { expandAbbreviatedHashes } from './expandAbbreviatedHashes';

describe('expandAbbreviatedHashes.integration', () => {
  given('[case1] an inventory with no ask', () => {
    const scopeDir = path.join(
      os.tmpdir(),
      `test-expandAbbreviatedHashes-${Date.now()}`,
    );

    beforeAll(async () => {
      await fs.mkdir(scopeDir, { recursive: true });
    });
    afterAll(async () => {
      await fs.rm(scopeDir, { recursive: true, force: true });
    });

    when('[t0] an abbreviated hash matches no ask', () => {
      then('a ConstraintError names the fix', async () => {
        const error = await getError(
          expandAbbreviatedHashes({ abbreviatedHashes: ['abc1234'], scopeDir }),
        );
        expect(error).toBeInstanceOf(ConstraintError);
        expect(error.message).toContain('ask hash not found: abc1234');
      });
    });
  });
});
