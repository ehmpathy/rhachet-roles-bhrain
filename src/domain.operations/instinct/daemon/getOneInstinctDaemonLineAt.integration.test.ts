import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneInstinctDaemonLineAt } from './getOneInstinctDaemonLineAt';

const prompt = JSON.stringify({
  type: 'user',
  timestamp: '2026-11-29T11:00:00.000Z',
  message: { role: 'user', content: [{ type: 'text', text: 'is it warm?' }] },
});
const reply = JSON.stringify({
  type: 'assistant',
  timestamp: '2026-11-29T11:00:05.000Z',
  message: { role: 'assistant', content: [{ type: 'text', text: 'it is.' }] },
});

describe('getOneInstinctDaemonLineAt', () => {
  given('[case1] a transcript of two whole lines and one mid-write', () => {
    const scene = useBeforeAll(async () => {
      const dir = genTempDir({ slug: 'instinct-daemon-line-at' });
      const transcriptPath = path.join(dir, 'session.jsonl');
      await fs.writeFile(
        transcriptPath,
        `${prompt}\n${reply}\n{"type":"assistant","mess`,
      );
      return {
        transcriptPath,
        replyAt: Buffer.byteLength(`${prompt}\n`, 'utf-8'),
        tornAt: Buffer.byteLength(`${prompt}\n${reply}\n`, 'utf-8'),
      };
    });

    when('[t0] the line at the second offset is read', () => {
      then('it is that line alone, with the bytes it spans', async () => {
        const line = await getOneInstinctDaemonLineAt({
          transcriptPath: scene.transcriptPath,
          at: scene.replyAt,
        });
        expect(line?.from).toEqual(scene.replyAt);
        expect(line?.to).toEqual(scene.tornAt);
        expect(line?.at).toEqual('2026-11-29T11:00:05.000Z');
        expect(line?.entry.type).toEqual('assistant');
      });
    });

    when('[t1] the line mid-write is read', () => {
      then('it reads as null, never torn', async () => {
        expect(
          await getOneInstinctDaemonLineAt({
            transcriptPath: scene.transcriptPath,
            at: scene.tornAt,
          }),
        ).toEqual(null);
      });
    });

    when('[t2] an offset past the end is read', () => {
      then('it reads as null', async () => {
        expect(
          await getOneInstinctDaemonLineAt({
            transcriptPath: scene.transcriptPath,
            at: scene.tornAt + 1_000,
          }),
        ).toEqual(null);
      });
    });
  });
});
