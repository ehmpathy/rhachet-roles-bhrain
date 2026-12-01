import { asSkepticismCitationsOfText } from '@src/domain.operations/skepticism/asSkepticismCitationsOfText';
import { asTextOffCodeSpans } from '@src/domain.operations/skepticism/asTextOffCodeSpans';

/**
 * .what = the marks that state a claim's basis on its own line, beside a record cite
 * .why = the persona's full set: a read, a derivation, the rivals weighed, an open question, a
 *        guess. a line that names any of them is backed; a regex judges that with no brain
 */
const BASIS_MARKS = [
  /\bread:\s/,
  /\bfollows:\s/,
  /\brivals:\s/,
  /\bopen:\s/,
  /\bguess:\s/,
];

/**
 * .what = whether one line states its own basis
 * .why = one test for the two acts that read the marks: the prefilter that decides whether to ask,
 *        and the drop of any concern a brain raised on a marked line, so the two cannot drift
 *
 * .note = a mark inside code is a mention of the form, never a use, so only prose counts
 * .note = a `(record: …)` mark counts only where the record check would read it as a cite
 *         (`asSkepticismCitationsOfText`): the prefilter trusts that mark solely because the check
 *         verifies it, so a cite the check skips (`(Record: x)`, `(record: a, b)`) is no mark
 */
export const isInstinctLineMarked = (input: { line: string }): boolean => {
  const prose = asTextOffCodeSpans({ text: input.line })
    .map((part) => part.prose)
    .join(' ');
  if (BASIS_MARKS.some((mark) => mark.test(prose))) return true;
  return asSkepticismCitationsOfText({ text: input.line }).length > 0;
};
