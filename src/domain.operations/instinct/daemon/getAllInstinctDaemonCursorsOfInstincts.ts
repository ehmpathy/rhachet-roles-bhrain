import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonCursor } from './InstinctDaemonRecord';

/**
 * .what = each instinct's cursor on one session, in the order the instincts were given; null where
 *         an instinct has not judged yet
 * .why = the tick reads from the earliest of these; an absent cursor starts fresh at the last prompt
 */
export const getAllInstinctDaemonCursorsOfInstincts = async (input: {
  home: string | null;
  sessionKey: string;
  instincts: Array<{ role: string; instinct: { slug: string } }>;
}): Promise<Array<InstinctDaemonCursor | null>> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const reads = await Promise.all(
    input.instincts.map((each) =>
      getOneInstinctDaemonRecord<InstinctDaemonCursor>({
        path: paths.cursorOf({
          sessionKey: input.sessionKey,
          role: each.role,
          slug: each.instinct.slug,
        }),
      }),
    ),
  );
  return reads.map((read) => read.record);
};
