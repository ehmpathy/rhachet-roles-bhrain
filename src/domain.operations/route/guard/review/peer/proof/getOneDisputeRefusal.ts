import { MalfunctionError } from 'helpful-errors';
import { basename, join, relative } from 'path';

import { asDocWithHead } from '@src/domain.operations/route/asDocWithHead';
import {
  asRefusalFact,
  asRefusalTree,
} from '@src/domain.operations/route/asRefusalTree';
import { asRoutePathAbs } from '@src/domain.operations/route/asRoutePathAbs';
import { CASCADE_PATH_OWED } from '@src/domain.operations/route/cascades/asCascadePathOfText';
import { getOneCascadeNamed } from '@src/domain.operations/route/cascades/getOneCascadeNamed';
import { asFulcrumConfidence } from '@src/domain.operations/route/fulcrums/asFulcrumConfidence';
import { asFulcrumRevoke } from '@src/domain.operations/route/fulcrums/asFulcrumRevoke';
import { getOneRouteDoc } from '@src/domain.operations/route/getOneRouteDoc';
import {
  asProofAnswer,
  asWhyWritten,
  PROOF_KEYS_OF_CONCERN,
  type ProofAnswer,
  type ProofKey,
} from '@src/domain.operations/route/proof/asProofAnswer';
import { asProofGapRefusal } from '@src/domain.operations/route/proof/asProofGapRefusal';
import type { TreeLeaf } from '@src/infra/cli/asTreeLeaves';

import { asRouteStoneStanceCommand } from '../asRouteStoneStanceCommand';
import { asLineValue } from './asLineValue';

/**
 * .what = the refusal a dispute earns from what its fulcrum says; null where one of the first
 *         three fails, and the dispute is not baseless, not reckless, and not orphaned
 * .why = a dispute is the one way out of a repair, so it is the one a driver under load reaches
 *        for. each gap is named with its way out: check it, concede it, or file what it leaves
 *
 * .note = whether the call can be taken back is read from the `revoke` at the head, and only a
 *         fulcrum with none is asked `reckless` in its body: one question, answered once
 */
export const getOneDisputeRefusal = async (input: {
  stone: string;
  with: string;
  about: string;
  /** the fulcrum, as `--why` named it */
  why: string;
  route: string;
  repoRoot: string;
}): Promise<string | null> => {
  const { about, why: docPath, route, repoRoot } = input;
  const fulcrum = await getOneRouteDoc({ path: docPath, route, repoRoot });
  if (!fulcrum.found)
    throw new MalfunctionError('the fulcrum was there, and now is not', {
      why: docPath,
      looked: fulcrum.looked,
    });
  const { head, body } = asDocWithHead({ text: fulcrum.found.text });
  const from = `in: ${docPath}`;

  // the halt lists the doubts of this route's own fulcrums alone, so one kept elsewhere would be
  // a dispute no human is shown
  const dirOwned = join(asRoutePathAbs({ path: route, repoRoot }), '.fulcrums');
  const { path: found } = fulcrum.found;
  if (relative(dirOwned, found) !== basename(found))
    return asRefusalTree({
      headline: `${about} is disputed by a fulcrum kept outside of this route`,
      leaves: [
        from,
        `move it into ${relative(repoRoot, dirOwned)}/, name it there, then run this again`,
      ],
    });
  const concede = asRouteStoneStanceCommand({
    stone: input.stone,
    as: 'conceded',
    with: input.with,
    about,
  }).command;
  // every line the concession is asked for is printed: a driver who meant to dispute has a
  // `[REFUTE]` alone in the .taken, so one line of the four would earn a second refusal
  const asWayToConcede = (lines: string[]): TreeLeaf => ({
    line: `concede it, with these lines under \`## ${about}\` in the .taken`,
    children: [...lines, concede],
  });
  const wayToConcede = asWayToConcede([
    ...PROOF_KEYS_OF_CONCERN.map((key) => `- ${key}: <yes or no, and why>`),
    '- reckless: yes. <why a dispute would harm>',
  ]);

  // a call that cannot be taken back is never the driver's to dispute
  const revoke = asFulcrumRevoke({ raw: head.revoke });
  if (revoke === 'one-way')
    return asRefusalTree({
      headline: `${about} cannot be disputed: its fulcrum says the call cannot be taken back`,
      leaves: [
        from,
        asRefusalFact({ key: 'revoke', value: 'one-way → reckless: yes' }),
        wayToConcede,
      ],
    });

  // the head names what it disputes, and how sure it is
  const confidence = asFulcrumConfidence({ raw: head.confidence });
  const absent = ['disputes', 'confidence'].filter((key) => !head[key]);
  if (absent.length > 0 || confidence === null)
    return asRefusalTree({
      headline:
        absent.length > 0
          ? `the fulcrum of ${about} lacks ${absent.join(' and ')}`
          : `the fulcrum of ${about} has a confidence that is no percent`,
      leaves: [
        from,
        asRefusalFact({
          key: 'disputes',
          value: head.disputes ?? '?',
          why: head.disputes
            ? null
            : 'which concern? <reviewer>/<round>/<concern>',
        }),
        asRefusalFact({
          key: 'confidence',
          value: head.confidence ?? '?',
          why:
            confidence === null
              ? 'how sure are you, as a percent? e.g. confidence: 70%'
              : null,
        }),
        'write it at the head, between its `---` lines, then run this again',
      ],
    });

  // each question asked is answered, and says why
  const asAnswer = (key: ProofKey): ProofAnswer =>
    asProofAnswer({ key, value: asLineValue({ text: body, key }) });
  const three = PROOF_KEYS_OF_CONCERN.map(asAnswer);

  // naught fails: it is real, likely, and ours. said before its own doubts are asked for, since
  // no answer to those would let it through
  if (three.every((one) => one.answer === 'yes'))
    return asRefusalTree({
      headline: `${about} cannot be disputed: reachable, rational, and relevant each say yes`,
      leaves: [
        from,
        asWayToConcede(three.map((one) => `- ${one.key}: ${one.value}`)),
      ],
    });

  // one `no` settles the three, so a line never written is asked for only where none says it
  const hasFail = three.some((one) => one.answer === 'no');
  const isAsked = (one: ProofAnswer): boolean => one.value !== null || !hasFail;
  const baseless = asAnswer('baseless');
  const orphaned = asAnswer('orphaned');
  const reckless = revoke === null ? asAnswer('reckless') : null;
  const gap = asProofGapRefusal({
    subject: about,
    path: docPath,
    answers: [
      ...three.filter(isAsked),
      baseless,
      ...(reckless ? [reckless] : []),
      // what an orphaned line says after its yes or no is judged below, by the cascade it names
      { ...orphaned, why: orphaned.value },
    ],
    where: reckless
      ? 'below its head (or `revoke: two-way` at its head, for reckless)'
      : 'below its head',
    form: 'body',
  });
  if (gap) return gap;

  // the driver's own doubts: each yes has one way out
  if (reckless?.answer === 'yes')
    return asRefusalTree({
      headline: `${about} cannot be disputed: it is reckless`,
      leaves: [
        from,
        asRefusalFact({ key: 'reckless', value: 'yes', why: reckless.why }),
        wayToConcede,
      ],
    });
  if (baseless.answer === 'yes')
    return asRefusalTree({
      headline: `${about} cannot be disputed yet: it is baseless`,
      leaves: [
        from,
        asRefusalFact({ key: 'baseless', value: 'yes', why: baseless.why }),
        {
          line: 'check it in the code or the docs, cite what you read, then run this again',
          children: ['- baseless: no. <what you read, and where>'],
        },
      ],
    });

  // what it leaves behind has a file, or there is naught to leave
  if (orphaned.answer === 'no' && isNoneWithWhy({ why: orphaned.why }))
    return null;
  const named = await getOneCascadeNamed({
    about,
    line: { key: 'orphaned', value: orphaned.value },
    kind: 'reseed',
    docPath,
    wayToName: {
      line: 'then name it in the fulcrum, and run this again. or, if it leaves naught, say none, and why',
      children: [
        `- orphaned: no. ${CASCADE_PATH_OWED.reseed}`,
        `- orphaned: no. none, <why>`,
      ],
    },
    route,
    repoRoot,
  });
  if (!named.cascade) return named.refusal;

  // a cascade is on disk, yet the line still says orphaned
  if (orphaned.answer === 'yes')
    return asRefusalTree({
      headline: `${about} cannot be disputed yet: it is orphaned`,
      leaves: [
        from,
        asRefusalFact({ key: 'orphaned', value: 'yes', why: orphaned.why }),
        {
          line: 'its cascade is there, so say so, then run this again',
          children: [`- orphaned: no. ${named.cascade.path}`],
        },
      ],
    });
  return null;
};

/**
 * .what = decides whether a line says there is naught to file, and why: `none, <why>`
 * .why = a bare `none` is the reflex the check is here to catch, so it lets naught through alone
 */
const isNoneWithWhy = (input: { why: string | null }): boolean => {
  const matched = input.why?.match(/^[`*_"']*none\b([\s\S]*)$/i);
  return !!matched && asWhyWritten({ text: matched[1] ?? '' }) !== null;
};
