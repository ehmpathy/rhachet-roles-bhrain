import { readFile } from 'fs/promises';

import { compareStrings } from '@src/utils/compareStrings';
import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';

import { asDocWithHead } from '../asDocWithHead';
import { getAllPassageReportsRaw } from '../passage/getAllPassageReportsRaw';
import { asFulcrumConfidence, CONFIDENCE_OF_SURE } from './asFulcrumConfidence';
import { asFulcrumName } from './asFulcrumName';

/**
 * .what = each dispute of a route that is under 90% sure and has no verdict yet
 * .why = a driver decides a dispute alone, so the ones it doubts are the ones a human checks
 *        first, and a list spares them the walk through every fulcrum
 *
 * .note = a confidence that cannot be read lists as `?`: unknown is not sure
 * .note = a fulcrum is a dispute once the ledger says one was let through on it. one whose dispute
 *         was refused, and whose concern was then conceded, asks no human to rule
 */
export const getAllDisputesUnsure = async (input: {
  route: string;
}): Promise<{ name: string; confidence: string; disputes: string }[]> => {
  const paths = await enumFilesFromGlob({
    glob: '.fulcrums/*.md',
    cwd: input.route,
    dot: true,
  });
  const cited = await getAllFulcrumNamesDisputed({ route: input.route });

  const unsure: { name: string; confidence: string; disputes: string }[] = [];
  for (const path of [...paths].sort((a, b) => compareStrings(a, b))) {
    const name = asFulcrumName({ path });
    if (!cited.has(name)) continue;
    const { head } = asDocWithHead({ text: await readFile(path, 'utf-8') });
    if (!head.disputes || head.verdict) continue;

    const percent = asFulcrumConfidence({ raw: head.confidence });
    if (percent !== null && percent >= CONFIDENCE_OF_SURE) continue;
    unsure.push({
      name,
      confidence: percent === null ? '?' : `${percent}%`,
      disputes: head.disputes,
    });
  }
  return unsure;
};

/**
 * .what = the name of every fulcrum a dispute on record was let through on
 * .note = told by name, since a driver may write its path from the route or from the repo
 */
const getAllFulcrumNamesDisputed = async (input: {
  route: string;
}): Promise<Set<string>> => {
  const reports = await getAllPassageReportsRaw({ route: input.route });
  return new Set(
    reports.flatMap((report) =>
      report.status === 'disputed' && report.fulcrum
        ? [asFulcrumName({ path: report.fulcrum })]
        : [],
    ),
  );
};
