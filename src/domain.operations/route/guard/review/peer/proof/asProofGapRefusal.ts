import {
  asRefusalFact,
  asRefusalTree,
} from '@src/domain.operations/route/asRefusalTree';

import { PROOF_QUESTIONS, type ProofAnswer } from './asProofAnswer';

/**
 * .what = the refusal a set of written answers earns where one is not given in full: a word that
 *         reads both ways, a question left open, or an answer with no why; null where none is
 * .why = a concession, a deferral, and a dispute each owe their own questions, and each gap reads
 *        the same whichever asked it
 *
 * .note = the word that reads both ways comes first: it was written, so its line is named before
 *         the lines never written
 */
export const asProofGapRefusal = (input: {
  /** what the headline names: `blocker.1`, or a cascade's own path */
  subject: string;
  /** the doc the answers were read from, as a driver would type it */
  path: string;
  answers: ProofAnswer[];
  /** where an open answer is to be written: `under \`## blocker.1\`` */
  where: string;
  /** a line at a doc's head owes its yes or no alone; a line in its body owes a why too */
  form: 'head' | 'body';
}): string | null => {
  const from = { text: `in: ${input.path}` };
  const asExample = (example: { key: string; answer: string }): string =>
    input.form === 'head'
      ? `\`${example.key}: ${example.answer}\``
      : `\`- ${example.key}: ${example.answer}. <why>\``;

  // a word that is neither a yes nor a no
  const unclear = input.answers.find((one) => one.answer === 'unclear');
  if (unclear)
    return asRefusalTree({
      headline: `${input.subject} says ${unclear.word}, which reads both ways`,
      leaves: [
        from,
        asRefusalFact({ key: unclear.key, value: unclear.word ?? '?' }),
        {
          text: `write yes or no${input.form === 'body' ? ', then why' : ''}: ${asExample({ key: unclear.key, answer: 'no' })}`,
        },
      ],
    });

  // a question with no answer: each is listed, so one pass answers them all
  if (input.answers.some((one) => one.answer === 'open'))
    return asRefusalTree({
      headline: `${input.subject} has not been considered in full`,
      leaves: [
        from,
        ...input.answers.flatMap((one) =>
          asRefusalFact(
            one.answer === 'open'
              ? { key: one.key, value: '?', why: PROOF_QUESTIONS[one.key] }
              : { key: one.key, value: one.answer },
          ),
        ),
        {
          text: `answer each ${input.where}, with a yes or a no${input.form === 'body' ? ' and why' : ''}, then run this again`,
        },
      ],
    });

  // an answer with no why is a box ticked: the next reviewer has naught to check
  const bare = input.answers.find((one) => !one.why);
  if (bare && input.form === 'body')
    return asRefusalTree({
      headline: `${input.subject} says ${bare.key}: ${bare.answer}, with no why`,
      leaves: [
        from,
        asRefusalFact({ key: bare.key, value: bare.answer, why: '?' }),
        {
          text: `say why, on the same line: ${asExample({ key: bare.key, answer: bare.answer })}`,
        },
      ],
    });

  return null;
};
