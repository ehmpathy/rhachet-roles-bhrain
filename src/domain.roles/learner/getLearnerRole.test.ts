import { given, then, when } from 'test-fns';

import { ROLE_LEARNER } from './getLearnerRole';

/**
 * .what = unit cases that prove the learner role declares its memory guard, reflect, and walk hooks
 * .why = the integration suites prove each command works, but no other test asserts the role
 *        actually wires them. without this, a hook entry could be deleted or mis-typed and every
 *        other test would still pass while the hook silently goes dead in a consumer repo
 */
describe('getLearnerRole', () => {
  given('[case1] the built learner role', () => {
    when('[t0] its onTool hooks are inspected', () => {
      const onToolHooks = ROLE_LEARNER.hooks?.onBrain?.onTool ?? [];

      then('it registers exactly one onTool hook', () => {
        expect(onToolHooks).toHaveLength(1);
      });

      then(
        'the hook invokes the memory guard skill via rhx --mode hook',
        () => {
          // conformant registration: a skill invoked via `rhx <skill> --mode hook`
          // (same pattern as the driver role's route.bounce), not a raw node -e eval
          expect(onToolHooks[0]?.command).toContain('rhx memory.guard');
          expect(onToolHooks[0]?.command).toContain('--mode hook');
        },
      );

      then('the hook fires before Write, Edit, and Bash tools', () => {
        expect(onToolHooks[0]?.filter?.when).toEqual('before');
        expect(onToolHooks[0]?.filter?.what).toEqual('Write|Edit|Bash');
      });
    });

    when('[t1] its onStop hooks are inspected', () => {
      const onStopHooks = ROLE_LEARNER.hooks?.onBrain?.onStop ?? [];

      then('it registers exactly the reflect and walk Stop hooks', () => {
        expect(onStopHooks.map((hook) => hook.command)).toEqual([
          '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.reflect.sh --when hook.onStop',
          '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.walk.sh --when hook.onStop',
        ]);
      });

      then('🔴 no onStop hook is the term hook, which stays opt-in', () => {
        // the term hook is opt-in via `learn.terms.hook`, default off: a staleness
        // nudge that holds the stop charges every session for a distillation most
        // sessions do not owe, so only a repo that asks pays. the reflect and walk Stop
        // hooks the role does declare exit in bash, before node, when naught is open.
        expect(
          onStopHooks.filter((hook) =>
            hook.command.includes('learn.domain.terms'),
          ),
        ).toEqual([]);
      });

      then('each Stop hook is bounded by a 5s timeout', () => {
        onStopHooks.forEach((hook) => expect(hook.timeout).toEqual('PT5S'));
      });
    });

    when('[t2] its onTalk hooks are inspected', () => {
      const onTalkHooks = ROLE_LEARNER.hooks?.onBrain?.onTalk ?? [];

      then(
        'it registers exactly the walk prompt hook, behind the role-link guard',
        () => {
          expect(onTalkHooks.map((hook) => hook.command)).toEqual([
            '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.walk.sh --when hook.onTalk',
          ]);
          expect(onTalkHooks[0]?.timeout).toEqual('PT5S');
        },
      );
    });
  });
});
