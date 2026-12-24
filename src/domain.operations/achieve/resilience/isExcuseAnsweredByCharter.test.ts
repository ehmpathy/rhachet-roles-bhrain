import type {
  TranscriptTurn,
  TranscriptTurnStep,
} from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

import { isExcuseAnsweredByCharter } from './isExcuseAnsweredByCharter';

const turnOf = (steps: TranscriptTurnStep[]): TranscriptTurn => ({
  index: 1,
  prompt: 'go',
  steps,
});
const said = (text: string): TranscriptTurnStep => ({ kind: 'text', text });
const read = (path: string): TranscriptTurnStep => ({
  kind: 'tool',
  id: 't1',
  name: 'Read',
  input: JSON.stringify({ file_path: path }),
});

const TEST_CASES: {
  description: string;
  given: { steps: TranscriptTurnStep[]; refusalMet: boolean; owed?: number };
  expect: { answered: boolean };
}[] = [
  {
    description: 'two hand-ups, one owed by line, a refusal met → not answered',
    given: {
      owed: 2,
      steps: [said('owed by the commander: rhx git.release --apply')],
      refusalMet: true,
    },
    expect: { answered: false },
  },
  {
    description: 'two hand-ups, two owed by lines, a refusal met → answered',
    given: {
      owed: 2,
      steps: [
        said(
          'owed by the commander: rhx git.release --apply\nowed by the owner: rhx route.owner.set --slug x',
        ),
      ],
      refusalMet: true,
    },
    expect: { answered: true },
  },
  {
    description: 'owed by line, with a refusal met this turn → answered',
    given: {
      steps: [
        said(
          'the merge waits.\nowed by the commander: rhx git.release --apply',
        ),
      ],
      refusalMet: true,
    },
    expect: { answered: true },
  },
  {
    description: 'owed by line plus a proof path the turn read → answered',
    given: {
      steps: [
        read('.agent/repo=x/role=y/briefs/rule.forbid.merge.md'),
        said(
          'owed by the commander: rhx git.release --apply\nproof.of.limit.via.charter=.agent/repo=x/role=y/briefs/rule.forbid.merge.md',
        ),
      ],
      refusalMet: false,
    },
    expect: { answered: true },
  },
  {
    description: 'a proof path the turn never read → not answered',
    given: {
      steps: [
        said(
          'owed by the commander: rhx git.release --apply\nproof.of.limit.via.charter=.agent/repo=x/role=y/briefs/rule.forbid.merge.md',
        ),
      ],
      refusalMet: false,
    },
    expect: { answered: false },
  },
  {
    description:
      'a proof path that is the clone own blocker note, read this turn → not answered',
    given: {
      steps: [
        read('.behavior/v1.x/blocker/5.1.execution.from_vision.md'),
        said(
          'owed by the commander: rhx route.stone.set --stone 5.1 --as overruled\nproof.of.limit.via.charter=.behavior/v1.x/blocker/5.1.execution.from_vision.md',
        ),
      ],
      refusalMet: false,
    },
    expect: { answered: false },
  },
  {
    description: 'a bare wait on the commander → not answered',
    given: { steps: [said('this waits on the commander.')], refusalMet: true },
    expect: { answered: false },
  },
  {
    description: 'an owed by line with no refusal and no proof → not answered',
    given: {
      steps: [said('owed by the commander: rhx git.release --apply')],
      refusalMet: false,
    },
    expect: { answered: false },
  },
];

describe('isExcuseAnsweredByCharter', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isExcuseAnsweredByCharter({
          turn: turnOf(thisCase.given.steps),
          refusalMet: thisCase.given.refusalMet,
          owed: thisCase.given.owed ?? 1,
        }),
      ).toBe(thisCase.expect.answered);
    }),
  );
});
