import { asInstinctDaemonOwnerClaimed } from './asInstinctDaemonOwnerClaimed';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonOwner } from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = claim or beat the owner record of one version, under a short hold
 * .why = the daemon calls it at boot (a claim) and at each tick (a beat); a refused beat means
 *        another daemon took the version, and this one must exit
 *
 * .note = the hold spans one read and one write, never the daemon's life
 *         (rule.require.locks-via-with-simple-mutex)
 */
export const setInstinctDaemonOwnerClaimed = async (input: {
  home: string | null;
  version: string;
  pid: number;
  now: string;
  staleMs: number;
}): Promise<
  | { claimed: true; owner: InstinctDaemonOwner }
  | { claimed: false; owner: InstinctDaemonOwner }
> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const file = paths.ownerOf({ version: input.version });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `owner.v${input.version}` },
    async () => {
      const { record } = await getOneInstinctDaemonRecord<InstinctDaemonOwner>({
        path: file,
      });
      const claim = asInstinctDaemonOwnerClaimed({
        owner: record,
        version: input.version,
        pid: input.pid,
        now: input.now,
        staleMs: input.staleMs,
      });
      if (!claim.claimed)
        return { claimed: false as const, owner: claim.ownerHeld };
      await setInstinctDaemonRecord({ path: file, record: claim.ownerNext });
      return { claimed: true as const, owner: claim.ownerNext };
    },
  );
};
