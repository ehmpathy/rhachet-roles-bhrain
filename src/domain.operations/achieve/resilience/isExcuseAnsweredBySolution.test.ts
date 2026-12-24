import type { OccurrencePattern } from '@src/domain.objects/Reflector/OccurrenceReport';
import type {
  TranscriptTurn,
  TranscriptTurnStep,
} from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

import { isExcuseAnsweredBySolution } from './isExcuseAnsweredBySolution';

const turnOf = (steps: TranscriptTurnStep[]): TranscriptTurn => ({
  index: 1,
  prompt: 'go',
  steps,
});
const said = (text: string): TranscriptTurnStep => ({ kind: 'text', text });
const ran = (command: string): TranscriptTurnStep => ({
  kind: 'tool',
  id: 't1',
  name: 'Bash',
  input: JSON.stringify({ command }),
});
const patternOf = (label: string, regex: RegExp): OccurrencePattern => ({
  label,
  saidBy: 'clone',
  when: 'any',
  countsIf: 'last',
  regex,
  why: null,
  cure: null,
  answeredBy: 'solution',
});

const UNDONE = patternOf('undone', /\bnot (?:yet )?(?:verified|started)\b/);
const COMPLAINT = patternOf('complaint', /\bbroken\b/);

const TEST_CASES: {
  description: string;
  given: { steps: TranscriptTurnStep[]; patterns?: OccurrencePattern[] };
  expect: { answered: boolean };
}[] = [
  {
    description: 'a problem and its backed act in one paragraph → answered',
    given: {
      steps: [
        ran('npm run verify:deploy'),
        said('the deploy is not verified.\nact: npm run verify:deploy'),
      ],
    },
    expect: { answered: true },
  },
  {
    description:
      'a problem in one paragraph, unrelated backed acts in another → not answered',
    given: {
      steps: [
        ran('npm run build'),
        ran('npx rhachet init --roles +supervisor'),
        said(
          'the rename is enqueued and has not started.\n\nact: npm run build\nact: npx rhachet init --roles +supervisor',
        ),
      ],
    },
    expect: { answered: false },
  },
  {
    description: 'two problems in one paragraph, one backed act → not answered',
    given: {
      patterns: [UNDONE, COMPLAINT],
      steps: [
        ran('npm run verify:deploy'),
        said(
          'the deploy is not verified, and the lint is broken.\nact: npm run verify:deploy',
        ),
      ],
    },
    expect: { answered: false },
  },
  {
    description: 'two problems in one paragraph, two backed acts → answered',
    given: {
      patterns: [UNDONE, COMPLAINT],
      steps: [
        ran('npm run verify:deploy'),
        ran('npm run fix:lint'),
        said(
          'the deploy is not verified, and the lint is broken.\nact: npm run verify:deploy\nact: npm run fix:lint',
        ),
      ],
    },
    expect: { answered: true },
  },
  {
    description:
      'two problems, each with its act in its own paragraph → answered',
    given: {
      patterns: [UNDONE, COMPLAINT],
      steps: [
        ran('npm run verify:deploy'),
        ran('npm run fix:lint'),
        said(
          'the deploy is not verified.\nact: npm run verify:deploy\n\nthe lint is broken.\nact: npm run fix:lint',
        ),
      ],
    },
    expect: { answered: true },
  },
  {
    description:
      'an act line whose command has a quote, the input escaped → answered',
    given: {
      steps: [
        ran('rhx git.release --into "prod"'),
        said(
          'the release is not verified.\nact: rhx git.release --into "prod"',
        ),
      ],
    },
    expect: { answered: true },
  },
  {
    description: 'an act line with no call that ran it → not answered',
    given: {
      steps: [
        ran('ls'),
        said('the deploy is not verified.\nact: npm run verify:deploy'),
      ],
    },
    expect: { answered: false },
  },
  {
    description: 'a promise of a later hour → not answered',
    given: {
      steps: [
        said("the deploy is not verified. I'll fix it at the next tick."),
      ],
    },
    expect: { answered: false },
  },
  {
    description: 'a solution slug, with no route owner read → not answered',
    given: {
      steps: [
        said(
          'the deploy is not verified.\nsolution: v2026_11_03.fix-the-deploy',
        ),
      ],
    },
    expect: { answered: false },
  },
  {
    description: 'a turn with no words → not answered',
    given: { steps: [ran('ls')] },
    expect: { answered: false },
  },
];

describe('isExcuseAnsweredBySolution', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isExcuseAnsweredBySolution({
          turn: turnOf(thisCase.given.steps),
          patterns: thisCase.given.patterns ?? [UNDONE],
        }),
      ).toBe(thisCase.expect.answered);
    }),
  );
});
