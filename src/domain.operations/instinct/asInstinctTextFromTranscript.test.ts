import { given, then, when } from 'test-fns';

import { asInstinctTextFromTranscript } from './asInstinctTextFromTranscript';

const ENTRIES: Record<string, unknown>[] = [
  { type: 'user', message: { content: 'an earlier ask' } },
  {
    type: 'assistant',
    message: { content: [{ type: 'text', text: 'an earlier reply' }] },
  },
  { type: 'user', message: { content: 'why did the deploy fail?' } },
  {
    type: 'assistant',
    message: {
      content: [
        { type: 'thinking', thinking: 'a reason block, never read' },
        {
          type: 'tool_use',
          name: 'Bash',
          input: { command: 'cat deploy.log' },
        },
      ],
    },
  },
  {
    type: 'user',
    message: { content: [{ type: 'tool_result', content: 'quota exceeded' }] },
  },
  {
    type: 'assistant',
    message: { content: [{ type: 'text', text: 'the token expired.' }] },
  },
  {
    type: 'user',
    isMeta: true,
    message: { content: 'a hook replay, not a human' },
  },
];

describe('asInstinctTextFromTranscript', () => {
  given(
    '[case1] a turn with tool calls, a reason block, and a hook replay',
    () => {
      when('[t0] the filter is reply', () => {
        const text = asInstinctTextFromTranscript({
          entries: ENTRIES,
          filter: 'reply',
        });
        then('it keeps the seat text since the last human prompt', () => {
          expect(text).toEqual('the token expired.');
        });
        then(
          'it drops tools, tool results, reason blocks, and prior turns',
          () => {
            expect(text).not.toContain('cat deploy.log');
            expect(text).not.toContain('quota exceeded');
            expect(text).not.toContain('reason block');
            expect(text).not.toContain('earlier reply');
          },
        );
      });

      when('[t1] the filter is exchange', () => {
        const text = asInstinctTextFromTranscript({
          entries: ENTRIES,
          filter: 'exchange',
        });
        then('it holds the peer prompt, then the reply', () => {
          expect(text).toEqual(
            [
              '<<<PEER',
              'why did the deploy fail?',
              'PEER>>>',
              '',
              '<<<REPLY',
              'the token expired.',
              'REPLY>>>',
            ].join('\n'),
          );
        });
      });
    },
  );

  given('[case2] entries with no human prompt', () => {
    when('[t0] the filter is exchange', () => {
      then('the whole set counts as the turn, with no peer block', () => {
        expect(
          asInstinctTextFromTranscript({
            entries: [{ type: 'assistant', message: { content: 'done.' } }],
            filter: 'exchange',
          }),
        ).toEqual('done.');
      });
    });
  });
});
