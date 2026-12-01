import { isErrnoOfCode } from './isErrnoOfCode';

/**
 * .what = whether an error is the os refusal to read a file: absent, denied, or a dir
 * .why = a reader that walks many files keeps such a file on its row with the fault; any other
 *        error is a defect and is thrown, so the set is named once
 */
export const isFileUnreadableFault = (input: { error: unknown }): boolean =>
  ['ENOENT', 'EACCES', 'EISDIR'].some((code) =>
    isErrnoOfCode({ error: input.error, code }),
  );
