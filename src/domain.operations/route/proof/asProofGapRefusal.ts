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
  /** another place that answers an open question, said ahead of the way out; null where none is */
  also: string | null;
}): string | null => {
  const from = `in: ${input.path}`;
  // the line to write, drawn with no answer in it: one that said `no` would answer for the driver
  const asLineOwed = (owed: { key: string }): string =>
    input.form === 'head'
      ? `${owed.key}: <yes or no>`
      : `- ${owed.key}: <yes or no, and why>`;

  // a word that is neither a yes nor a no
  const unclear = input.answers.find((one) => one.answer === 'unclear');
  if (unclear)
    return asRefusalTree({
      headline: `${input.subject} says ${unclear.word}, which reads both ways`,
      leaves: [
        from,
        asRefusalFact({ key: unclear.key, value: unclear.word ?? '?' }),
        {
          line: `write yes or no${input.form === 'body' ? ', and why' : ''}, then run this again`,
          children: [asLineOwed({ key: unclear.key })],
        },
      ],
    });

  // a question with no answer: each is listed, and each line to write is drawn, so one pass answers
  // them all: `reachable yes` and `rational - yes` are answers a driver wrote and no key finds
  const open = input.answers.filter((one) => one.answer === 'open');
  if (open.length > 0)
    return asRefusalTree({
      headline: `${input.subject} has not been considered in full`,
      leaves: [
        from,
        ...input.answers.map((one) =>
          asRefusalFact(
            one.answer === 'open'
              ? { key: one.key, value: '?', why: PROOF_QUESTIONS[one.key] }
              : { key: one.key, value: one.answer },
          ),
        ),
        ...(input.also ? [input.also] : []),
        {
          line: `answer each ${input.where}, with a yes or a no${input.form === 'body' ? ' and why' : ''}, then run this again`,
          children: open.map(asLineOwed),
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
        `say why, on the same line: \`- ${bare.key}: ${bare.answer}. <why>\``,
      ],
    });

  return null;
};
