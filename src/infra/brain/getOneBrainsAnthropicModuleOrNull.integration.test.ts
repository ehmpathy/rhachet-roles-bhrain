import { given, then, when } from 'test-fns';

import { getOneBrainsAnthropicModuleOrNull } from './getOneBrainsAnthropicModuleOrNull';

describe('getOneBrainsAnthropicModuleOrNull', () => {
  given('[case1] the brains package is installed', () => {
    when('[t0] the module is loaded', () => {
      then('it returns the module with its repl getter', () => {
        const module = getOneBrainsAnthropicModuleOrNull();
        expect(module).not.toBeNull();
        expect(typeof module?.getBrainReplsByAnthropic).toEqual('function');
      });
    });
  });

  // the absent-or-rethrow split is one call of isModuleNotFoundOf, proven on real errors in
  // isModuleNotFoundOf.test.ts; the package cannot be uninstalled mid-suite, and a module mock
  // in a test is forbidden, so the require itself is proven here on the installed case alone
});
