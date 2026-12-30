import * as fs from 'fs/promises';
import * as path from 'path';
import { given, then, useBeforeAll, useThen, when } from 'test-fns';

import {
  getRouteGuardReviewPeerPathTaken,
  isRouteGuardReviewPeerGivenPath,
} from '../src/domain.operations/route/guard/review/peer/getRouteGuardReviewPeerPathTaken';
import {
  execAsync,
  genTempDirForRhachet,
  invokeRouteSkill,
  sanitizeTimeForSnapshot,
} from './.test/invokeRouteSkill';

const ASSETS_DIR = path.join(
  __dirname,
  '.test/assets/route-exhausted-all-better',
);
const STONE = '1.vision';
const LATER = '.cascades/CL001-audit-field-name.md';
const LATER_BY_EYE = '.cascades/CL002-retry-backoff.md';
const RESEED = '.cascades/CR001-notify-resend.md';
const FULCRUM_UNSURE =
  '.fulcrums/inventory.of=fulcrums.case=F007-email-not-in-promise.md';
const FULCRUM_SURE =
  '.fulcrums/inventory.of=fulcrums.case=F008-board-never-shared.md';
const FULCRUM_ONE_WAY =
  '.fulcrums/inventory.of=fulcrums.case=F009-old-table-dropped.md';
const FULCRUM_NO_REVOKE =
  '.fulcrums/inventory.of=fulcrums.case=F006-old-table-dropped.md';

/**
 * .what = one round, every answer, through the real cli: five blockers, each answered its own way,
 *         and each kind of refusal met once on the way there
 * .why = each check is clamped alone below; this proves they compose. a driver that skips a doc is
 *        refused, with what to write; one that writes each doc first meets no refusal and calls no
 *        human until the approval, and the human then reads what is left in two short lists
 *
 * .note = the lane raises five blockers while the repair is absent from the artifact, and none
 *         once it is there, so the round ends as a real one does
 * .note = what turns on where a route sits (a nested `--route`, a doc kept outside of it), and each
 *         refusal not met here, is proven under `src/`, in the proof suite of the same command
 */
const GUARD = [
  'artifacts:',
  '  - src/**/*.ts',
  '',
  'reviews:',
  '  peer:',
  '    - slug: rules-lane',
  '      run: if grep -q transaction src/feature.ts; then bash $route/.test/mock-review-lane.sh --blockers 0 --nitpicks 0; else bash $route/.test/mock-review-lane.sh --blockers 5 --nitpicks 0; fi',
  '      budget: 3',
  '      level: 1',
  '',
  'judges:',
  '  - rhx route.stone.judge --mechanism reviewed? --stone $stone --route $route --allow-blockers 0 --allow-nitpicks 0',
  '  - rhx route.stone.judge --mechanism approved? --stone $stone --route $route',
  '',
].join('\n');

const asSection = (input: { about: string; lines: string[] }): string[] => [
  `## ${input.about}`,
  ...input.lines,
  '',
];
const YES_THREE = [
  '- reachable: yes. a deploy ends the process between two writes (cancel.ts:12)',
  '- rational: yes. three deploys a day',
  '- relevant: yes. "its board is free"',
];

/** a reply to each concern, and naught that proves it */
const TAKEN_OF_REPLIES = [
  ...asSection({
    about: 'blocker.1',
    lines: ['[REPAIR] both writes share one transaction'],
  }),
  ...asSection({ about: 'blocker.2', lines: ['[REPAIR] owed'] }),
  ...asSection({ about: 'blocker.3', lines: ['[REFUTE] not in the promise'] }),
  ...asSection({ about: 'blocker.4', lines: ['[REFUTE] not in the promise'] }),
  ...asSection({ about: 'blocker.5', lines: ['[REFUTE] never shared'] }),
].join('\n');
const TAKEN_PROVEN = [
  ...asSection({
    about: 'blocker.1',
    lines: [
      '[REPAIR] both writes share one transaction. the doc now says',
      // a quote with the title of another concern, and a line with a key: neither is an answer
      '```md',
      '## blocker.2',
      '- relevant: no. quoted',
      '```',
      ...YES_THREE,
    ],
  }),
  ...asSection({
    about: 'blocker.2',
    lines: ['[REPAIR] owed, and it can wait', ...YES_THREE, `- later: ${LATER}`],
  }),
  ...asSection({
    about: 'blocker.3',
    lines: ['[REFUTE] the email is not in the promise'],
  }),
  ...asSection({
    about: 'blocker.4',
    lines: [
      '[REPAIR] the old table stays until its copy is checked',
      ...YES_THREE.slice(0, 2),
      '- relevant: no. the promise says naught of the old table',
      '- reckless: yes. once dropped, its bookings are gone',
    ],
  }),
  ...asSection({
    about: 'blocker.5',
    lines: ['[REFUTE] one surfer has a board at a time'],
  }),
].join('\n');

const asFulcrum = (input: {
  revoke: string;
  about: string;
  confidence: string;
  body: string[];
}): string =>
  [
    '---',
    'rework: clean',
    `revoke: ${input.revoke}`,
    `disputes: rules-lane/i1/${input.about}`,
    `confidence: ${input.confidence}`,
    'verdict: null',
    '---',
    '',
    ...input.body,
    '',
  ].join('\n');

const DOCS: Record<string, string> = {
  [LATER]: [
    '---',
    'from: rules-lane/i1/blocker.2',
    'repo: ehmpathy/svc-audit',
    'hazardous: no',
    'pointless: no',
    'bothersome: no',
    'task: null',
    '---',
    '',
    '# the audit uses an old field name',
    '',
  ].join('\n'),
  [RESEED]: [
    '---',
    'from: rules-lane/i1/blocker.3',
    'repo: ehmpathy/svc-notify',
    'task: null',
    '---',
    '',
    '# a lost email is never sent again',
    '',
  ].join('\n'),
  // one percent under sure, beside one at exactly sure: the halt lists the first alone
  [FULCRUM_UNSURE]: asFulcrum({
    revoke: 'two-way',
    about: 'blocker.3',
    confidence: '89%',
    body: [
      '- relevant: no. the promise is "the lesson is off, and its board is free"',
      '- baseless: no. the notifier sends it (notify.ts:12)',
      `- orphaned: no. ${RESEED}`,
    ],
  }),
  [FULCRUM_SURE]: asFulcrum({
    revoke: 'two-way',
    about: 'blocker.5',
    confidence: '90%',
    body: [
      '- reachable: no. one board is reserved to one surfer at a time',
      '- baseless: no. the reserve is keyed by board and slot (reserve.ts:8)',
      '- orphaned: no. none, the rule reads right; the reviewer misread it',
    ],
  }),
};

// a call that cannot be taken back, which a driver may not decide alone
const FULCRUM_ONE_WAY_TEXT = asFulcrum({
  revoke: 'one-way',
  about: 'blocker.4',
  confidence: '60%',
  body: [
    '- relevant: no. the promise says naught of the old table',
    '- baseless: no. the drop is its own command (drop.ts:3)',
    '- orphaned: no. none, the table is ours',
  ],
});

// the same, begun before a fulcrum said at its head whether the call can be taken back
const FULCRUM_NO_REVOKE_TEXT = FULCRUM_ONE_WAY_TEXT.replace(
  'revoke: one-way\n',
  '',
);

// work a driver saw by its own eye, and put off though it is quicker done than explained
const LATER_BY_EYE_TEXT = [
  '---',
  'from: own eye',
  'repo: ehmpathy/svc-lessons',
  'hazardous: no',
  'pointless: yes',
  'bothersome: no',
  'task: null',
  '---',
  '',
  '# the retry backoff is written by hand',
  '',
].join('\n');

describe('driver.route.answer-proven.journey.acceptance', () => {
  given('[case1] a round with five blockers on one lane', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = genTempDirForRhachet({
        slug: 'answer-proven',
        clone: ASSETS_DIR,
      });
      await fs.writeFile(path.join(tempDir, `${STONE}.guard`), GUARD);
      await execAsync('npx rhachet roles link --role driver', {
        cwd: tempDir,
      });
      await execAsync('git checkout -b vlad/test-answer-proven', {
        cwd: tempDir,
      });
      await invokeRouteSkill({
        skill: 'route.bind.set',
        args: { route: '.' },
        cwd: tempDir,
      });
      return { tempDir };
    });
    const asCommand = async (
      args: Record<string, string>,
    ): Promise<{ code: number; stdout: string; stderr: string }> => {
      const result = await invokeRouteSkill({
        skill: 'route.stone.set',
        args: { stone: STONE, route: '.', ...args },
        cwd: scene.tempDir,
      });
      return {
        code: result.code,
        stdout: sanitizeTimeForSnapshot(result.stdout),
        stderr: sanitizeTimeForSnapshot(result.stderr).replace(
          /\b[0-9a-f]{18}\b/g,
          '[HASH]',
        ),
      };
    };
    const asConcede = async (
      args: Record<string, string>,
    ): Promise<{ code: number; stdout: string; stderr: string }> =>
      asCommand({
        as: 'conceded',
        with: 'rules-lane',
        severity: 'better',
        ...args,
      });
    const asDispute = async (args: {
      about: string;
      why: string;
    }): Promise<{ code: number; stdout: string; stderr: string }> =>
      asCommand({ as: 'disputed', with: 'rules-lane', ...args });

    const setDoc = async (docPath: string, text: string): Promise<void> => {
      const docAbs = path.join(scene.tempDir, docPath);
      await fs.mkdir(path.dirname(docAbs), { recursive: true });
      await fs.writeFile(docAbs, text);
    };
    const getAllGivens = async (): Promise<string[]> =>
      (await fs.readdir(path.join(scene.tempDir, '.reviews', 'peer'))).filter(
        (name) => isRouteGuardReviewPeerGivenPath({ pathGiven: name }),
      );
    const setTaken = async (text: string): Promise<void> => {
      const pathGiven = (await getAllGivens())[0]!;
      await setDoc(
        path.join(
          '.reviews',
          'peer',
          getRouteGuardReviewPeerPathTaken({ pathGiven }),
        ),
        text,
      );
    };

    when('[t0] the driver arrives, and concedes by reflex', () => {
      const result = useThen('the round runs, then the concede', async () => {
        await asCommand({ as: 'arrived' });
        return asConcede({ about: 'blocker.1' });
      });

      then('it is refused as a constraint, and prints what to write', () => {
        expect(result.code).toEqual(2);
        // the lane rejected, so what it is owed first is an answer
        expect(result.stderr).toContain(
          'answer rules-lane before you absorb it',
        );
        expect(result.stderr).toContain('## blocker.1');
        for (const key of ['reachable', 'rational', 'relevant'])
          expect(result.stderr).toContain(`- ${key}: <yes or no, and why>`);
      });
      then('the refusal matches the snapshot', () => {
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t0.1] the driver misspells when it will repair', () => {
      const result = useThen('the concede is run', async () =>
        asConcede({ about: 'blocker.1', repair: 'latr' }),
      );
      then('it is refused as a constraint, and names the two words', () => {
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain(
          'invalid --repair: "latr". expected one of: now, later',
        );
      });
      then('the refusal matches the snapshot', () => {
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t0.2] the driver replies to each, and proves none', () => {
      const refusals = useThen('each command is run', async () => {
        await setTaken(TAKEN_OF_REPLIES);
        await setDoc(FULCRUM_ONE_WAY, FULCRUM_ONE_WAY_TEXT);
        await setDoc(FULCRUM_NO_REVOKE, FULCRUM_NO_REVOKE_TEXT);
        return {
          concede: await asConcede({ about: 'blocker.1' }),
          urgentLater: await asConcede({
            about: 'blocker.2',
            severity: 'urgent',
            repair: 'later',
          }),
          disputeOneWay: await asDispute({
            about: 'blocker.4',
            why: FULCRUM_ONE_WAY,
          }),
          disputeNoRevoke: await asDispute({
            about: 'blocker.4',
            why: FULCRUM_NO_REVOKE,
          }),
        };
      });

      then('the concede is refused, and asks each of the three', () => {
        expect(refusals.concede.code).toEqual(2);
        expect(refusals.concede.stderr).toContain(
          'blocker.1 has not been considered in full',
        );
        expect(refusals.concede.stderr).toMatchSnapshot();
      });
      then('an urgent repair put off is refused', () => {
        expect(refusals.urgentLater.code).toEqual(2);
        expect(refusals.urgentLater.stderr).toContain(
          '--repair later is not accepted for --severity urgent',
        );
        expect(refusals.urgentLater.stderr).toMatchSnapshot();
      });
      then('a dispute that cannot be taken back is refused', () => {
        expect(refusals.disputeOneWay.code).toEqual(2);
        expect(refusals.disputeOneWay.stderr).toContain(
          'its fulcrum says the call cannot be taken back',
        );
        expect(refusals.disputeOneWay.stderr).toMatchSnapshot();
      });
      then('a dispute with no revoke is asked if it is reckless', () => {
        expect(refusals.disputeNoRevoke.code).toEqual(2);
        expect(refusals.disputeNoRevoke.stderr).toContain(
          'if you are wrong, is the harm one that cannot be undone?',
        );
        expect(refusals.disputeNoRevoke.stderr).toMatchSnapshot();
      });
    });

    when('[t1] the driver writes each doc, then runs each command', () => {
      const answers = useThen('each is let through', async () => {
        await setTaken(TAKEN_PROVEN);
        for (const [docPath, text] of Object.entries(DOCS))
          await setDoc(docPath, text);

        return {
          now: await asConcede({ about: 'blocker.1' }),
          later: await asConcede({ about: 'blocker.2', repair: 'later' }),
          disputedUnsure: await asDispute({
            about: 'blocker.3',
            why: FULCRUM_UNSURE,
          }),
          // its dispute was refused above, so it is conceded with the line that refusal printed
          reckless: await asConcede({ about: 'blocker.4' }),
          disputedSure: await asDispute({
            about: 'blocker.5',
            why: FULCRUM_SURE,
          }),
          absorbed: await asCommand({ as: 'absorbed', that: 'rules-lane' }),
        };
      });

      then('no command is refused, and none halts for a human', () => {
        for (const answer of Object.values(answers)) {
          expect(answer.stderr).toEqual('');
          expect(answer.code).toEqual(0);
          expect(answer.stdout).not.toContain('halted');
        }
      });
      then('what was put off is asked for no fix', () => {
        expect(answers.later.stdout).toContain(
          'its repair waits in its cascade',
        );
        expect(answers.later.stdout).toContain(`later = ${LATER}`);
        expect(answers.later.stdout).not.toContain('fix');
        expect(answers.later.stdout).toMatchSnapshot();
      });
      then('what is repaired now is asked for its fix', () => {
        expect(answers.now.stdout).toContain('fix, then re-arrive');
        expect(answers.now.stdout).toMatchSnapshot();
      });
      then('what is disputed names its fulcrum', () => {
        expect(answers.disputedUnsure.stdout).toContain(FULCRUM_UNSURE);
        expect(answers.disputedUnsure.stdout).toMatchSnapshot();
      });
      then('the last answer says what the lane owes next', () => {
        expect(answers.disputedSure.stdout).toContain('now absorb rules-lane');
        expect(answers.disputedSure.stdout).toMatchSnapshot();
      });
    });

    when('[t1.1] the driver files work of its own that cannot wait', () => {
      const outcome = useThen('it arrives', async () => {
        await setDoc(LATER_BY_EYE, LATER_BY_EYE_TEXT);
        const givensBefore = await getAllGivens();
        const arrival = await asCommand({ as: 'arrived' });
        return { arrival, givensBefore, givensAfter: await getAllGivens() };
      });

      then('the arrival is refused, and says to repair it now', () => {
        expect(outcome.arrival.code).toEqual(2);
        expect(outcome.arrival.stderr).toContain(
          'CL002-retry-backoff cannot wait: it says pointless: yes',
        );
        expect(outcome.arrival.stderr).toMatchSnapshot();
      });
      then('no review was spent on it', () => {
        expect(outcome.givensBefore).toHaveLength(1);
        expect(outcome.givensAfter).toEqual(outcome.givensBefore);
      });
    });

    when('[t2] the driver repairs, arrives, and meets the approval', () => {
      const halt = useThen('the stone halts for approval', async () => {
        await setDoc(
          LATER_BY_EYE,
          LATER_BY_EYE_TEXT.replace(
            'task: null',
            'task: dropped. repaired in src/feature.ts',
          ),
        );
        await setDoc(
          'src/feature.ts',
          `export const feature = (): string => 'one transaction';\n`,
        );
        const arrival = await asCommand({ as: 'arrived' });
        const drive = await invokeRouteSkill({
          skill: 'route.drive',
          args: {},
          cwd: scene.tempDir,
        });
        return {
          arrival,
          stdout: sanitizeTimeForSnapshot(drive.stdout),
        };
      });

      then('the halt is the approval alone', () => {
        expect(halt.arrival.code).toEqual(2);
        expect(halt.stdout).toContain('halted, human approval required');
      });
      then('both cascades are listed, with kind and repo', () => {
        expect(halt.stdout).toMatch(
          /CL001-audit-field-name\s+later\s+ehmpathy\/svc-audit/,
        );
        expect(halt.stdout).toMatch(
          /CR001-notify-resend\s+reseed\s+ehmpathy\/svc-notify/,
        );
      });
      then('the unsure dispute is listed, with its percent', () => {
        expect(halt.stdout).toMatch(
          /F007-email-not-in-promise\s+89%\s+rules-lane\/i1\/blocker\.3/,
        );
      });
      then('what is dropped, sure, or conceded is left out', () => {
        for (const name of ['CL002', 'F008', 'F009'])
          expect(halt.stdout).not.toContain(name);
      });
      then('the halt matches the snapshot', () => {
        expect(halt.stdout).toMatchSnapshot();
      });
      then('naught was sent: each cascade still says task: null', async () => {
        for (const docPath of [LATER, RESEED])
          expect(
            await fs.readFile(path.join(scene.tempDir, docPath), 'utf-8'),
          ).toEqual(DOCS[docPath]);
      });
    });
  });
});
