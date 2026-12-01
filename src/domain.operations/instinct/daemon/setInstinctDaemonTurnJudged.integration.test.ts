import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type {
  InstinctDaemonCursor,
  InstinctDaemonOutboxEntry,
  InstinctDaemonOwner,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { setInstinctDaemonTurnJudged } from './setInstinctDaemonTurnJudged';

/**
 * .what = the session an ask began under, at a generation
 */
const genSession = (generation: number): InstinctDaemonSession => ({
  schema: 1,
  sessionKey: 'sess-judged',
  transcriptPath: '/tmp/none.jsonl',
  repoRoot: '/tmp/none',
  roles: ['skeptic'],
  brainEnv: null,
  cloneAddr: null,
  version: '0.0.1-test',
  generation,
});

const OWNER: InstinctDaemonOwner = {
  schema: 1,
  version: '0.0.1-test',
  pid: 4242,
  heartbeatAt: '2026-11-29T00:00:00.000Z',
  generation: 1,
};

const RANGE = { from: 0, to: 120 };

/**
 * .what = a temp home whose session record and owner record stand as given
 */
const genScene = async (input: {
  sessionOnDisk: InstinctDaemonSession;
}): Promise<{ home: string }> => {
  const home = genTempDir({ slug: 'instinct-daemon-turn-judged' });
  const paths = asInstinctDaemonPaths({ home });
  await setInstinctDaemonRecord({
    path: paths.sessionOf({ sessionKey: input.sessionOnDisk.sessionKey }),
    record: input.sessionOnDisk,
  });
  await setInstinctDaemonRecord({
    path: paths.ownerOf({ version: OWNER.version }),
    record: OWNER,
  });
  return { home };
};

/**
 * .what = land one judged turn, then read what it wrote
 */
const landAndRead = async (input: {
  home: string;
  session: InstinctDaemonSession;
}) => {
  const outcome = await setInstinctDaemonTurnJudged({
    home: input.home,
    session: input.session,
    owner: OWNER,
    role: 'skeptic',
    slug: 'one',
    range: RANGE,
    verdict: { text: '🫧 doubt it', nudge: 'soft' },
    cursorNext: { schema: 1, offset: RANGE.to, turnFrom: 0 },
  });
  const paths = asInstinctDaemonPaths({ home: input.home });
  const { record: entry } =
    await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
      path: asInstinctDaemonOutboxPath({
        home: input.home,
        sessionKey: input.session.sessionKey,
        role: 'skeptic',
        slug: 'one',
        range: RANGE,
      }),
    });
  const { record: cursor } =
    await getOneInstinctDaemonRecord<InstinctDaemonCursor>({
      path: paths.cursorOf({
        sessionKey: input.session.sessionKey,
        role: 'skeptic',
        slug: 'one',
      }),
    });
  return { outcome, entry, cursor };
};

describe('setInstinctDaemonTurnJudged', () => {
  given('[case1] a session still at the generation the ask began under', () => {
    when('[t0] the turn lands', () => {
      const run = useBeforeAll(async () => {
        const scene = await genScene({ sessionOnDisk: genSession(1) });
        return landAndRead({ home: scene.home, session: genSession(1) });
      });

      then('it reports landed', () => {
        expect(run.outcome).toEqual({ landed: true, reason: 'landed' });
      });

      then('the verdict is in the outbox', () => {
        expect(run.entry?.text).toEqual('🫧 doubt it');
      });

      then('the cursor moved past the turn', () => {
        expect(run.cursor?.offset).toEqual(RANGE.to);
      });
    });
  });

  given('[case2] a session handed up to the next generation mid-ask', () => {
    when('[t0] the old ask returns and tries to land', () => {
      const run = useBeforeAll(async () => {
        const scene = await genScene({ sessionOnDisk: genSession(2) });
        return landAndRead({ home: scene.home, session: genSession(1) });
      });

      then('it reports session-moved, never landed', () => {
        expect(run.outcome).toEqual({
          landed: false,
          reason: 'session-moved',
        });
      });

      then('no verdict is written to the outbox', () => {
        expect(run.entry).toBeNull();
      });

      then('no cursor is written', () => {
        expect(run.cursor).toBeNull();
      });
    });
  });
});
