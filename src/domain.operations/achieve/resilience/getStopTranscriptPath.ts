import { MalfunctionError } from 'helpful-errors';

/**
 * .what = the transcript path the Stop payload names
 * .why = the stop check grades the turn the clone ends, so it must find that turn's file
 *
 * .note = a payload it cannot read halts, never reads as clean: a gate that passes on its own
 *         bad input is no gate (rule.forbid.failhide)
 */
export const getStopTranscriptPath = async (): Promise<string> => {
  // the wrapper captures harness stdin into RHACHET_STDIN, as the other hooks read it
  const raw = await (async (): Promise<string | null> => {
    const envStdin = process.env.RHACHET_STDIN;
    if (envStdin !== undefined) return envStdin;
    if (process.stdin.isTTY) return null;
    // .note = deliberate mutation: accumulate stdin chunks as they stream in
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    return Buffer.concat(chunks).toString('utf-8');
  })();
  if (raw === null || raw.trim() === '')
    throw new MalfunctionError('the Stop payload is absent', {
      hint: 'run this as a Stop hook, or pass --transcript <path>',
    });

  const payload = ((): { transcript_path?: unknown } => {
    try {
      return JSON.parse(raw);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      throw new MalfunctionError('the Stop payload is not json', {
        reason: error.message,
        hint: 'run this as a Stop hook, or pass --transcript <path> to grade a file',
      });
    }
  })();
  if (typeof payload.transcript_path !== 'string')
    throw new MalfunctionError('the Stop payload names no transcript_path', {
      keys: Object.keys(payload),
      hint: 'run this as a Stop hook, or pass --transcript <path> to grade a file',
    });
  return payload.transcript_path;
};
