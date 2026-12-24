import { asStopHaltLines } from './asStopHaltLines';
import { getAllAnswerShapesOfCheck } from './getAllAnswerShapesOfCheck';

const HELD = [
  {
    pattern: {
      label: 'undone',
      saidBy: 'clone' as const,
      when: 'any' as const,
      countsIf: 'last' as const,
      regex: /x/,
      why: 'a goal left undone is a promise broken',
      cure: 'do it',
      answeredBy: 'solution' as const,
    },
    occurrence: {
      label: 'undone',
      path: '',
      turn: 3,
      tool: null,
      head: 'the deploy is not verified.',
      endedTurn: true,
      lastWords: null,
    },
  },
];

describe('asStopHaltLines', () => {
  test('a solution halt names the line, why, cure, answers, and the remember path', () => {
    const lines = asStopHaltLines({
      check: 'solution',
      held: HELD,
      remember: 'briefs/im_an.achiever.md',
    });
    const text = lines.join('\n');
    expect(text).toContain('the deploy is not verified.');
    expect(text).toContain('a goal left undone is a promise broken');
    expect(text).toContain('do it');
    expect(text).toContain('act: <command>');
    expect(text).toContain('remember: briefs/im_an.achiever.md');
    expect(lines).toMatchSnapshot();
  });

  test.each([
    'solution',
    'charter',
  ] as const)('every %s answer shape the check parses is printed in its halt', (check) => {
    const text = asStopHaltLines({
      check,
      held: HELD,
      remember: 'briefs/im_an.achiever.md',
    }).join('\n');
    getAllAnswerShapesOfCheck({ check }).forEach((answer) =>
      expect(text).toContain(answer.shape),
    );
  });

  test('a halt holds no blank line inside its tree', () => {
    const lines = asStopHaltLines({
      check: 'charter',
      held: HELD,
      remember: 'x',
    });
    expect(lines.slice(2).filter((line) => line.trim() === '')).toEqual([]);
  });
});
