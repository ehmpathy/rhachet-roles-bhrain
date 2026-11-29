import type { InstinctDaemonSession } from './InstinctDaemonRecord';

/**
 * .what = the route a session's record check reads its `.skepticism/` from
 * .why = the seat writes its records under its bound route; the daemon runs from no seat's cwd,
 *        so it reads the route the press recorded
 *
 * .note = a record an older press wrote holds no route; it reads as null, the repo root's dir,
 *         until the seat's next stop presses again and records it
 */
export const asInstinctDaemonSessionRoute = (input: {
  session: Pick<InstinctDaemonSession, 'route'>;
}): string | null => input.session.route ?? null;
