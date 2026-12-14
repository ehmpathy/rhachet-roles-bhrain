import {
  AchieverGoal,
  AchieverGoalStatus,
} from '@src/domain.objects/Achiever/AchieverGoal';

import { asDeferredGoalLines } from './asDeferredGoalLines';

const genGoal = (input: { slug: string; when: string }): AchieverGoal =>
  new AchieverGoal({
    slug: input.slug,
    status: new AchieverGoalStatus({ choice: 'deferred', reason: input.when }),
    source: 'peer:human',
    createdAt: '2026-04-02',
    updatedAt: '2026-04-02',
  });

describe('asDeferredGoalLines', () => {
  test('no deferred goal prints no line', () => {
    expect(asDeferredGoalLines({ goals: [] })).toEqual([]);
  });

  test('each deferred goal names its slug and when it resumes', () => {
    const lines = asDeferredGoalLines({
      goals: [
        genGoal({ slug: 'first', when: 'commander return' }),
        genGoal({ slug: 'second', when: 'after the freeze' }),
      ],
    });
    expect(lines).toEqual([
      '🦉 deferred goals wait for you',
      '',
      '💎 goal.triage.next --when hook.onBoot',
      '   └─ deferred (2)',
      '      ├─ (1)',
      '      │  ├─ slug = first',
      '      │  ├─ why.ask = (no ask)',
      '      │  └─ resumes = commander return',
      '      └─ (2)',
      '         ├─ slug = second',
      '         ├─ why.ask = (no ask)',
      '         └─ resumes = after the freeze',
    ]);
  });
});
