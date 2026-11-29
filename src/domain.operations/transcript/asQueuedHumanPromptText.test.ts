import { asQueuedHumanPromptText } from './asQueuedHumanPromptText';

const TEST_CASES = [
  {
    description: 'a user entry is not a queued prompt',
    given: {
      type: 'user',
      attachment: { type: 'queued_command', humanTurn: true, prompt: 'hi' },
    },
    expect: null,
  },
  {
    description: 'an attachment of another type is not one',
    given: {
      type: 'attachment',
      attachment: { type: 'file', humanTurn: true, prompt: 'hi' },
    },
    expect: null,
  },
  {
    description: 'a queued command a machine sent is not one',
    given: {
      type: 'attachment',
      attachment: { type: 'queued_command', humanTurn: false, prompt: 'hi' },
    },
    expect: null,
  },
  {
    description: 'a queued command marked humanTurn is the human text, trimmed',
    given: {
      type: 'attachment',
      attachment: {
        type: 'queued_command',
        humanTurn: true,
        prompt: '  stop there  ',
      },
    },
    expect: 'stop there',
  },
  {
    description:
      'a queued command of human origin counts too, with no humanTurn flag',
    given: {
      type: 'attachment',
      attachment: {
        type: 'queued_command',
        origin: { kind: 'human' },
        prompt: 'go on',
      },
    },
    expect: 'go on',
  },
  {
    description: 'a blank prompt is no prompt',
    given: {
      type: 'attachment',
      attachment: { type: 'queued_command', humanTurn: true, prompt: '   ' },
    },
    expect: null,
  },
  {
    description: 'a prompt that is not a string is no prompt',
    given: {
      type: 'attachment',
      attachment: { type: 'queued_command', humanTurn: true, prompt: 7 },
    },
    expect: null,
  },
  {
    description: 'an attachment entry with no attachment is not one',
    given: { type: 'attachment' },
    expect: null,
  },
];

describe('asQueuedHumanPromptText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asQueuedHumanPromptText(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
