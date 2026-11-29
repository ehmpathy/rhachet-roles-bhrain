import { setOneFileAtomic } from '@src/infra/fs/setOneFileAtomic';

/**
 * .what = upsert one daemon record, whole, in one rename
 * .why = a reader never sees half a record: `setOneFileAtomic` writes a draft beside it, then one
 *        rename swaps it in. a crash before the rename leaves the old record, never a torn one
 */
export const setInstinctDaemonRecord = async (input: {
  path: string;
  record: unknown;
}): Promise<void> => {
  await setOneFileAtomic({
    path: input.path,
    content: `${JSON.stringify(input.record, null, 2)}\n`,
    mtime: null,
  });
};
