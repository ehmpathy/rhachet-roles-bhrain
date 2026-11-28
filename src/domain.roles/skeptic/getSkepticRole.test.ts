import { join } from 'path';
import { given, then, when } from 'test-fns';

import { INSTINCT_HOOK_TIMEOUT_SECONDS } from '@src/domain.operations/instinct/INSTINCT_HOOK_TIMEOUT_SECONDS';

import { ROLE_SKEPTIC } from './getSkepticRole';

/**
 * .what = unit cases that prove the skeptic role ships its persona, its briefs, two skills, and one hook
 * .why = every hook this role once held graded a reply's words and flagged honest replies as often as stale ones (F042).
 *        a hook re-added by habit would cry wolf again; this case makes each hook a deliberate change, never a drift.
 *        the one hook is the instinct's Stop hook, opt-in by state (F063)
 */
describe('getSkepticRole', () => {
  given('[case1] the built skeptic role', () => {
    when('[t0] its hooks are inspected', () => {
      then('it declares exactly the instinct Stop hook, and no other', () => {
        const hooks = ROLE_SKEPTIC.hooks?.onBrain;
        expect(hooks?.onStop ?? []).toEqual([
          {
            command:
              './node_modules/.bin/rhachet run --repo bhrain --role skeptic --skill instinct.of --when hook.onStop',
            timeout: `PT${INSTINCT_HOOK_TIMEOUT_SECONDS}S`,
          },
        ]);
        expect(hooks?.onTool ?? []).toHaveLength(0);
        expect(hooks?.onTalk ?? []).toHaveLength(0);
        expect(hooks?.onBoot ?? []).toHaveLength(0);
      });
    });

    when('[t1] its skills dirs are inspected', () => {
      then('it declares one skills dir, beside the role', () => {
        expect(ROLE_SKEPTIC.skills?.dirs ?? []).toEqual([
          { uri: join(__dirname, 'skills') },
        ]);
      });
    });

    when('[t2] its briefs dirs are inspected', () => {
      then('it declares one briefs dir, beside the role', () => {
        expect(ROLE_SKEPTIC.briefs?.dirs ?? []).toEqual([
          { uri: join(__dirname, 'briefs') },
        ]);
      });
    });
  });
});
