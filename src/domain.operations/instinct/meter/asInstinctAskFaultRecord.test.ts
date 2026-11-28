import { ConstraintError, MalfunctionError } from 'helpful-errors';
import { given, then, when } from 'test-fns';

import { asInstinctAskFaultRecord } from './asInstinctAskFaultRecord';

const ENTRY = {
  slug: 'question-assumptions',
  role: 'skeptic',
  nudge: 'soft' as const,
};

describe('asInstinctAskFaultRecord', () => {
  given('[case1] a ConstraintError with a hint', () => {
    when('[t0] the fault is recorded', () => {
      then(
        'it records the class, the first line, the hint, and the entry',
        () => {
          const record = asInstinctAskFaultRecord({
            error: new ConstraintError('the instinct brain is not registered', {
              hint: 'pick a registered brain',
            }),
            entry: ENTRY,
          });
          expect(record.class).toEqual('ConstraintError');
          expect(record.headline).toContain(
            'the instinct brain is not registered',
          );
          expect(record.headline).not.toContain('\n');
          expect(record.hint).toEqual('pick a registered brain');
          expect(record.entry).toEqual(ENTRY);
        },
      );
    });
  });

  given('[case2] a MalfunctionError with no hint', () => {
    when('[t0] the fault is recorded', () => {
      then('it records a null hint', () => {
        const record = asInstinctAskFaultRecord({
          error: new MalfunctionError('the brain socket dropped'),
          entry: null,
        });
        expect(record.class).toEqual('MalfunctionError');
        expect(record.hint).toBeNull();
      });
    });
  });

  given('[case3] a throw that is not an Error', () => {
    when('[t0] the fault is recorded', () => {
      then('it records class unknown and the stringified value', () => {
        const record = asInstinctAskFaultRecord({ error: 'boom', entry: null });
        expect(record).toEqual({
          class: 'unknown',
          headline: 'boom',
          hint: null,
          entry: null,
        });
      });
    });
  });
});
