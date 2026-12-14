import { asHashesOfCoversArgs } from './asHashesOfCoversArgs';

const TEST_CASES = [
  {
    description: 'a comma list → each hash',
    given: { args: ['--covers', 'a1,b2,c3', '--slug', 'x'], from: 1 },
    expect: { hashes: ['a1', 'b2', 'c3'], consumed: 1 },
  },
  {
    description: 'a space list → each hash, none dropped',
    given: {
      args: ['--covers', 'a1', 'b2', 'c3', '--closed.why', 'w'],
      from: 1,
    },
    expect: { hashes: ['a1', 'b2', 'c3'], consumed: 3 },
  },
  {
    description: 'a mixed list at the end of argv → each hash',
    given: { args: ['--covers', 'a1,b2', 'c3'], from: 1 },
    expect: { hashes: ['a1', 'b2', 'c3'], consumed: 2 },
  },
  {
    description: 'a comma at the end → no empty hash',
    given: { args: ['--covers', 'a1,', '--slug', 'x'], from: 1 },
    expect: { hashes: ['a1'], consumed: 1 },
  },
];

describe('asHashesOfCoversArgs', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asHashesOfCoversArgs(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
