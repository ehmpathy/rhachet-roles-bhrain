/**
 * .what = a file-safe session key: the hook's session id, or the transcript's base name
 * .why = a key is a file name under the state dir, so it may hold no path separator
 */
export const asInstinctDaemonSessionKey = (input: {
  sessionId: string | null;
  transcriptPath: string;
}): string =>
  (
    input.sessionId ??
    input.transcriptPath
      .split('/')
      .pop()
      ?.replace(/\.jsonl$/, '') ??
    'session'
  ).replace(/[^\w.-]/g, '-');
