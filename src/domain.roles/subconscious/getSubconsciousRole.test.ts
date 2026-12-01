import { given, then, when } from 'test-fns';

import { getRoleRegistry } from '@src/domain.roles/getRoleRegistry';

import { ROLE_SUBCONSCIOUS } from './getSubconsciousRole';

/**
 * .what = unit cases that prove the subconscious ships as the instinct primitive, with no hooks
 * .why = the subconscious knows no question of its own; a hook here would fire for a seat that
 *        enrolled no role with instincts, and ask a brain with no rules to judge by
 */
describe('getSubconsciousRole', () => {
  given('[case1] the built subconscious role', () => {
    when('[t0] its hooks are inspected', () => {
      then('it declares none: the role it serves declares the hook', () => {
        const hooks = ROLE_SUBCONSCIOUS.hooks?.onBrain;
        expect(hooks?.onStop ?? []).toHaveLength(0);
        expect(hooks?.onTool ?? []).toHaveLength(0);
        expect(hooks?.onTalk ?? []).toHaveLength(0);
        expect(hooks?.onBoot ?? []).toHaveLength(0);
      });
    });

    when('[t1] the registry is read', () => {
      then('it holds the subconscious', () => {
        expect(getRoleRegistry().roles.map((role) => role.slug)).toContain(
          'subconscious',
        );
      });
    });
  });
});
