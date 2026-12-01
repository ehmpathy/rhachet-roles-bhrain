import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneInstinctDaemonCursorFresh } from './getOneInstinctDaemonCursorFresh';

/**
 * .what = one transcript line each of a human prompt, a seat reply, and a tool result
 * .note = a tool result rides a user entry, so it must never read as a prompt
 */
const human = (text: string): string =>
  JSON.stringify({
    type: 'user',
    message: { role: 'user', content: [{ type: 'text', text }] },
  });
const said = (text: string): string =>
  JSON.stringify({
    type: 'assistant',
    message: { role: 'assistant', content: [{ type: 'text', text }] },
  });
const toolResult = (text: string): string =>
  JSON.stringify({
    type: 'user',
    message: {
      role: 'user',
      content: [{ type: 'tool_result', tool_use_id: 't1', content: text }],
    },
  });

/**
 * .what = a transcript at a temp path with the given text
 */
const genTranscript = async (input: { text: string }): Promise<string> => {
  const dir = genTempDir({ slug: 'instinct-daemon-cursor-fresh' });
  const transcriptPath = path.join(dir, 'session.jsonl');
  await fs.writeFile(transcriptPath, input.text);
  return transcriptPath;
};

describe('getOneInstinctDaemonCursorFresh', () => {
  given('[case1] a transcript of two turns, the last one open', () => {
    const scene = useBeforeAll(async () => {
      const head = `${human('is the cache warm?')}\n${said('it is.')}\n`;
      const tail = `${human('and the queue?')}\n${said('empty.')}\n${toolResult('x'.repeat(5_000))}\n${said('still empty.')}\n`;
      return {
        transcriptPath: await genTranscript({ text: `${head}${tail}` }),
        lastPromptAt: Buffer.byteLength(head, 'utf-8'),
      };
    });

    when('[t0] the fresh cursor is found', () => {
      then(
        'it lands at the last human prompt, past the tool result',
        async () => {
          const cursor = await getOneInstinctDaemonCursorFresh({
            transcriptPath: scene.transcriptPath,
          });
          expect(cursor.offset).toEqual(scene.lastPromptAt);
          expect(cursor.turnFrom).toEqual(scene.lastPromptAt);
        },
      );
    });
  });

  given('[case2] a transcript whose last line is mid-write', () => {
    const scene = useBeforeAll(async () => {
      const head = `${human('first')}\n${said('one.')}\n`;
      const whole = `${head}${human('second')}\n`;
      return {
        transcriptPath: await genTranscript({
          text: `${whole}${human('third, not yet whole').slice(0, 20)}`,
        }),
        lastPromptAt: Buffer.byteLength(head, 'utf-8'),
      };
    });

    when('[t0] the fresh cursor is found', () => {
      then(
        'the torn tail is never read as a prompt: the last whole one wins',
        async () => {
          const cursor = await getOneInstinctDaemonCursorFresh({
            transcriptPath: scene.transcriptPath,
          });
          expect(cursor.offset).toEqual(scene.lastPromptAt);
        },
      );
    });
  });

  given('[case3] a transcript with no human prompt', () => {
    const scene = useBeforeAll(async () => ({
      transcriptPath: await genTranscript({
        text: `${said('a reply with no prompt')}\n`,
      }),
    }));

    when('[t0] the fresh cursor is found', () => {
      then('it starts at the first byte', async () => {
        const cursor = await getOneInstinctDaemonCursorFresh({
          transcriptPath: scene.transcriptPath,
        });
        expect(cursor.offset).toEqual(0);
      });
    });
  });

  given('[case4] a transcript whose lines span many read chunks', () => {
    const scene = useBeforeAll(async () => {
      // 64 KiB is the default stream chunk; each turn here is ~20 KiB, so lines cross chunk edges
      const turn = (index: number): string =>
        `${human(`ask ${index}`)}\n${said('y'.repeat(20_000))}\n`;
      const turns = Array.from({ length: 40 }, (_, index) => turn(index));
      const head = turns.slice(0, -1).join('');
      return {
        transcriptPath: await genTranscript({ text: turns.join('') }),
        lastPromptAt: Buffer.byteLength(head, 'utf-8'),
      };
    });

    when('[t0] the fresh cursor is found', () => {
      then('the byte offsets stay exact across chunk edges', async () => {
        const cursor = await getOneInstinctDaemonCursorFresh({
          transcriptPath: scene.transcriptPath,
        });
        expect(cursor.offset).toEqual(scene.lastPromptAt);
      });
    });
  });
});
