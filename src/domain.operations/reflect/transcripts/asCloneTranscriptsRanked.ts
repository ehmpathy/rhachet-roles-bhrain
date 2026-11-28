import { compareStrings } from '@src/utils/compareStrings';

import type { CloneTranscript } from './getAllCloneTranscripts';

/**
 * .what = the rank order of two transcripts: newest human prompt first, then newest activity,
 *         then session id, then actor
 * .why = the last two keys break every tie, so one input ranks one way; the order is code-unit,
 *        so it ranks one way on every machine
 */
const asCloneTranscriptsOrder = (
  a: CloneTranscript,
  b: CloneTranscript,
): number =>
  compareStrings(
    b.stats?.promptLast?.at ?? '',
    a.stats?.promptLast?.at ?? '',
  ) ||
  compareStrings(b.stats?.until ?? '', a.stats?.until ?? '') ||
  compareStrings(a.session, b.session) ||
  compareStrings(a.actor, b.actor);

/**
 * .what = the transcripts a human asked to see, newest human prompt first, and the count
 *         each filter hid
 * .why = a repo holds hundreds of sessions, most of them one-prompt brain calls (a judge, a
 *        poke); the session a human spoke to is the one with the newest human prompt
 * .note = a transcript with a fault always shows: a read that failed is never hidden
 * .note = ties fall to the last activity, then the session id, so one input ranks one way
 */
export const asCloneTranscriptsRanked = (input: {
  transcripts: CloneTranscript[];
  minPrompts: number;
  limit: number;
}): {
  shown: CloneTranscript[];
  hiddenBelowMinPrompts: number;
  hiddenPastLimit: number;
} => {
  const kept = input.transcripts.filter(
    (transcript) =>
      transcript.fault !== null ||
      (transcript.stats?.prompts ?? 0) >= input.minPrompts,
  );
  const ranked = [...kept].sort(asCloneTranscriptsOrder);
  return {
    shown: ranked.slice(0, input.limit),
    hiddenBelowMinPrompts: input.transcripts.length - kept.length,
    hiddenPastLimit: Math.max(0, ranked.length - input.limit),
  };
};
