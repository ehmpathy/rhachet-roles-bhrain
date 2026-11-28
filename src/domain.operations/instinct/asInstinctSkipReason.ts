import { asTextOffCodeSpans } from '@src/domain.operations/skepticism/asTextOffCodeSpans';

/**
 * .what = what an entry asks the turn to hold before its brain is called
 * .why = a question instinct judges questions; a turn with no `?` holds none, so its ask is
 *        skipped at no cost
 */
export type InstinctRequires = 'question' | null;

/**
 * .what = why an ask is skipped before its brain, or null where it asks
 * .why = one decision, two reasons: no line left for a flag to land on, or no question for a
 *        question instinct to judge; either way the trail records it and no brain is billed
 *
 * .note = the question test reads `textQuestioned` (`asInstinctTextQuestioned`), never the
 *         prefiltered lines: a question beside a `read: … · open: …` line is still a question
 */
export const asInstinctSkipReason = (input: {
  textPrefiltered: string;
  textQuestioned: string;
  requires: InstinctRequires;
}): string | null => {
  if (!input.textPrefiltered)
    return 'no unbacked text left after the prefilter';
  if (
    input.requires === 'question' &&
    !isTextQuestioned({ text: input.textQuestioned })
  )
    return 'no question in the turn';
  return null;
};

/**
 * .what = whether a text asks a question in its prose
 * .why = a `?` in a code span or a url asks naught, so it must not bill an ask; a full-width
 *        `？` asks as plainly as `?`
 */
const isTextQuestioned = (input: { text: string }): boolean =>
  asTextOffCodeSpans({ text: input.text })
    .map((part) => part.prose.replace(/\bhttps?:\/\/\S+/g, ''))
    .some((prose) => /[?？]/.test(prose));
