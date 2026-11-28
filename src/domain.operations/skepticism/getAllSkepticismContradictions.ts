import { asSkepticismCitationsOfText } from './asSkepticismCitationsOfText';
import { getAllSkepticismRecords } from './getAllSkepticismRecords';
import { getOneSkepticismContradictionOfCitation } from './getOneSkepticismContradictionOfCitation';
import type { SkepticismConcern } from './SkepticismConcern';

/**
 * .what = each citation in a text that its record does not back: absent, unreadable, or stale
 * .why = a recorded contradiction is a file read and a hash compare, never a judgment, so it
 *        cannot cry wolf (rule.forbid.checks-that-cry-wolf); it leads the brain's concerns
 *
 * .note = a citation of a command record reads as backed, since a command is never re-run;
 *         the limit is the record's, stated in `getOneSkepticismRecordVerdict`
 */
export const getAllSkepticismContradictions = async (input: {
  dir: string;
  cwd: string;
  text: string;
}): Promise<SkepticismConcern[]> => {
  // no citation, no read of the dir
  const citations = asSkepticismCitationsOfText({ text: input.text });
  if (citations.length === 0) return [];
  const { records, faults } = await getAllSkepticismRecords({
    dir: input.dir,
  });

  // each citation against its record; a backed one raises none
  const concerns = await Promise.all(
    citations.map((citation) =>
      getOneSkepticismContradictionOfCitation({
        citation,
        records,
        faults,
        cwd: input.cwd,
      }),
    ),
  );
  return concerns.filter(
    (concern): concern is SkepticismConcern => concern !== null,
  );
};
