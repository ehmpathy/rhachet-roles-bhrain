import { relative } from 'path';

import {
  asRefusalFact,
  asRefusalTree,
} from '@src/domain.operations/route/asRefusalTree';
import { asRoutePathAbs } from '@src/domain.operations/route/asRoutePathAbs';
import { asCascadeLaterRefusal } from '@src/domain.operations/route/cascades/asCascadeLaterRefusal';
import {
  asCascadePathOfText,
  CASCADE_KINDS,
} from '@src/domain.operations/route/cascades/asCascadePathOfText';
import { getOneCascadeNamed } from '@src/domain.operations/route/cascades/getOneCascadeNamed';
import { FULCRUM_PATH_OWED } from '@src/domain.operations/route/fulcrums/asFulcrumName';
import {
  asProofAnswer,
  PROOF_KEYS_OF_CONCERN,
} from '@src/domain.operations/route/proof/asProofAnswer';
import { asProofGapRefusal } from '@src/domain.operations/route/proof/asProofGapRefusal';
import { getOneFileTextOrNull } from '@src/utils/fs/getOneFileTextOrNull';

import { asRouteStoneStanceCommand } from '../asRouteStoneStanceCommand';
import { asConcernSection } from './asConcernSection';
import { asLineValue } from './asLineValue';

/**
 * .what = the refusal a concession earns from what its `.taken` says of the concern; null where
 *         it says the concern is reachable, rational, and relevant, and where a repair put off
 *         has its cascade
 * .why = to concede by reflex costs one flag, and each repair of what cannot occur grows the
 *        design. so the answer is read from the doc the driver writes to the reviewer anyway,
 *        and the gap is named before the concession is on record
 *
 * .note = it reads that an answer is there and fits, never that it is true: the next reviewer
 *         judges that (rule.require.grade-each-disposition)
 */
export const getOneConcessionRefusal = async (input: {
  stone: string;
  with: string;
  about: string;
  severity: 'better' | 'urgent' | undefined;
  repair: 'now' | 'later';
  pathTaken: string;
  route: string;
  repoRoot: string;
}): Promise<string | null> => {
  const { stone, about, route, repoRoot } = input;
  const takenAbs = asRoutePathAbs({ path: input.pathTaken, repoRoot });
  const docPath = relative(asRoutePathAbs({ path: route, repoRoot }), takenAbs);
  const from = `in: ${docPath}`;

  // no doc to read: the section to write is printed whole
  const text = await getOneFileTextOrNull({ path: takenAbs });
  if (text === null)
    return asRefusalTree({
      headline: `${about} has not been considered: no .taken is there to read`,
      leaves: [
        `looked at: ${docPath}`,
        {
          line: 'write it, with a section for this concern, then run this again',
          children: asConcernSectionOwed({ about, repair: input.repair }),
        },
      ],
    });

  // each of the three is answered, and says why
  const section = asConcernSection({ text, about }) ?? '';
  const answers = PROOF_KEYS_OF_CONCERN.map((key) =>
    asProofAnswer({ key, value: asLineValue({ text: section, key }) }),
  );
  const gap = asProofGapRefusal({
    subject: about,
    path: docPath,
    answers,
    where: `under \`## ${about}\``,
    form: 'body',
    also: null,
  });
  if (gap) return gap;

  // a concern that fails one of the three is a dispute, unless a dispute would be reckless
  const fails = answers.filter((one) => one.answer === 'no');
  const reckless = asProofAnswer({
    key: 'reckless',
    value: asLineValue({ text: section, key: 'reckless' }),
  });
  const isExcuseBegun = reckless.value !== null && reckless.answer !== 'no';
  if (fails.length > 0 && isExcuseBegun) {
    // begun, and not in full: its own gap is named, or the refusal below would ask for the very
    // line the driver has just written
    const gapOfExcuse = asProofGapRefusal({
      subject: about,
      path: docPath,
      answers: [reckless],
      where: `under \`## ${about}\``,
      form: 'body',
      also: null,
    });
    if (gapOfExcuse) return gapOfExcuse;
  }
  if (fails.length > 0 && !isExcuseBegun)
    return asRefusalTree({
      headline: `${about} cannot be conceded: it is not ${fails.map((one) => one.key).join(', nor ')}`,
      leaves: [
        from,
        ...fails.map((one) =>
          asRefusalFact({ key: one.key, value: 'no', why: one.why }),
        ),
        {
          line: 'dispute it',
          children: [
            asRouteStoneStanceCommand({
              stone,
              as: 'disputed',
              with: input.with,
              about,
              why: FULCRUM_PATH_OWED,
            }).command,
          ],
        },
        {
          line: `or, if a dispute would be reckless, add under \`## ${about}\`, then run this again`,
          children: ['- reckless: yes. <why a dispute would harm>'],
        },
      ],
    });

  // the repair and the cascade say the same: now names none, later names one
  const later = asLineValue({ text: section, key: 'later' });
  const asConcede = (repair: 'now' | 'later'): string =>
    asRouteStoneStanceCommand({
      stone,
      as: 'conceded',
      with: input.with,
      about,
      severity: input.severity,
      repair,
    }).command;
  if (input.repair === 'now') {
    const named = asCascadePathOfText({ text: later });
    if (!named) return null;
    return asRefusalTree({
      headline: `${about} names a cascade later, so it is not a repair now`,
      leaves: [
        from,
        asRefusalFact({ key: 'later', value: named.path }),
        { line: 'put it off', children: [asConcede('later')] },
        `or, if you repaired it, cut the \`- later:\` line, and mark the cascade \`task: dropped. repaired in <where>\``,
      ],
    });
  }

  // a repair put off has its cascade, and the cascade says it can wait
  const named = await getOneCascadeNamed({
    about,
    value: later,
    kind: 'later',
    docPath,
    wayToName: {
      line: `then name it under \`## ${about}\`, and run this again`,
      children: [`- later: ${CASCADE_KINDS.later.pathOwed}`],
    },
    route,
    repoRoot,
  });
  if (!named.cascade) return named.refusal;
  return asCascadeLaterRefusal({
    text: named.cascade.text,
    path: named.cascade.path,
    // each step is said: with the `- later:` line still there, the command alone is refused, and
    // that refusal would send the driver back to this one
    wayOut: {
      line: 'repair it now, then',
      children: [
        `cut the \`- later:\` line under \`## ${about}\``,
        'mark the cascade, at its head: `task: dropped. repaired in <where>`',
        asConcede('now'),
      ],
    },
  });
};

/**
 * .what = the section of a `.taken` a concession owes, line by line, for a driver to fill in
 * .why = a driver with no `.taken` yet has no example at hand, so the refusal is the example
 */
const asConcernSectionOwed = (input: {
  about: string;
  repair: 'now' | 'later';
}): string[] => {
  const proofs = [
    `- reachable: yes. <the steps from a real start, each with a cite>`,
    `- rational: yes. <a count, a rate, or a past case>`,
    `- relevant: yes. <the line of the promise it breaks, quoted>`,
  ];
  if (input.repair === 'later')
    return [
      `## ${input.about}`,
      `[REPAIR] <what is owed, and why it can wait>`,
      ...proofs,
      `- later: ${CASCADE_KINDS.later.pathOwed}`,
    ];
  return [
    `## ${input.about}`,
    `[REPAIR] <what you changed, quoted from the file as it is now>`,
    ...proofs,
  ];
};
