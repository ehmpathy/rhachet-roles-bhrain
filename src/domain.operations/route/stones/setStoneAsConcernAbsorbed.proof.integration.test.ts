import { readFileSync } from 'fs';
import * as fs from 'fs/promises';
import { ConstraintError } from 'helpful-errors';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { asStableGuardEmit } from '../__test_assets__/asStableGuardEmit';
import { computeStoneReviewInputHash } from '../guard/review/computeStoneReviewInputHash';
import { findOneStoneByPattern } from './asStoneGlob';
import { getAllStones } from './getAllStones';
import { setStoneAsConcernAbsorbed } from './setStoneAsConcernAbsorbed';

/**
 * .what = each answer to a concern, over a real route: refused where its doc does not prove it,
 *         recorded where it does
 * .why = the pure casts under `proof/` say what a line means; this suite proves the command reads
 *        the doc from disk, refuses BEFORE it writes, and lets a proven answer through
 *
 * 🔴 each case reads `passage.jsonl` back: a refusal that printed well and still recorded the
 *    answer would pass a check of its words alone
 */
const YES_THREE = [
  '- reachable: yes. a deploy ends the process between two writes (cancel.ts:12)',
  '- rational: yes. three deploys a day',
  '- relevant: yes. "its board is free"',
];
const RELEVANT_NO = [
  ...YES_THREE.slice(0, 2),
  '- relevant: no. the promise is "the lesson is off, and its board is free"',
];
const LATER = '- later: .cascades/CL001-audit-field-name.md';
const FULCRUM = '.fulcrums/inventory.of=fulcrums.case=F007-email.md';
const CASCADE_LATER = '.cascades/CL001-audit-field-name.md';
const CASCADE_RESEED = '.cascades/CR001-notify-resend.md';

const asTaken = (lines: string[]): string =>
  ['## blocker.1', '[REPAIR] answered', ...lines, ''].join('\n');

const asCascade = (lines: string[]): string =>
  ['---', ...lines, 'repo: ehmpathy/svc-audit', 'task: null', '---', ''].join(
    '\n',
  );
// a lane that rejected owes its `.taken` before any answer, so a dispute has one too
const TAKEN_OF_DISPUTE = [
  '## blocker.1',
  '[REFUTE] the email is not in the promise',
  '',
].join('\n');

const CASCADE_THAT_WAITS = asCascade([
  'hazardous: no',
  'pointless: no',
  'bothersome: no',
]);
const CASCADE_DROPPED = CASCADE_THAT_WAITS.replace(
  'task: null',
  'task: dropped. repaired in audit.ts:9',
);

/**
 * .what = the cascade template a brief ships, as a driver copies it
 * .why = read from the brief itself, so a template that answers its own questions goes red here
 */
const getOneCascadeTemplate = (input: { brief: string }): string => {
  const briefPath = path.join(
    __dirname,
    '../../../domain.roles/driver/briefs',
    input.brief,
  );
  const template = readFileSync(briefPath, 'utf-8').match(
    /```md\n([\s\S]*?)```/,
  )?.[1];
  if (!template)
    throw new ConstraintError('the brief ships no template', { briefPath });
  return template;
};

// a route kept within a repo, as a real one is, and a cascade there named from the repo root
const ROUTE_WITHIN = '.behavior/v1.surf';
const LATER_FROM_ROOT = `- later: ${ROUTE_WITHIN}/${CASCADE_LATER}`;

// what a lane that rejected says where no `.taken` is there at all
const REFUSED_UNANSWERED = [
  'answer architect before you absorb it',
  'with no .taken.by_self.architect',
  '## blocker.1',
  '- reachable: <yes or no, and why>',
  '- rational: <yes or no, and why>',
  '- relevant: <yes or no, and why>',
];

const HEAD_TWO_WAY = [
  'rework: clean',
  'revoke: two-way',
  'disputes: architect/i1/blocker.1',
  'confidence: 70%',
  'verdict: null',
];
const HEAD_NO_REVOKE = HEAD_TWO_WAY.filter((line) => !/^revoke/.test(line));
const BODY_PROVEN = [
  '- relevant: no. the promise is "the lesson is off, and its board is free"',
  '- baseless: no. the notifier sends it (notify.ts:12)',
  `- orphaned: no. ${CASCADE_RESEED}`,
];
const asFulcrum = (input: { head: string[]; body: string[] }): string =>
  ['---', ...input.head, '---', '', ...input.body, ''].join('\n');

interface ProofCase {
  when: string;
  /** the `.taken`; null where none is on disk, absent where a plain refute will do */
  taken?: string | null;
  /** each other doc on disk, by its path from the route */
  docs?: Record<string, string>;
  /** the fulcrum a dispute names; absent where it is the usual one */
  why?: string;
  /** where the route sits within its repo; absent where it is the repo itself */
  within?: string;
  /** default: a concede, repaired now */
  answer?: 'concede later' | 'dispute';
  /** the words a refusal must say; absent where the answer is let through */
  refused?: string[];
}

const CASES: { given: string; cases: ProofCase[] }[] = [
  {
    given: '[case1] a concession, repaired now',
    cases: [
      {
        when: '[t1] its section leaves rational and relevant open',
        taken: asTaken(YES_THREE.slice(0, 1)),
        refused: [
          'has not been considered in full',
          'rational',
          'relevant',
          '.taken.by_self.architect.md',
        ],
      },
      { when: '[t2] each of the three says yes', taken: asTaken(YES_THREE) },
      {
        when: '[t3] relevant says no',
        taken: asTaken(RELEVANT_NO),
        refused: [
          'it is not relevant',
          '--as disputed --with architect --about blocker.1',
          '- reckless: yes.',
        ],
      },
      {
        when: '[t4] an answer says pass',
        taken: asTaken(['- reachable: pass', ...YES_THREE.slice(1)]),
        refused: ['says pass, which reads both ways', 'write yes or no'],
      },
      {
        when: '[t5] relevant says no, and a dispute would be reckless',
        taken: asTaken([
          ...RELEVANT_NO,
          '- reckless: yes. a lost board cannot be found again',
        ]),
      },
      {
        // to ask again for the line just written would send a driver in a circle
        when: '[t5.1] the same, and reckless says yes with no why',
        taken: asTaken([...RELEVANT_NO, '- reckless: yes']),
        refused: ['says reckless: yes, with no why'],
      },
      {
        when: '[t5.2] the same, with the line left as the refusal printed it',
        taken: asTaken([
          ...RELEVANT_NO,
          '- reckless: yes. <why a dispute would harm>',
        ]),
        refused: ['says reckless: yes, with no why'],
      },
      {
        // a repair quotes the file as it is, and a shell comment in it reads as a title
        when: '[t5.3] its repair quotes a file whose line begins with a mark',
        taken: asTaken(['# free the board first', ...YES_THREE]),
      },
      {
        // a repair to a doc like this one quotes lines that read as answers
        when: '[t5.4] its repair quotes, in a fence, lines with the keys',
        taken: asTaken([
          '```md',
          '- relevant: no. quoted',
          LATER,
          '```',
          ...YES_THREE,
        ]),
      },
      {
        when: '[t5.5] its repair quotes a line with a key, in no fence',
        taken: asTaken(['- relevant: no. quoted', ...YES_THREE]),
      },
      {
        // it would else end this section above the answers, and lend them to the concern quoted
        when: '[t5.6] its repair quotes, in a fence, the title of another concern',
        taken: asTaken(['```md', '## blocker.2', '```', ...YES_THREE]),
      },
      {
        when: '[t6] an answer says yes, with no why',
        taken: asTaken(['- reachable: yes', ...YES_THREE.slice(1)]),
        refused: ['says reachable: yes, with no why'],
      },
      {
        when: '[t7] its section names a cascade later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: { [CASCADE_LATER]: CASCADE_THAT_WAITS },
        refused: ['so it is not a repair now', '--repair later'],
      },
      {
        // the lane rejected, so the older check is first, and it says what to write
        when: '[t8] no .taken is there',
        taken: null,
        refused: REFUSED_UNANSWERED,
      },
    ],
  },
  {
    given: '[case2] a concession, put off',
    cases: [
      {
        when: '[t1] no cascade is named',
        answer: 'concede later',
        taken: asTaken(YES_THREE),
        refused: ['names no cascade', '.cascades/CL00N-<slug>.md'],
      },
      {
        when: '[t2] the cascade it names is not there',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        refused: ['names a cascade that is not there', CASCADE_LATER],
      },
      {
        when: '[t2.1] the cascade it names is a CR',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, `- later: ${CASCADE_RESEED}`]),
        docs: { [CASCADE_RESEED]: CASCADE_THAT_WAITS },
        refused: ['names a cascade that is not a CL', CASCADE_RESEED],
      },
      {
        // the shipgate reads this route's own alone, so one kept elsewhere is never sent
        when: '[t2.2] the cascade it names is there, yet kept outside of this route',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, `- later: other/${CASCADE_LATER}`]),
        docs: { [`other/${CASCADE_LATER}`]: CASCADE_THAT_WAITS },
        refused: ['names a cascade that is not there', CASCADE_LATER],
      },
      {
        when: '[t2.3] the route sits within a repo, and the cascade is not there',
        within: ROUTE_WITHIN,
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        refused: [
          'names a cascade that is not there',
          `${ROUTE_WITHIN}/${CASCADE_LATER}`,
        ],
      },
      {
        when: '[t2.4] the route sits within a repo, and the cascade is named from its root',
        within: ROUTE_WITHIN,
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER_FROM_ROOT]),
        docs: { [CASCADE_LATER]: CASCADE_THAT_WAITS },
      },
      {
        // neither the arrival nor the shipgate reads a dropped one, so work filed there is lost
        when: '[t2.5] the cascade it names was dropped',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: { [CASCADE_LATER]: CASCADE_DROPPED },
        refused: [
          'names a cascade that was dropped, so it is never sent',
          'write a new one at .cascades/CL00N-<slug>.md',
          '- later: .cascades/CL00N-<slug>.md',
        ],
      },
      {
        when: '[t2.6] the cascade it names was sent, so it has its task',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: CASCADE_THAT_WAITS.replace(
            'task: null',
            'task: ehmpathy/svc-audit#12',
          ),
        },
      },
      {
        when: '[t3] the cascade says bothersome: yes',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: asCascade([
            'hazardous: no',
            'pointless: no',
            'bothersome: yes. this change wrote the field',
          ]),
        },
        refused: [
          'cannot wait: it says bothersome: yes',
          'cut the `- later:` line under `## blocker.1`',
          'task: dropped. repaired in <where>',
          '--repair now',
        ],
      },
      {
        when: '[t4] the cascade says no to each of its three',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: { [CASCADE_LATER]: CASCADE_THAT_WAITS },
      },
      {
        when: '[t6] its section leaves a question open',
        answer: 'concede later',
        taken: asTaken([...YES_THREE.slice(0, 2), LATER]),
        docs: { [CASCADE_LATER]: CASCADE_THAT_WAITS },
        refused: ['has not been considered in full', 'relevant'],
      },
      {
        when: '[t7] no .taken is there',
        answer: 'concede later',
        taken: null,
        refused: REFUSED_UNANSWERED,
      },
      {
        when: '[t8] the cascade leaves one of its three open',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: asCascade(['hazardous: no', 'pointless: ?']),
        },
        refused: ['CL001-audit-field-name', 'pointless', 'bothersome'],
      },
      {
        when: '[t8.1] one of its three is blank, but for its comment',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: asCascade([
            'hazardous: no',
            'pointless: no',
            'bothersome:           # yes or no',
          ]),
        },
        refused: ['has not been considered in full', 'bothersome   ?'],
      },
      {
        when: '[t8.2] the cascade is the template of the brief, as shipped',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: getOneCascadeTemplate({
            brief: 'rule.always.itemize-the-cascades.md',
          }),
        },
        refused: ['hazardous    ?', 'pointless    ?', 'bothersome   ?'],
      },
      {
        when: '[t8.3] the cascade is the template of its short form, as shipped',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: getOneCascadeTemplate({
            brief: 'rule.always.itemize-the-cascades.md.min',
          }),
        },
        refused: ['hazardous    ?', 'pointless    ?', 'bothersome   ?'],
      },
      {
        when: '[t8.4] the cascade is that template, with its three answered no',
        answer: 'concede later',
        taken: asTaken([...YES_THREE, LATER]),
        docs: {
          [CASCADE_LATER]: getOneCascadeTemplate({
            brief: 'rule.always.itemize-the-cascades.md',
          }).replace(/^(hazardous|pointless|bothersome):.*$/gm, '$1: no'),
        },
      },
    ],
  },
  {
    given: '[case3] a dispute',
    cases: [
      {
        when: '[t1] relevant fails, and it leaves a CR on disk',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({ head: HEAD_TWO_WAY, body: BODY_PROVEN }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
      },
      {
        // the head says whether it can be taken back, so what the body says of it is not read
        when: '[t1.1] its head says revoke: two-way, and its body reckless: yes',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [...BODY_PROVEN, '- reckless: yes. a lost board is lost'],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
      },
      {
        // the same the other way: a `reckless: no` in the body does not lift it
        when: '[t2] its fulcrum says revoke: one-way',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: [...HEAD_NO_REVOKE, 'revoke: one-way'],
            body: [...BODY_PROVEN, '- reckless: no. a resend cures it'],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['cannot be taken back', '--as conceded', '- reckless: yes.'],
      },
      {
        // it may have meant one-way, so it is never passed over
        when: '[t2.1] its fulcrum has a revoke that is neither word',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: [...HEAD_NO_REVOKE, 'revoke: oneway'],
            body: [...BODY_PROVEN, '- reckless: no. a resend cures it'],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['neither one-way nor two-way', 'unsure → one-way'],
      },
      {
        when: '[t3] no revoke is declared, and it is reckless',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_NO_REVOKE,
            body: [...BODY_PROVEN, '- reckless: yes. a lost board is lost'],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['it is reckless', '--as conceded'],
      },
      {
        when: '[t4] its head lacks confidence',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY.filter((line) => !/^confidence/.test(line)),
            body: BODY_PROVEN,
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['lacks confidence'],
      },
      {
        when: '[t4.1] its head lacks disputes',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY.filter((line) => !/^disputes/.test(line)),
            body: BODY_PROVEN,
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['lacks disputes'],
      },
      {
        when: '[t4.2] its confidence is no percent',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: [
              ...HEAD_TWO_WAY.filter((line) => !/^confidence/.test(line)),
              'confidence: high',
            ],
            body: BODY_PROVEN,
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['has a confidence that is no percent', 'confidence: 70%'],
      },
      {
        // each line owed is printed at once, so a driver meets one refusal and never four
        when: '[t4.3] its fulcrum is empty',
        answer: 'dispute',
        docs: { [FULCRUM]: '' },
        refused: [
          'lacks disputes and confidence',
          '- relevant: no.',
          '- baseless: no.',
          '- reckless: no.',
          '- orphaned: no.',
        ],
      },
      {
        // the head is filled in, and each line below it is left as that refusal printed it
        when: '[t4.4] its body is the lines the refusal printed, left as they were',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [
              '- relevant: no. <why. or reachable, or rational: one no is enough>',
              '- baseless: no. <what you read, and where>',
              '- orphaned: no. .cascades/CR00N-<slug>.md',
            ],
          }),
        },
        refused: ['says relevant: no, with no why'],
      },
      {
        when: '[t5] orphaned names no cascade, and does not say none',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [...BODY_PROVEN.slice(0, 2), '- orphaned: no. it is fine'],
          }),
        },
        refused: ['names no cascade', '.cascades/CR00N-<slug>.md'],
      },
      {
        when: '[t6] each of the first three says yes',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [...YES_THREE, ...BODY_PROVEN.slice(1)],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['each say yes', '--as conceded'],
      },
      {
        when: '[t7] orphaned says none, and why',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [
              ...BODY_PROVEN.slice(0, 2),
              '- orphaned: no. none, the rule read right; the reviewer misread the promise',
            ],
          }),
        },
      },
      {
        when: '[t9] no revoke is declared, and it is not reckless',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_NO_REVOKE,
            body: [...BODY_PROVEN, '- reckless: no. a resend cures it'],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
      },
      {
        when: '[t10] no revoke is declared, and reckless is not asked',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({ head: HEAD_NO_REVOKE, body: BODY_PROVEN }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['reckless', 'revoke: two-way'],
      },
      {
        when: '[t11] not one of the first three says no',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [YES_THREE[0]!, ...BODY_PROVEN.slice(1)],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['has not been considered in full', 'rational', 'relevant'],
      },
      {
        when: '[t12] the CR it names is not there',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({ head: HEAD_TWO_WAY, body: BODY_PROVEN }),
        },
        refused: ['names a cascade that is not there', CASCADE_RESEED],
      },
      {
        when: '[t12.1] the cascade it names is a CL',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [
              ...BODY_PROVEN.slice(0, 2),
              `- orphaned: no. ${CASCADE_LATER}`,
            ],
          }),
          [CASCADE_LATER]: CASCADE_THAT_WAITS,
        },
        refused: ['names a cascade that is not a CR', CASCADE_LATER],
      },
      {
        when: '[t12.2] the CR it names was dropped',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({ head: HEAD_TWO_WAY, body: BODY_PROVEN }),
          [CASCADE_RESEED]: CASCADE_DROPPED,
        },
        refused: [
          'names a cascade that was dropped, so it is never sent',
          'write a new one at .cascades/CR00N-<slug>.md',
        ],
      },
      {
        when: '[t13] an answer says fail',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: ['- relevant: fail', ...BODY_PROVEN.slice(1)],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['says fail, which reads both ways'],
      },
      {
        when: '[t14] it is baseless',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [
              BODY_PROVEN[0]!,
              '- baseless: yes. it is how i recall it',
              BODY_PROVEN[2]!,
            ],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['it is baseless', 'check it in the code or the docs'],
      },
      {
        when: '[t15] it is orphaned',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [
              ...BODY_PROVEN.slice(0, 2),
              '- orphaned: yes. the notifier owes a resend',
            ],
          }),
        },
        refused: ['names no cascade', '.cascades/CR00N-<slug>.md'],
      },
      {
        when: '[t15.1] it says orphaned, yet its CR is there',
        answer: 'dispute',
        docs: {
          [FULCRUM]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: [
              ...BODY_PROVEN.slice(0, 2),
              `- orphaned: yes. it owes ${CASCADE_RESEED}`,
            ],
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['it is orphaned', `- orphaned: no. ${CASCADE_RESEED}`],
      },
      {
        // the halt lists the doubts of this route's own fulcrums alone
        when: '[t16] its fulcrum is whole, yet kept outside of this route',
        within: ROUTE_WITHIN,
        answer: 'dispute',
        why: `other/${FULCRUM}`,
        docs: {
          [`other/${FULCRUM}`]: asFulcrum({
            head: HEAD_TWO_WAY,
            body: BODY_PROVEN,
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
        refused: ['kept outside of this route', `${ROUTE_WITHIN}/.fulcrums/`],
      },
      {
        when: '[t17] the route sits within a repo, and the fulcrum is named from its root',
        within: ROUTE_WITHIN,
        answer: 'dispute',
        why: `${ROUTE_WITHIN}/${FULCRUM}`,
        docs: {
          [FULCRUM]: asFulcrum({ head: HEAD_TWO_WAY, body: BODY_PROVEN }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
      },
    ],
  },
];

describe('setStoneAsConcernAbsorbed.proof.integration', () => {
  for (const group of CASES)
    given(group.given, () => {
      for (const thisCase of group.cases)
        when(thisCase.when, () => {
          const scene = useBeforeAll(async () => {
            const { route } = await genScene({
              taken:
                thisCase.taken === undefined
                  ? TAKEN_OF_DISPUTE
                  : thisCase.taken,
              docs: thisCase.docs ?? {},
              within: thisCase.within,
            });
            const outcome = await declare({
              route,
              answer: thisCase.answer ?? 'concede now',
              why: thisCase.why,
            });
            return { route, ...outcome };
          });

          const refused = thisCase.refused;
          if (refused) {
            then('it is refused, and says what to do', () => {
              for (const words of refused)
                expect(scene.message).toContain(words);
            });
            then('naught is on record', async () => {
              expect(await getAllStances({ route: scene.route })).toEqual([]);
            });
            then('the refusal matches the snapshot', () => {
              expect(
                asStableGuardEmit({
                  emit: scene.message ?? '',
                  route: scene.route,
                }),
              ).toMatchSnapshot();
            });
            return;
          }

          then('it is let through, with no halt', () => {
            expect(scene.message).toEqual(null);
          });
          then('the answer is on record, once', async () => {
            expect(await getAllStances({ route: scene.route })).toEqual([
              {
                status: thisCase.answer === 'dispute' ? 'disputed' : 'conceded',
                about: 'blocker.1',
              },
            ]);
          });
          then('each cascade still waits: naught is sent', async () => {
            for (const docPath of Object.keys(thisCase.docs ?? {}))
              expect(
                await fs.readFile(path.join(scene.route, docPath), 'utf-8'),
              ).toEqual(thisCase.docs?.[docPath]);
          });
        });
    });

  // 🔴 the two refusals must not send a driver in a circle: a one-way fulcrum refuses the
  //    dispute, and a `no` among the three refuses the concede. the line the refusal prints is
  //    what breaks it, so it is typed here as printed
  given('[case4] a dispute refused as one-way, then done as it says', () => {
    const scene = useBeforeAll(async () => {
      const { route, pathTaken } = await genScene({
        taken: asTaken(RELEVANT_NO),
        docs: {
          [FULCRUM]: asFulcrum({
            head: [...HEAD_NO_REVOKE, 'revoke: one-way'],
            body: BODY_PROVEN,
          }),
          [CASCADE_RESEED]: CASCADE_THAT_WAITS,
        },
      });
      const dispute = await declare({ route, answer: 'dispute' });
      const concedeEarly = await declare({ route, answer: 'concede now' });

      // write the line the refusal printed, with its why
      const line = dispute.message
        ?.split('\n')
        .find((one) => one.includes('- reckless: yes.'))
        ?.replace(/^.*(- reckless: yes\.).*$/, '$1 the old table is gone');
      await fs.appendFile(pathTaken, `${line}\n`);
      const concede = await declare({ route, answer: 'concede now' });
      return { route, dispute, concedeEarly, concede };
    });

    when('[t0] the dispute is run', () => {
      then('it is refused, and prints the concede command', () => {
        expect(scene.dispute.message).toContain(
          '--as conceded --with architect --about blocker.1',
        );
      });
    });
    when('[t1] the concede is run without the line', () => {
      then('it is refused, since one of the three says no', () => {
        expect(scene.concedeEarly.message).toContain('it is not relevant');
      });
    });
    when('[t2] the line is written as printed, and the concede run', () => {
      then('it is recorded', async () => {
        expect(scene.concede.message).toEqual(null);
        expect(await getAllStances({ route: scene.route })).toEqual([
          { status: 'conceded', about: 'blocker.1' },
        ]);
      });
    });
  });

  // 🔴 the same, for a repair that cannot wait: `--repair now` beside a `- later:` line is refused,
  //    and offers `--repair later` first. so the refusal prints every step, each done here
  given(
    '[case5] a repair refused as one that cannot wait, then done as it says',
    () => {
      const scene = useBeforeAll(async () => {
        const { route, pathTaken } = await genScene({
          taken: asTaken([...YES_THREE, LATER]),
          docs: {
            [CASCADE_LATER]: asCascade([
              'hazardous: no',
              'pointless: no',
              'bothersome: yes',
            ]),
          },
        });
        const later = await declare({ route, answer: 'concede later' });
        const commandAlone = await declare({ route, answer: 'concede now' });

        // cut the line, mark the cascade, then run the command, each as printed
        await fs.writeFile(pathTaken, asTaken(YES_THREE));
        const cascadeAbs = path.join(route, CASCADE_LATER);
        const cascade = await fs.readFile(cascadeAbs, 'utf-8');
        await fs.writeFile(
          cascadeAbs,
          cascade.replace(
            'task: null',
            'task: dropped. repaired in audit.ts:9',
          ),
        );
        const now = await declare({ route, answer: 'concede now' });
        return { route, later, commandAlone, now };
      });

      when('[t0] the repair is put off', () => {
        then(
          'it is refused, and prints each step in the order to do them',
          () => {
            const message = scene.later.message ?? '';
            const steps = [
              'cut the `- later:` line',
              'task: dropped.',
              '--repair now',
            ];
            const places = steps.map((step) => message.indexOf(step));
            expect(places).not.toContain(-1);
            expect(places).toEqual([...places].sort((one, two) => one - two));
          },
        );
      });
      when('[t1] the command is run with the line still there', () => {
        then('it is refused, since the section names a cascade later', () => {
          expect(scene.commandAlone.message).toContain(
            'so it is not a repair now',
          );
        });
      });
      when('[t2] each step is done as printed', () => {
        then('it is recorded', async () => {
          expect(scene.now.message).toEqual(null);
          expect(await getAllStances({ route: scene.route })).toEqual([
            { status: 'conceded', about: 'blocker.1' },
          ]);
        });
      });
    },
  );

  // the tally is stone-wide, so a nitpick on a lane that approved is conceded by the same proof
  given('[case6] a nitpick on an approved lane', () => {
    const scene = useBeforeAll(async () => {
      const { route, pathTaken } = await genScene({
        taken: null,
        docs: {},
        givenText: '0 blockers\n1 nitpicks\n',
        allowNitpicks: 3,
      });
      const before = await declare({ route, about: 'nitpick.1' });
      const beforeLater = await declare({
        route,
        about: 'nitpick.1',
        answer: 'concede later',
      });
      const stancesBefore = await getAllStances({ route });
      await fs.writeFile(
        pathTaken,
        ['## nitpick.1', '[REPAIR] renamed', ...YES_THREE, ''].join('\n'),
      );
      const after = await declare({ route, about: 'nitpick.1' });
      return { route, before, beforeLater, stancesBefore, after };
    });

    when('[t1] it is conceded with no .taken', () => {
      then('it is refused before any write', () => {
        expect(scene.before.message).toContain('no .taken is there to read');
        expect(scene.before.message).toContain('## nitpick.1');
        expect(scene.stancesBefore).toEqual([]);
      });
      then('the section to write is printed, line by line', () => {
        expect(
          asStableGuardEmit({
            emit: scene.before.message ?? '',
            route: scene.route,
          }),
        ).toMatchSnapshot();
      });
      then('one put off is printed with its cascade too', () => {
        expect(scene.beforeLater.message).toContain('- later: .cascades/CL');
        expect(
          asStableGuardEmit({
            emit: scene.beforeLater.message ?? '',
            route: scene.route,
          }),
        ).toMatchSnapshot();
      });
    });
    when('[t2] the section is written, and the same command run', () => {
      then('it is recorded', async () => {
        expect(scene.after.message).toEqual(null);
        expect(await getAllStances({ route: scene.route })).toEqual([
          { status: 'conceded', about: 'nitpick.1' },
        ]);
      });
    });
  });

  // a driver who meant to dispute has a `[REFUTE]` alone in the .taken, so the refusal of that
  // dispute must print every line the concession is asked for. each is typed here as printed
  given('[case7] a refute alone, whose dispute is refused', () => {
    const FULCRUMS_REFUSED = [
      {
        when: '[t0] its fulcrum is one-way',
        fulcrum: asFulcrum({
          head: [...HEAD_NO_REVOKE, 'revoke: one-way'],
          body: BODY_PROVEN,
        }),
      },
      {
        when: '[t1] each of the first three says yes',
        fulcrum: asFulcrum({
          head: HEAD_TWO_WAY,
          body: [...YES_THREE, ...BODY_PROVEN.slice(1)],
        }),
      },
    ];
    for (const thisCase of FULCRUMS_REFUSED)
      when(thisCase.when, () => {
        const scene = useBeforeAll(async () => {
          const { route, pathTaken } = await genScene({
            taken: TAKEN_OF_DISPUTE,
            docs: {
              [FULCRUM]: thisCase.fulcrum,
              [CASCADE_RESEED]: CASCADE_THAT_WAITS,
            },
          });
          const dispute = await declare({ route, answer: 'dispute' });
          const lines = getAllLinesToWrite({ refusal: dispute.message ?? '' });
          await fs.appendFile(pathTaken, `${lines.join('\n')}\n`);
          const concede = await declare({ route, answer: 'concede now' });
          return { route, lines, concede };
        });
        then('the three lines of a concession are among those printed', () => {
          for (const key of ['reachable', 'rational', 'relevant'])
            expect(scene.lines.join('\n')).toContain(`- ${key}: `);
        });
        then('with each line written, the concede is recorded', async () => {
          expect(scene.concede.message).toEqual(null);
          expect(await getAllStances({ route: scene.route })).toEqual([
            { status: 'conceded', about: 'blocker.1' },
          ]);
        });
      });
  });

  // the shipgate may send a cascade to a public repo, so whoever writes one is told as they write
  given('[case8] the template a driver copies a cascade from', () => {
    for (const brief of [
      'rule.always.itemize-the-cascades.md',
      'rule.always.itemize-the-cascades.md.min',
    ])
      when(`[t0] it is read from ${brief}`, () => {
        const template = getOneCascadeTemplate({ brief });
        then(
          'it says its text will be public, and cannot be taken back',
          () => {
            expect(template).toContain('this text will be public');
            expect(template).toContain('cannot be taken back');
          },
        );
        then('it has no task yet, since naught here sends it', () => {
          expect(template).toMatch(/^task: null\b/m);
        });
      });
  });
});

/**
 * .what = each `- key: …` line a refusal prints, with its blanks filled as a driver would
 */
const getAllLinesToWrite = (input: { refusal: string }): string[] =>
  [...input.refusal.matchAll(/─ (- \w+: .*)$/gm)].map((found) =>
    found[1]!
      .replace('<yes or no, and why>', 'no. the old table is gone')
      .replace('<why a dispute would harm>', 'the old table is gone'),
  );

/**
 * .what = a route whose one lane has spoken, with the docs a case writes
 */
const genScene = async (input: {
  taken: string | null;
  docs: Record<string, string>;
  givenText?: string;
  allowNitpicks?: number;
  within?: string;
}): Promise<{ route: string; pathTaken: string }> => {
  const repo = genTempDir({ slug: 'concern-proof', git: true });
  const route = path.join(repo, input.within ?? '');
  await fs.mkdir(route, { recursive: true });
  await fs.writeFile(path.join(route, '1.vision.yield.md'), '# vision\n');
  await fs.writeFile(path.join(route, '1.vision.stone'), 'do the task\n');
  await fs.writeFile(
    path.join(route, '1.vision.guard'),
    [
      'reviews:',
      '  peer:',
      '    - slug: architect',
      '      run: rhx review --rules briefs/arch.md',
      'judges:',
      `  - rhx route.stone.judge --mechanism reviewed? --allow-blockers 0 --allow-nitpicks ${input.allowNitpicks ?? 0}`,
      '',
    ].join('\n'),
  );

  // the given, keyed to the hash the command will compute
  const stones = await getAllStones({ route });
  const stone = findOneStoneByPattern({ stones, pattern: '1.vision' })!;
  const hash = await computeStoneReviewInputHash({ stone, route });
  const reviewsDir = path.join(route, '.reviews', 'peer');
  await fs.mkdir(reviewsDir, { recursive: true });
  const stem = path.join(reviewsDir, `1.vision._.review.i001.${hash}.r001._`);
  await fs.writeFile(
    `${stem}.given.by_peer.architect.md`,
    input.givenText ?? '1 blockers\n0 nitpicks\n',
  );

  // what the driver wrote
  const pathTaken = `${stem}.taken.by_self.architect.md`;
  if (input.taken !== null) await fs.writeFile(pathTaken, input.taken);
  for (const [docPath, text] of Object.entries(input.docs)) {
    await fs.mkdir(path.dirname(path.join(route, docPath)), {
      recursive: true,
    });
    await fs.writeFile(path.join(route, docPath), text);
  }
  return { route, pathTaken };
};

/**
 * .what = one answer, run as a driver runs it; `message` is its refusal, or null
 */
const declare = async (input: {
  route: string;
  answer?: 'concede now' | 'concede later' | 'dispute';
  about?: string;
  why?: string;
}): Promise<{ message: string | null }> => {
  const subject = {
    stone: '1.vision',
    route: input.route,
    with: 'architect',
    about: input.about ?? 'blocker.1',
  };
  const act =
    input.answer === 'dispute'
      ? setStoneAsConcernAbsorbed({
          ...subject,
          as: 'disputed',
          why: input.why ?? FULCRUM,
        })
      : setStoneAsConcernAbsorbed({
          ...subject,
          as: 'conceded',
          severity: 'better',
          repair: input.answer === 'concede later' ? 'later' : 'now',
        });

  // only a refusal is an outcome; any other fault is the suite's own, so it is thrown on
  return act.then(
    () => ({ message: null }),
    (error: unknown) => {
      if (!(error instanceof ConstraintError)) throw error;
      return { message: error.message };
    },
  );
};

/**
 * .what = every answer on record, as the council would read them
 */
const getAllStances = async (input: {
  route: string;
}): Promise<{ status: string; about: string }[]> => {
  const dir = path.join(input.route, '.route');
  const files = await fs.readdir(input.route);
  if (!files.includes('.route')) return [];
  if (!(await fs.readdir(dir)).includes('passage.jsonl')) return [];
  const text = await fs.readFile(path.join(dir, 'passage.jsonl'), 'utf-8');
  return text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const one = JSON.parse(line) as { status: string; about: string };
      return { status: one.status, about: one.about };
    });
};
