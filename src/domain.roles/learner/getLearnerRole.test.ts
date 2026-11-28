import { given, then, when } from 'test-fns';

import { ROLE_LEARNER } from './getLearnerRole';

/**
 * .what = unit cases proving the learner role registers the memory guard hook
 * .why = the integration suite proves the guard command works, but no other test
 *        asserts the role actually wires it as an onTool hook. without this, the
 *        onTool entry could be deleted and every other test would still pass while
 *        the hook silently stops firing in consuming repos (the wish requires the
 *        hook be "registered via the learner role boot/init")
 */
describe('getLearnerRole', () => {
  given('[case1] the built learner role', () => {
    when('[t0] its onTool hooks are inspected', () => {
      const onToolHooks = ROLE_LEARNER.hooks?.onBrain?.onTool ?? [];

      then('it registers exactly one onTool hook', () => {
        expect(onToolHooks).toHaveLength(1);
      });

      then(
        'the hook invokes the memory guard via its bash front, --mode hook',
        () => {
          // the front answers a call with no `.claude` path by builtins, and execs the
          // stock memory.guard.sh on any doubt (#860); never a raw node -e eval
          expect(onToolHooks[0]?.command).toEqual(
            'bash .agent/repo=bhrain/role=learner/inits/claude.hooks/memory.guard.fast.sh --mode hook',
          );
        },
      );

      then('the hook fires before Write, Edit, and Bash tools', () => {
        expect(onToolHooks[0]?.filter?.when).toEqual('before');
        expect(onToolHooks[0]?.filter?.what).toEqual('Write|Edit|Bash');
      });
    });

    when('[t1] its onStop hooks are inspected', () => {
      const onStopHooks = ROLE_LEARNER.hooks?.onBrain?.onStop ?? [];

      then('it registers no onStop hook at all', () => {
        // the term hook is opt-in via `learn.terms.hook`, default off: a staleness
        // nudge that holds the stop charges every session for a distillation most
        // sessions do not owe, so the role declares none and only a repo that asks pays.
        expect(onStopHooks).toHaveLength(0);
      });
    });
  });
});
