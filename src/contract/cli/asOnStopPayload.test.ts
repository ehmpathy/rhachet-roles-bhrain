import { ConstraintError } from 'helpful-errors';
import { getError, given, then, when } from 'test-fns';

import { asOnStopPayload } from './asOnStopPayload';

describe('asOnStopPayload', () => {
  given('[case1] a pipe of json', () => {
    when('[t0] the json is an object', () => {
      then('the object is returned', () => {
        expect(
          asOnStopPayload({
            raw: '{"transcript_path":"/t.jsonl","session_id":"s1"}',
            skill: 'instinct.of',
          }),
        ).toEqual({ transcript_path: '/t.jsonl', session_id: 's1' });
      });
    });

    when('[t1] the json is not an object', () => {
      then('a number and null each read as an empty payload', () => {
        expect(asOnStopPayload({ raw: '7', skill: 'instinct' })).toEqual({});
        expect(asOnStopPayload({ raw: 'null', skill: 'instinct' })).toEqual({});
      });
    });
  });

  given('[case2] a pipe that is not json', () => {
    when('[t0] the payload is parsed', () => {
      then('a constraint names the skill, the cause, and the fix', async () => {
        const error = await getError(async () =>
          asOnStopPayload({ raw: 'not json', skill: 'instinct.of' }),
        );
        expect(error).toBeInstanceOf(ConstraintError);
        expect(error.message).toMatchSnapshot();
      });
    });
  });
});
