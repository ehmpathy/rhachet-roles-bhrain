import { UnexpectedCodePathError } from 'helpful-errors';
import { getError } from 'test-fns';

import { asOnlyItem } from './asOnlyItem';

describe('asOnlyItem', () => {
  test('a list of one gives that item', () => {
    expect(asOnlyItem({ items: ['a.yml'] })).toEqual('a.yml');
  });

  test('an empty list fails loud', () => {
    const error = getError(() => asOnlyItem({ items: [] }));
    expect(error).toBeInstanceOf(UnexpectedCodePathError);
  });

  test('a list of two fails loud, never picks the first', () => {
    const error = getError(() => asOnlyItem({ items: ['a.yml', 'b.yml'] }));
    expect(error).toBeInstanceOf(UnexpectedCodePathError);
  });
});
