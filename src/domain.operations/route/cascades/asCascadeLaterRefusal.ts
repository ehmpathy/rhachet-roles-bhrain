import { asDocWithHead } from '@src/domain.operations/route/asDocWithHead';
import {
  asProofAnswer,
  PROOF_KEYS_OF_DEFERRAL,
  PROOF_QUESTIONS,
} from '@src/domain.operations/route/proof/asProofAnswer';
import { asProofGapRefusal } from '@src/domain.operations/route/proof/asProofGapRefusal';
import type { TreeLeaf } from '@src/infra/cli/asTreeLeaves';

import { asRefusalFact, asRefusalTree } from '../asRefusalTree';
import { asCascadeName } from './asCascadeName';

/**
 * .what = the refusal a cascade later earns where its head leaves one of its three open, or says
 *         `yes` to one; null where each says `no`
 * .why = work may wait only while it is not hazardous, not pointless, and not bothersome. both a
 *        concession put off and an arrival read that from the same file, so one operation asks it
 */
export const asCascadeLaterRefusal = (input: {
  text: string;
  /** the cascade's path, as a driver would type it */
  path: string;
  /** what to do where it says yes */
  wayOut: TreeLeaf;
}): string | null => {
  const { head } = asDocWithHead({ text: input.text });
  const answers = PROOF_KEYS_OF_DEFERRAL.map((key) =>
    asProofAnswer({ key, value: head[key] }),
  );
  const name = asCascadeName({ path: input.path });

  const gap = asProofGapRefusal({
    subject: name,
    path: input.path,
    answers,
    where: 'at its head',
    form: 'head',
    also: null,
  });
  if (gap) return gap;

  const said = answers.filter((one) => one.answer === 'yes');
  if (said.length === 0) return null;
  return asRefusalTree({
    headline: `${name} cannot wait: it says ${said.map((one) => `${one.key}: yes`).join(', ')}`,
    leaves: [
      `in: ${input.path}`,
      // a head owes no why, and `pointless` alone reads as "this work is pointless". so where no
      // why was written, the question it said yes to is printed
      ...said.map((one) =>
        asRefusalFact({
          key: one.key,
          value: 'yes',
          why: one.why ?? PROOF_QUESTIONS[one.key],
        }),
      ),
      input.wayOut,
    ],
  });
};
