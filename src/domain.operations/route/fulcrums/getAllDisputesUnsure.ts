import { readFile } from 'fs/promises';

import { compareStrings } from '@src/utils/compareStrings';
import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';

import { asDocWithHead } from '../asDocWithHead';
import { asFulcrumConfidence, CONFIDENCE_OF_SURE } from './asFulcrumConfidence';
import { asFulcrumName } from './asFulcrumName';

/**
 * .what = each dispute of a route that is under 90% sure and has no verdict yet
 * .why = a driver decides a dispute alone, so the ones it doubts are the ones a human checks
 *        first, and a list spares them the walk through every fulcrum
 *
 * .note = a confidence that cannot be read lists as `?`: unknown is not sure
 */
export const getAllDisputesUnsure = async (input: {
  route: string;
}): Promise<{ name: string; confidence: string; disputes: string }[]> => {
  const paths = await enumFilesFromGlob({
    glob: '.fulcrums/*.md',
    cwd: input.route,
    dot: true,
  });

  const unsure: { name: string; confidence: string; disputes: string }[] = [];
  for (const path of [...paths].sort((a, b) => compareStrings(a, b))) {
    const { head } = asDocWithHead({ text: await readFile(path, 'utf-8') });
    if (!head.disputes || head.verdict) continue;

    const percent = asFulcrumConfidence({ raw: head.confidence });
    if (percent !== null && percent >= CONFIDENCE_OF_SURE) continue;
    unsure.push({
      name: asFulcrumName({ path }),
      confidence: percent === null ? '?' : `${percent}%`,
      disputes: head.disputes,
    });
  }
  return unsure;
};
