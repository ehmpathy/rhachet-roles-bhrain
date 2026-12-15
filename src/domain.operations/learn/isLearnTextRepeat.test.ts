import { isLearnTextRepeat } from './isLearnTextRepeat';

const WHY_A =
  'I sent the order before I read the pane because the cycle prompt cast the tick as a sweep to finish, so speed felt like the duty.';
const WHY_B =
  'That cast held because my boot lists acts to run each tick yet carries no refusal that fires when an act lacks evidence.';

const TEST_CASES = [
  { description: 'the same text repeats', a: WHY_A, b: WHY_A, expected: true },
  {
    description: 'case and spaces do not hide a repeat',
    a: WHY_A,
    b: `  ${WHY_A.toUpperCase()} `,
    expected: true,
  },
  {
    description: 'one word swapped still repeats',
    a: WHY_A,
    b: WHY_A.replace('sent', 'dispatched'),
    expected: true,
  },
  {
    description: 'a long text held whole in another repeats',
    a: WHY_A,
    b: `${WHY_A} and more after it`,
    expected: true,
  },
  {
    description: 'a distinct cause does not repeat',
    a: WHY_A,
    b: WHY_B,
    expected: false,
  },
  {
    description: 'glue words alone never repeat',
    a: 'the and that this with',
    b: 'the and that this with for',
    expected: false,
  },
];

describe('isLearnTextRepeat', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isLearnTextRepeat({ a: thisCase.a, b: thisCase.b })).toEqual(
        thisCase.expected,
      );
    }),
  );
});
