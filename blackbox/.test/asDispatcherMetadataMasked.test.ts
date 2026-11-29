import { asDispatcherMetadataMasked } from './asDispatcherMetadataMasked';

const TAIL_OF_DISPATCH = [
  '✋ ConstraintError: no skill "instinct.of" found with --role learner',
  '',
  'tip: did you `npx rhachet roles link` the --role this skill comes from?',
  '',
  '{',
  '  "input": {',
  '    "slugRole": "learner",',
  '    "slugSkill": "instinct.of"',
  '  }',
  '}',
  '',
  '[args] run,--skill,instinct.of,--role,learner,get',
  '',
].join('\n');

const TEST_CASES = [
  {
    description: 'masks the json blob and the args line, and keeps every other line',
    given: { text: TAIL_OF_DISPATCH },
    expect: {
      output: [
        '✋ ConstraintError: no skill "instinct.of" found with --role learner',
        '',
        'tip: did you `npx rhachet roles link` the --role this skill comes from?',
        '',
        '$DISPATCH_INPUT',
        '',
        '$DISPATCH_ARGS',
        '',
      ].join('\n'),
    },
  },
  {
    description: 'masks the tail when rhachet painted each line red',
    given: {
      text: '\u001b[31m{\u001b[0m\n\u001b[31m  "input": {\u001b[0m\n\u001b[31m    "slugSkill": "x"\u001b[0m\n\u001b[31m  }\u001b[0m\n\u001b[31m}\u001b[0m\n\u001b[31m[args] run,--skill,x\u001b[0m\n',
    },
    expect: { output: '$DISPATCH_INPUT\n$DISPATCH_ARGS\n' },
  },
  {
    description: 'leaves a stream with no dispatch tail byte for byte',
    given: { text: '🦉 so it is\n   └─ state = enabled\n' },
    expect: { output: '🦉 so it is\n   └─ state = enabled\n' },
  },
  {
    description: 'leaves a json object that is not the dispatch input untouched',
    given: { text: '{\n  "slug": "a"\n}\n' },
    expect: { output: '{\n  "slug": "a"\n}\n' },
  },
];

describe('asDispatcherMetadataMasked', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asDispatcherMetadataMasked(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
