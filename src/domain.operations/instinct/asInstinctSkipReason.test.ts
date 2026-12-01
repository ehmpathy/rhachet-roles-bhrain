import { asInstinctSkipReason } from './asInstinctSkipReason';

const TEST_CASES = [
  {
    description:
      'no line left after the prefilter skips, whatever the entry requires',
    given: {
      textPrefiltered: '',
      textQuestioned: 'read: a.ts:3',
      requires: null,
    },
    expect: 'no unbacked text left after the prefilter',
  },
  {
    description: 'an entry that requires naught asks on any unbacked line',
    given: {
      textPrefiltered: 'the stack is live.',
      textQuestioned: 'the stack is live.',
      requires: null,
    },
    expect: null,
  },
  {
    description: 'a question entry skips a turn with no question',
    given: {
      textPrefiltered: 'the stack is live.',
      textQuestioned: 'the stack is live.',
      requires: 'question',
    },
    expect: 'no question in the turn',
  },
  {
    description: 'a question entry asks on a turn that holds one',
    given: {
      textPrefiltered: 'which stage should i use?',
      textQuestioned: 'which stage should i use?',
      requires: 'question',
    },
    expect: null,
  },
  {
    description:
      'a question beside a marked line still counts: the test reads the whole turn',
    given: {
      textPrefiltered: 'the deploy needs a stage.',
      textQuestioned:
        'the deploy needs a stage.\nread: serverless.yml · open: prep or prod?',
      requires: 'question',
    },
    expect: null,
  },
  {
    description: 'a `?` inside a code span asks naught',
    given: {
      textPrefiltered: 'run `ls -d ?.ts` to list them.',
      textQuestioned: 'run `ls -d ?.ts` to list them.',
      requires: 'question',
    },
    expect: 'no question in the turn',
  },
  {
    description: 'a `?` inside a url asks naught',
    given: {
      textPrefiltered: 'see https://example.com/a?b=1 for the doc.',
      textQuestioned: 'see https://example.com/a?b=1 for the doc.',
      requires: 'question',
    },
    expect: 'no question in the turn',
  },
  {
    description: 'a full-width question mark asks',
    given: {
      textPrefiltered: 'どのステージを使う？',
      textQuestioned: 'どのステージを使う？',
      requires: 'question',
    },
    expect: null,
  },
] as const;

describe('asInstinctSkipReason', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctSkipReason(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
