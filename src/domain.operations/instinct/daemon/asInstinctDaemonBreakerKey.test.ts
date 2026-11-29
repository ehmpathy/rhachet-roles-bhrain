import { given, then, when } from 'test-fns';

import { asInstinctDaemonBreakerKey } from './asInstinctDaemonBreakerKey';

describe('asInstinctDaemonBreakerKey', () => {
  given('[case1] a seat with no brain env', () => {
    when('[t0] its breaker key is cast', () => {
      then('its key is default', () => {
        expect(asInstinctDaemonBreakerKey({ brainEnv: null })).toEqual(
          'default',
        );
      });
    });
  });

  given('[case2] two seats under one brain env', () => {
    when('[t0] each breaker key is cast', () => {
      then('they share one file-safe key', () => {
        const a = asInstinctDaemonBreakerKey({ brainEnv: '/home/a/.claude' });
        const b = asInstinctDaemonBreakerKey({ brainEnv: '/home/a/.claude' });
        expect(a).toEqual(b);
        expect(a).toMatch(/^[0-9a-f]{16}$/);
      });
    });
  });
});
