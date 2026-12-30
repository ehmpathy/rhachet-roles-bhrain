import { BadRequestError } from 'helpful-errors';
import { getError } from 'test-fns';

import { asConcedeRepair } from './asConcedeRepair';

describe('asConcedeRepair', () => {
  test.each([
    [undefined],
    ['now' as const],
    ['later' as const],
  ])('%s is taken as it is', (raw) => {
    expect(asConcedeRepair({ raw })).toEqual(raw);
  });

  test('a typo is refused, and the two words are named', () => {
    const error = getError(() => asConcedeRepair({ raw: 'latr' }));
    expect(error).toBeInstanceOf(BadRequestError);
    expect(error.message).toContain(
      'invalid --repair: "latr". expected one of: now, later',
    );
    expect(error.message).toMatchSnapshot();
  });
});
