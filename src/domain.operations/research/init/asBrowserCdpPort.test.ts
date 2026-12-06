import { given, then, when } from 'test-fns';

import { asBrowserCdpPort } from './asBrowserCdpPort';

/**
 * .what = known session names and the port bhrowser's formula gives each
 * .why = pins the transformer in isolation; each port is 9222 + md5(name)[0:4] % 778, worked by
 *        hand (e.g. md5('research-q1') opens `6930`; 0x6930 = 26928; 26928 % 778 = 476; 9698).
 *        the integration test cross-checks the same formula against the installed bhrowser skill
 */
const TEST_CASES = [
  { session: 'research-q1', port: 9698 },
  { session: 'v2026_10_12.consensus-algorithms-v1-q1', port: 9936 },
  { session: '', port: 9841 },
];

describe('asBrowserCdpPort', () => {
  // one scene per known session: the given names the session, the when derives its port
  TEST_CASES.map((testCase, index) =>
    given(
      `[case${index + 1}] the session ${JSON.stringify(testCase.session)}`,
      () => {
        const session = testCase.session;
        when('[t0] the port is derived', () => {
          then(`the port is ${testCase.port}`, () => {
            expect(asBrowserCdpPort({ session })).toEqual(testCase.port);
          });
        });
      },
    ),
  );

  given(`[case${TEST_CASES.length + 1}] any session name`, () => {
    when('[t0] the port is derived', () => {
      then('it falls within bhrowser span, 9222 through 9999', () => {
        for (const session of ['a', 'b', 'research-q42', 'x'.repeat(200)]) {
          const port = asBrowserCdpPort({ session });
          expect(port).toBeGreaterThanOrEqual(9222);
          expect(port).toBeLessThanOrEqual(9999);
        }
      });
    });
  });
});
