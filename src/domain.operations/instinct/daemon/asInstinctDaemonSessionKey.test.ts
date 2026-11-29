import { given, then, when } from 'test-fns';

import { asInstinctDaemonSessionKey } from './asInstinctDaemonSessionKey';

describe('asInstinctDaemonSessionKey', () => {
  given('[case1] a hook payload with a session id', () => {
    when('[t0] the session key is cast', () => {
      then('the id is the key, made file-safe', () => {
        expect(
          asInstinctDaemonSessionKey({
            sessionId: 'abc/def 1',
            transcriptPath: '/x/y.jsonl',
          }),
        ).toEqual('abc-def-1');
      });
    });
  });

  given('[case2] a hook payload with no session id', () => {
    when('[t0] the session key is cast', () => {
      then('the transcript base name is the key', () => {
        expect(
          asInstinctDaemonSessionKey({
            sessionId: null,
            transcriptPath: '/x/28230521-39ee.jsonl',
          }),
        ).toEqual('28230521-39ee');
      });
    });
  });
});
