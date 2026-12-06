import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import { asBrowserCdpPort } from './asBrowserCdpPort';
import { getAllProbeSessionNames } from './getAllProbeSessionNames';

/**
 * .what = proves the researcher's port formula equals the one bhrowser actually runs
 * .why = the session prefix is drawn so no two probes share a port; if bhrowser changed its
 *        formula, the draw would guard against the wrong collisions in silence
 */

const DIR_REPO = path.resolve(__dirname, '../../../..');
const LIB_BROWSER = path.join(
  DIR_REPO,
  'node_modules/rhachet-roles-bhrowser/dist/domain.roles/playwright/skills/browser.lib.sh',
);

// the tree bhrowser hashes: the physical path its skill runs from
const TREE = fs.realpathSync(DIR_REPO);

// the port the installed skill derives for each name, in one bash call, run from TREE
const getAllPortsFromInstalledSkill = (input: {
  sessions: string[];
}): number[] =>
  execFileSync(
    'bash',
    [
      '-c',
      `source "$0"; for s in "$@"; do browser_cdp_port "$s"; done`,
      LIB_BROWSER,
      ...input.sessions,
    ],
    { encoding: 'utf-8', cwd: DIR_REPO },
  )
    .trim()
    .split('\n')
    .map(Number);

describe('asBrowserCdpPort', () => {
  given('[case1] the names a research route opens', () => {
    const sessions = [
      ...getAllProbeSessionNames({ prefix: 'v2026_10_12.sqs-retry' }),
      'default',
      'sqs-retry-v1-q3',
    ];

    when('[t0] each port is derived both here and by bhrowser', () => {
      const portsInstalled = getAllPortsFromInstalledSkill({ sessions });

      then('the installed skill answered for each name', () => {
        expect(portsInstalled).toHaveLength(sessions.length);
      });

      then('each port matches bhrowser exactly', () => {
        expect(
          sessions.map((session) => asBrowserCdpPort({ session, tree: TREE })),
        ).toEqual(portsInstalled);
      });
    });
  });
});
