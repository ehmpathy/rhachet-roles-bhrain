import {
  genTempDir,
  getError,
  given,
  then,
  useBeforeAll,
  when,
} from 'test-fns';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getAllInstinctDaemonSessionsOfTornToggles } from './getAllInstinctDaemonSessionsOfTornToggles';
import { getAllInstinctDaemonSessionsOwed } from './getAllInstinctDaemonSessionsOwed';
import { setInstinctDaemonSessionPressed } from './setInstinctDaemonSessionPressed';

const VERSION = '0.45.0';

/**
 * .what = a temp repo whose instinct toggle file holds the text given
 */
const genRepo = (input: { slug: string; stateText: string }): string => {
  const repoRoot = genTempDir({ slug: input.slug });
  fs.mkdirSync(path.join(repoRoot, '.meter'), { recursive: true });
  fs.writeFileSync(
    path.join(repoRoot, '.meter', 'instinct.of.json'),
    input.stateText,
  );
  return repoRoot;
};

const STATE_ENABLED = JSON.stringify({
  skeptic: { 'claims-unread': 'enabled' },
});

/**
 * .what = press one session of one repo into the home
 */
const setSessionPressed = async (input: {
  home: string;
  repoRoot: string;
  sessionKey: string;
}) =>
  setInstinctDaemonSessionPressed({
    home: input.home,
    press: {
      sessionKey: input.sessionKey,
      transcriptPath: path.join(input.repoRoot, `${input.sessionKey}.jsonl`),
      repoRoot: input.repoRoot,
      roles: ['skeptic'],
      brainEnv: null,
      cloneAddr: null,
      version: VERSION,
    },
  });

describe('getAllInstinctDaemonSessionsOwed', () => {
  given('[case1] a home with no sessions dir', () => {
    when('[t0] the owed sessions are read', () => {
      const read = useBeforeAll(async () => ({
        owed: await getAllInstinctDaemonSessionsOwed({
          home: genTempDir({ slug: 'owed-case1-home' }),
          version: VERSION,
        }),
      }));

      then('no session is owed: an absent dir is a first run', () => {
        expect(read.owed).toEqual([]);
      });
    });
  });

  given('[case2] two repos, one with a malformed toggle file', () => {
    when('[t0] the owed sessions are read', () => {
      const read = useBeforeAll(async () => {
        const home = genTempDir({ slug: 'owed-case2-home' });
        const healthy = genRepo({
          slug: 'owed-case2-healthy',
          stateText: STATE_ENABLED,
        });
        const malformed = genRepo({
          slug: 'owed-case2-malformed',
          stateText: '{ not json',
        });
        await setSessionPressed({
          home,
          repoRoot: healthy,
          sessionKey: 'sess-healthy',
        });
        await setSessionPressed({
          home,
          repoRoot: malformed,
          sessionKey: 'sess-malformed',
        });
        return {
          owed: await getAllInstinctDaemonSessionsOwed({
            home,
            version: VERSION,
          }),
          torn: await getAllInstinctDaemonSessionsOfTornToggles({
            home,
            version: VERSION,
          }),
          tornOfOtherVersion: await getAllInstinctDaemonSessionsOfTornToggles({
            home,
            version: '0.46.0',
          }),
        };
      });

      then('the healthy repo is still served', () => {
        expect(read.owed.map((session) => session.sessionKey)).toEqual([
          'sess-healthy',
        ]);
      });

      then(
        'the torn read names the idled seat and why, for the tick to log',
        () => {
          expect(read.torn.map((each) => each.session.sessionKey)).toEqual([
            'sess-malformed',
          ]);
          expect(read.torn[0]!.reason).toContain('.meter/instinct.of.json');
        },
      );

      then('a daemon of another version names no tear of this one', () => {
        expect(read.tornOfOtherVersion).toEqual([]);
      });
    });
  });

  given('[case3] a sessions dir the daemon cannot read', () => {
    when('[t0] the owed sessions are read', () => {
      const error = useBeforeAll(async () => {
        const home = genTempDir({ slug: 'owed-case3-home' });
        const repoRoot = genRepo({
          slug: 'owed-case3-repo',
          stateText: STATE_ENABLED,
        });
        await setSessionPressed({ home, repoRoot, sessionKey: 'sess-one' });
        const { sessionsDir } = asInstinctDaemonPaths({ home });
        fs.chmodSync(sessionsDir, 0o000);
        try {
          return await getError(
            getAllInstinctDaemonSessionsOwed({ home, version: VERSION }),
          );
        } finally {
          fs.chmodSync(sessionsDir, 0o700);
        }
      });

      then('the denial surfaces, never read as no session', () => {
        expect(error).toMatchObject({ code: 'EACCES' });
      });
    });
  });
});
