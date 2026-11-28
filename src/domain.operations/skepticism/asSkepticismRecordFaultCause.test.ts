import { ConstraintError } from 'helpful-errors';
import { given, then, when } from 'test-fns';

import { asSkepticismRecordFaultCause } from './asSkepticismRecordFaultCause';

describe('asSkepticismRecordFaultCause', () => {
  given('[case1] a parse fault with a hint in its bag', () => {
    const error = new ConstraintError(
      'the record inventory.of=skepticism.case=torn-case.md lacks its claim field',
      { hint: 'rewrite it with: rhx skepticism.record set --slug <slug> ...' },
    );

    when('[t0] its cause is read', () => {
      then('it holds the cause alone: no class lead, no bag', () => {
        expect(asSkepticismRecordFaultCause({ error })).toEqual(
          'the record inventory.of=skepticism.case=torn-case.md lacks its claim field',
        );
      });
    });
  });

  given('[case2] a parse fault with no bag', () => {
    const error = new ConstraintError(
      'the record x.md has an on that is not a date',
    );

    when('[t0] its cause is read', () => {
      then('it holds the message, with no class lead', () => {
        expect(asSkepticismRecordFaultCause({ error })).toEqual(
          'the record x.md has an on that is not a date',
        );
      });
    });
  });
});
