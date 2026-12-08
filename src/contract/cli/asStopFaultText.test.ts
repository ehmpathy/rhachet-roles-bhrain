import {
  BadRequestError,
  ConstraintError,
  MalfunctionError,
} from 'helpful-errors';

import { asStopFaultText } from './asStopFaultText';

describe('asStopFaultText', () => {
  const TEST_CASES = [
    {
      description: 'a constraint reads one class header',
      error: new ConstraintError('--via must be solution or charter', {
        via: 'charm',
      }),
      expect: {
        opens: '✋ ConstraintError: --via must be',
        doubled: '✋ ConstraintError: ✋',
      },
    },
    {
      description: 'a bad request reads one constraint header',
      error: new BadRequestError('goal not found', { slug: 'x' }),
      expect: {
        opens: '✋ ConstraintError: goal not found',
        doubled: '✋ ConstraintError: ✋',
      },
    },
    {
      description: 'a malfunction reads one class header',
      error: new MalfunctionError('the Stop payload is not json', {
        reason: 'x',
      }),
      expect: {
        opens: '💥 MalfunctionError: the Stop payload',
        doubled: '💥 MalfunctionError: 💥',
      },
    },
    {
      description: 'a raw error gains one class header',
      error: new Error('boom'),
      expect: {
        opens: '💥 MalfunctionError: boom',
        doubled: '💥 MalfunctionError: 💥',
      },
    },
  ];

  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const text = asStopFaultText({ error: thisCase.error });
      expect(text.startsWith(thisCase.expect.opens)).toBe(true);
      expect(text).not.toContain(thisCase.expect.doubled);
    }),
  );
});
