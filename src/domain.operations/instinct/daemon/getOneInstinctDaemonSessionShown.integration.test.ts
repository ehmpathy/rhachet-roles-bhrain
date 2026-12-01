import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonSessionShown } from './getOneInstinctDaemonSessionShown';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';

/**
 * .what = a home and a repo where one session's two instincts sit at the cursors given
 */
const genScene = (input: { slug: string; offsets: number[] }) => {
  const home = genTempDir({ slug: `${input.slug}-home` });
  const repoRoot = genTempDir({ slug: `${input.slug}-repo` });
  fs.mkdirSync(path.join(repoRoot, '.meter'), { recursive: true });
  fs.writeFileSync(
    path.join(repoRoot, '.meter', 'instinct.of.json'),
    JSON.stringify({
      skeptic: { 'claims-unread': 'enabled', 'facts-relayed': 'enabled' },
      learner: { 'terms-unkept': 'enabled' },
    }),
  );
  const transcriptPath = path.join(repoRoot, 'seat.jsonl');
  fs.writeFileSync(transcriptPath, 'x'.repeat(1000));
  const session: InstinctDaemonSession = {
    schema: 1,
    sessionKey: 'seat-a',
    transcriptPath,
    repoRoot,
    roles: ['skeptic'],
    brainEnv: null,
    cloneAddr: null,
    version: '0.45.0',
    generation: 1,
  };
  const paths = asInstinctDaemonPaths({ home });
  input.offsets.forEach((offset, index) => {
    const file = paths.cursorOf({
      sessionKey: 'seat-a',
      role: 'skeptic',
      slug: `instinct-${index}`,
    });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ schema: 1, offset, turnFrom: 0 }));
  });
  return { home, session };
};

describe('getOneInstinctDaemonSessionShown', () => {
  given('[case1] two cursors, one behind the transcript end', () => {
    when('[t0] the session is read for get', () => {
      const shown = useBeforeAll(async () => {
        const scene = genScene({ slug: 'shown-case1', offsets: [1000, 400] });
        return getOneInstinctDaemonSessionShown(scene);
      });

      then(
        'the cursor reads the earliest offset against the transcript',
        () => {
          expect(shown.cursor).toEqual('byte 400 (behind by 600 bytes)');
        },
      );

      then('only the enabled instincts of its own roles are counted', () => {
        expect(shown.instinctsEnabled).toEqual(2);
      });

      then('an empty outbox reads zero', () => {
        expect(shown.outbox).toEqual(0);
      });
    });
  });

  given('[case2] every cursor at the transcript end', () => {
    when('[t0] the session is read for get', () => {
      const shown = useBeforeAll(async () => {
        const scene = genScene({ slug: 'shown-case2', offsets: [1000, 1000] });
        return getOneInstinctDaemonSessionShown(scene);
      });

      then('the cursor reads caught up', () => {
        expect(shown.cursor).toEqual('byte 1,000 (caught up)');
      });
    });
  });

  given('[case3] no instinct has judged yet', () => {
    when('[t0] the session is read for get', () => {
      const shown = useBeforeAll(async () => {
        const scene = genScene({ slug: 'shown-case3', offsets: [] });
        return getOneInstinctDaemonSessionShown(scene);
      });

      then('the cursor reads none yet, never a fault', () => {
        expect(shown.cursor).toEqual('none yet');
      });
    });
  });
});
