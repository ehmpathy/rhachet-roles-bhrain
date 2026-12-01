/**
 * .what = the schema every daemon record carries
 * .why = machine state is read by two versions at a handoff, so its shape is a one-way contract:
 *        a newer daemon reads every older schema it shipped with (fulcrum F001)
 */
export const INSTINCT_DAEMON_SCHEMA = 1;

/**
 * .what = one watched session: what the doorbell wrote at its last press
 * .why = the daemon of `version` serves it; a version up bumps `generation`, so an ask in flight
 *        on a daemon that lost the session writes naught when it returns
 */
export interface InstinctDaemonSession {
  schema: number;
  sessionKey: string;
  transcriptPath: string;
  repoRoot: string;

  /**
   * .what = the roles whose instincts this session runs (each declared its own hook)
   */
  roles: string[];

  /**
   * .what = the brain config dir the seat runs under, or null where the seat set none
   * .why = it keys the seat's breaker, so a dead login darkens only the seats that share it
   * .note = the ask itself runs under the daemon's own env; it does not read this field (F008)
   */
  brainEnv: string | null;

  /**
   * .what = the seat's clone address, or null for a seat the enroller never spawned
   */
  cloneAddr: string | null;

  /**
   * .what = the route the seat's tree was bound to at the press, repo-relative, or null where none
   * .why = the record check reads `$route/.skepticism/`, the dir the seat writes its records to;
   *        the daemon runs from no seat's cwd, so it cannot read the bind itself
   * .note = absent on a record an older press wrote; `asInstinctDaemonSessionRoute` reads it as null
   */
  route?: string | null;
  version: string;
  generation: number;
}

/**
 * .what = how far one instinct has judged one session's transcript
 */
export interface InstinctDaemonCursor {
  schema: number;

  /**
   * .what = the byte the instinct has judged through
   */
  offset: number;

  /**
   * .what = the byte where the human prompt of the turn at `offset` begins
   * .why = an `exchange` instinct judges an answer beside its question, so a read starts at the
   *        prompt, never at the cursor; the prompt rides as context only (vision q7)
   */
  turnFrom: number;
}

/**
 * .what = one verdict not yet heard by the seat
 * .why = it is written before its cursor moves, and keyed by its byte range, so a re-judged range
 *        upserts the same entry rather than a second nudge
 */
export interface InstinctDaemonOutboxEntry {
  schema: number;
  role: string;
  slug: string;
  range: { from: number; to: number };
  text: string;
  nudge: 'soft' | 'hard';
  tries: number;
  reason: string | null;

  /**
   * .what = whether a say landed; a hard entry stays for the held stop even once said
   */
  said: boolean;
}

/**
 * .what = the one daemon that serves a version
 */
export interface InstinctDaemonOwner {
  schema: number;
  version: string;
  pid: number;
  heartbeatAt: string;
  generation: number;
}

/**
 * .what = the fault count of one brain env, and whether its breaker is open
 */
export interface InstinctDaemonBreaker {
  schema: number;
  faults: number;
  open: boolean;

  /**
   * .what = the tick stamp of the last fault counted, or null where none stands
   * .why = the instincts of a tick pour at once, so one outage lands several faults in one tick;
   *        they count as one observation, and only faults across K ticks open the breaker
   */
  faultedAt: string | null;

  /**
   * .what = the session keys already told this breaker is open, once each
   * .why = an open breaker skips every ask, so without a notice its seats would hear naught; the
   *        list makes the notice one per seat per open, and a close clears it
   * .note = a record written before this field reads as an empty list
   */
  noticed: string[];
}

/**
 * .what = when each recent spawn happened, for the respawn budget
 */
export interface InstinctDaemonSpawnLedger {
  schema: number;
  spawnedAt: string[];
}

/**
 * .what = the last launch of one version's daemon, before that daemon claims its owner record
 * .why = a launched child takes a moment to claim; without this watermark a seat that presses in
 *        that moment reads no owner and launches a second, which spends a budget slot and exits
 *        `owner-lost` at once
 */
export interface InstinctDaemonLaunch {
  schema: number;
  version: string;
  launchedAt: string;
}
