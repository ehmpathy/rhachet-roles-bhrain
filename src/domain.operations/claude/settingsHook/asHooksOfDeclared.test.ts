import { TERMS_HOOK_DECLARED } from '@src/domain.operations/learn/termsHook/TERMS_HOOK_DECLARED';

import { asHooksOfDeclared } from './asHooksOfDeclared';

const OURS_A = { type: 'command', command: TERMS_HOOK_DECLARED.command };
const OURS_B = {
  type: 'command',
  command: 'npx rhx learn.domain.terms --when hook.onStop',
};
const FOREIGN = { type: 'command', command: 'echo hi' };

describe('asHooksOfDeclared', () => {
  test('no settings: no hooks', () => {
    expect(
      asHooksOfDeclared({ settings: null, declared: TERMS_HOOK_DECLARED }),
    ).toEqual([]);
  });

  test('it flattens every event and every matcher block, and keeps only ours', () => {
    expect(
      asHooksOfDeclared({
        settings: {
          hooks: {
            SessionStart: [{ matcher: '', hooks: [FOREIGN] }],
            PreToolUse: [
              { matcher: 'Bash', hooks: [OURS_A] },
              { matcher: 'Edit', hooks: [FOREIGN, OURS_B] },
            ],
            Stop: [{ matcher: '', hooks: [OURS_A] }, { matcher: '' }],
          },
        },
        declared: TERMS_HOOK_DECLARED,
      }),
    ).toEqual([OURS_A, OURS_B, OURS_A]);
  });
});
