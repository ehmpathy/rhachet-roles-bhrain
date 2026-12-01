import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';

/**
 * .what = the outbox file of one verdict, keyed by its byte range
 * .why = a re-judged range upserts the same file, so a crash between ask and cursor costs one
 *        re-ask, never a second nudge
 */
export const asInstinctDaemonOutboxPath = (input: {
  home: string | null;
  sessionKey: string;
  role: string;
  slug: string;
  range: { from: number; to: number };
}): string =>
  path.join(
    asInstinctDaemonPaths({ home: input.home }).outboxDirOf({
      sessionKey: input.sessionKey,
    }),
    `${input.role}.${input.slug}.${input.range.from}-${input.range.to}.json`,
  );
