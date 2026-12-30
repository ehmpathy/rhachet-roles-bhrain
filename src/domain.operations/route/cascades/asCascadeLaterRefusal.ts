import { asDocWithHead } from '@src/domain.operations/route/asDocWithHead';
import {
  asProofAnswer,
  PROOF_KEYS_OF_DEFERRAL,
} from '@src/domain.operations/route/guard/review/peer/proof/asProofAnswer';
import { asProofGapRefusal } from '@src/domain.operations/route/guard/review/peer/proof/asProofGapRefusal';

import {
  asRefusalFact,
  asRefusalTree,
  type RefusalLeaf,
} from '../asRefusalTree';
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
  wayOut: RefusalLeaf;
}): string | null => {
  const { head } = asDocWithHead({ text: input.text });
  const answers = PROOF_KEYS_OF_DEFERRAL.flatMap((key) =>
    asProofAnswer({ key, value: head[key] }),
  );
  const name = asCascadeName({ path: input.path });

  const gap = asProofGapRefusal({
    subject: name,
    path: input.path,
    answers,
    where: 'at its head',
    form: 'head',
  });
  if (gap) return gap;

  const said = answers.filter((one) => one.answer === 'yes');
  if (said.length === 0) return null;
  return asRefusalTree({
    headline: `${name} cannot wait: it says ${said.flatMap((one) => `${one.key}: yes`).join(', ')}`,
    leaves: [
      { text: `in: ${input.path}` },
      ...said.flatMap((one) =>
        asRefusalFact({ key: one.key, value: 'yes', why: one.why }),
      ),
      input.wayOut,
    ],
  });
};
