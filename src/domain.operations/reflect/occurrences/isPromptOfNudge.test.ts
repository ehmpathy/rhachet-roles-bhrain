import { isPromptOfNudge } from './isPromptOfNudge';

const TEST_CASES = [
  {
    description: 'a goal store nudge opens with a role glyph',
    given: {
      prompt: '🦉 goal.tree: 10 open goal(s) with no progress for over 3h',
    },
    expect: { output: true },
  },
  {
    description: 'a route nudge opens with a role glyph',
    given: { prompt: '🗿 you can do it! drive on, fulcrum, and converge' },
    expect: { output: true },
  },
  {
    description: 'whitespace ahead of the glyph does not hide it',
    given: { prompt: '  🦉 goal.tree: stale' },
    expect: { output: true },
  },
  {
    description: 'a human prompt opens with a word',
    given: { prompt: 'go do it now' },
    expect: { output: false },
  },
  {
    description: 'a glyph mid-prompt is a human who used one',
    given: { prompt: 'nice work 🦉 now ship it' },
    expect: { output: false },
  },
  {
    description: 'a prompt that opens with a digit is no nudge',
    given: { prompt: '1. fix the hook' },
    expect: { output: false },
  },
];

describe('isPromptOfNudge', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isPromptOfNudge(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
