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
const RESEED = '.cascades/CR001-notify-resend.md';
const FULCRUM =
  '.fulcrums/inventory.of=fulcrums.case=F07-email-not-in-promise.md';

/**
 * .what = one round, every answer, through the real cli: three blockers, one conceded and
 *         repaired now, one put off, one disputed, then the approval halt that lists what is owed
 * .why = each check is clamped alone below; this proves they compose. a driver that writes each
 *        doc before it runs each command meets no refusal and calls no human until the approval,
 *        and the human then reads what is left in two short lists
 *
 * .note = the lane raises three blockers while the repair is absent from the artifact, and none
 *         once it is there, so the round ends as a real one does
 */
const GUARD = [
  'artifacts:',
  '  - src/**/*.ts',
  '',
  'reviews:',
  '  peer:',
  '    - slug: rules-lane',
  '      run: if grep -q transaction src/feature.ts; then bash $route/.test/mock-review-lane.sh --blockers 0 --nitpicks 0; else bash $route/.test/mock-review-lane.sh --blockers 3 --nitpicks 0; fi',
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
const TAKEN = [
  ...asSection({
    about: 'blocker.1',
    lines: ['[REPAIR] both writes share one transaction', ...YES_THREE],
  }),
  ...asSection({
    about: 'blocker.2',
    lines: ['[REPAIR] owed, and it can wait', ...YES_THREE, `- later: ${LATER}`],
  }),
  ...asSection({
    about: 'blocker.3',
    lines: ['[REFUTE] the email is not in the promise'],
  }),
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
  [FULCRUM]: [
    '---',
    'rework: clean',
    'revoke: two-way',
    'disputes: rules-lane/i1/blocker.3',
    'confidence: 70%',
    'verdict: null',
    '---',
    '',
    '- relevant: no. the promise is "the lesson is off, and its board is free"',
    '- baseless: no. the notifier sends it (notify.ts:12)',
    `- orphaned: no. ${RESEED}`,
    '',
  ].join('\n'),
};

describe('driver.route.answer-proven.journey.acceptance', () => {
  given('[case1] a round with three blockers on one lane', () => {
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
        stderr: sanitizeTimeForSnapshot(result.stderr),
      };
    };

    when('[t0] the driver arrives, and concedes by reflex', () => {
      const result = useThen('the round runs, then the concede', async () => {
        await asCommand({ as: 'arrived' });
        return asCommand({
          as: 'conceded',
          with: 'rules-lane',
          about: 'blocker.1',
          severity: 'better',
        });
      });

      then('it is refused as a constraint, and prints what to write', () => {
        expect(result.code).toEqual(2);
        // the lane rejected, so what it is owed first is an answer
        expect(result.stderr).toContain(
          'answer rules-lane before you absorb it',
        );
        expect(result.stderr).toContain('## blocker.1');
        expect(result.stderr).toContain('- reachable: …');
      });
      then('the refusal matches the snapshot', () => {
        expect(result.stderr.replace(/\b[0-9a-f]{18}\b/g, '[HASH]')).toMatchSnapshot();
      });
    });

    when('[t0.1] the driver misspells when it will repair', () => {
      const result = useThen('the concede is run', async () =>
        asCommand({
          as: 'conceded',
          with: 'rules-lane',
          about: 'blocker.1',
          severity: 'better',
          repair: 'latr',
        }),
      );
      then('it is refused as a constraint, and names the two words', () => {
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain(
          'invalid --repair: "latr". expected one of: now, later',
        );
      });
    });

    when('[t1] the driver writes each doc, then runs each command', () => {
      const answers = useThen('each is let through', async () => {
        const peerDir = path.join(scene.tempDir, '.reviews', 'peer');
        const given = (await fs.readdir(peerDir)).find((name) =>
          isRouteGuardReviewPeerGivenPath({ pathGiven: name }),
        )!;
        await fs.writeFile(
          path.join(
            peerDir,
            getRouteGuardReviewPeerPathTaken({ pathGiven: given }),
          ),
          TAKEN,
        );
        for (const [docPath, text] of Object.entries(DOCS)) {
          const docAbs = path.join(scene.tempDir, docPath);
          await fs.mkdir(path.dirname(docAbs), { recursive: true });
          await fs.writeFile(docAbs, text);
        }

        const conceded = { as: 'conceded', with: 'rules-lane' };
        return {
          now: await asCommand({
            ...conceded,
            about: 'blocker.1',
            severity: 'better',
          }),
          later: await asCommand({
            ...conceded,
            about: 'blocker.2',
            severity: 'better',
            repair: 'later',
          }),
          disputed: await asCommand({
            as: 'disputed',
            with: 'rules-lane',
            about: 'blocker.3',
            why: FULCRUM,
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
    });

    when('[t2] the driver repairs, arrives, and meets the approval', () => {
      const halt = useThen('the stone halts for approval', async () => {
        await fs.writeFile(
          path.join(scene.tempDir, 'src', 'feature.ts'),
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
        expect(halt.arrival.code).not.toEqual(0);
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
          /F07-email-not-in-promise\s+70%\s+rules-lane\/i1\/blocker\.3/,
        );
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
