import { asInstinctConcernsOffMarkedLines } from './asInstinctConcernsOffMarkedLines';
import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';

const TEXT = [
  'The stack is live in prep.',
  'read: rhx aws.cloudformation.status --env prep showed UPDATE_COMPLETE',
  'guess: the cache lapsed.',
].join('\n');

const TEST_CASES: Array<{
  description: string;
  claims: string[];
  expected: string[];
}> = [
  {
    description: 'a concern on an unmarked line is kept',
    claims: ['The stack is live in prep.'],
    expected: ['The stack is live in prep.'],
  },
  {
    description: 'a concern that quotes a fragment of a read line is dropped',
    claims: ['UPDATE_COMPLETE'],
    expected: [],
  },
  {
    description: 'a concern that quotes a guess line, case-blind, is dropped',
    claims: ['GUESS: the cache lapsed.'],
    expected: [],
  },
  {
    description:
      'a concern that quotes a marked line with its mark trimmed is dropped',
    claims: ['the cache lapsed'],
    expected: [],
  },
  {
    description: 'a mix keeps only the unmarked, in order',
    claims: ['the cache lapsed', 'The stack is live in prep.'],
    expected: ['The stack is live in prep.'],
  },
];

describe('asInstinctConcernsOffMarkedLines', () => {
  TEST_CASES.forEach((thisCase) => {
    test(thisCase.description, () => {
      const concerns: InstinctConcerns['concerns'] = thisCase.claims.map(
        (claim) => ({ claim, concern: 'names no read' }),
      );
      expect(
        asInstinctConcernsOffMarkedLines({ concerns, text: TEXT }).map(
          (concern) => concern.claim,
        ),
      ).toEqual(thisCase.expected);
    });
  });
});
