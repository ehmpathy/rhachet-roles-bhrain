import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

import { asInstinctEntryLean } from './asInstinctEntryLean';
import { asInstinctEntryText } from './asInstinctEntryText';

const TEST_CASES: {
  description: string;
  given: { entry: Record<string, unknown> };
  expect: { lean: Record<string, unknown>; text: string; isHuman: boolean };
}[] = [
  {
    description: 'an assistant reply keeps its text and drops a tool call body',
    given: {
      entry: {
        type: 'assistant',
        uuid: 'x',
        message: {
          content: [
            { type: 'text', text: 'the suite is green' },
            { type: 'tool_use', name: 'Read', input: { file_path: '/big' } },
          ],
        },
      },
    },
    expect: {
      lean: {
        type: 'assistant',
        isMeta: undefined,
        isSidechain: undefined,
        isCompactSummary: undefined,
        message: {
          content: [
            { type: 'text', text: 'the suite is green' },
            { type: 'tool_use' },
          ],
        },
      },
      text: 'the suite is green',
      isHuman: false,
    },
  },
  {
    description:
      'a tool result keeps its type alone, so it still reads as no human turn',
    given: {
      entry: {
        type: 'user',
        message: {
          content: [{ type: 'tool_result', content: 'x'.repeat(10_000) }],
        },
      },
    },
    expect: {
      lean: {
        type: 'user',
        isMeta: undefined,
        isSidechain: undefined,
        isCompactSummary: undefined,
        message: { content: [{ type: 'tool_result' }] },
      },
      text: '',
      isHuman: false,
    },
  },
  {
    description:
      'a human prompt of bare text is kept whole and reads as a human turn',
    given: { entry: { type: 'user', message: { content: 'is it done?' } } },
    expect: {
      lean: {
        type: 'user',
        isMeta: undefined,
        isSidechain: undefined,
        isCompactSummary: undefined,
        message: { content: 'is it done?' },
      },
      text: 'is it done?',
      isHuman: true,
    },
  },
];

describe('asInstinctEntryLean', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const lean = asInstinctEntryLean(thisCase.given);
      expect(lean).toEqual(thisCase.expect.lean);
      expect(asInstinctEntryText(lean)).toEqual(thisCase.expect.text);
      expect(isHumanTurn(lean)).toEqual(thisCase.expect.isHuman);
    }),
  );
});
