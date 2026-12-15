import { given, then, when } from 'test-fns';

import { asReflectionOwedStep } from './asReflectionOwedStep';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection, ReflectionDepth, ReflectionWide } from './Reflection';

const asDepths = (count: number): ReflectionDepth[] =>
  Array.from({ length: count }, (_, index) => ({
    n: index + 1,
    why: `why ${index + 1}`,
    skepticized: `against ${index + 1}`,
    turn: index,
    at: '2026-11-27',
  }));

const asWides = (input: { solid: number; fluid: number }): ReflectionWide[] =>
  [
    ...Array.from({ length: input.solid }, () => 'solid' as const),
    ...Array.from({ length: input.fluid }, () => 'fluid' as const),
  ].map((kind, index) => ({
    k: index + 1,
    fix: `fix ${index + 1}`,
    kind,
    owner: 'learner',
    turn: index,
    at: '2026-11-27',
  }));

const asReflection = (input: {
  depths: ReflectionDepth[];
  wides: ReflectionWide[];
  file?: string | null;
  closedAt?: string | null;
}): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: input.file ?? null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: input.depths,
  wides: input.wides,
  closedAt: input.closedAt ?? null,
});

const TEST_CASES = [
  {
    description: 'no depth yet: depth 1 owed, no prior',
    given: { depths: asDepths(0), wides: asWides({ solid: 0, fluid: 0 }) },
    expect: {
      step: 'depth 1',
      question: REFLECT_RULES.questionsOfDepth[0],
      prior: [],
      cmdHas: '--depth 1',
    },
  },
  {
    description: 'three depths: depth 4 owed, prior names depth 3',
    given: { depths: asDepths(3), wides: asWides({ solid: 0, fluid: 0 }) },
    expect: {
      step: 'depth 4',
      question: REFLECT_RULES.questionsOfDepth[3],
      prior: [
        'depth 3 answered: why 3',
        'climb one cause above the depth 3 answer.',
      ],
      cmdHas: '--depth 4',
    },
  },
  {
    description: 'seven depths, no wide: wide 1 owed, solid need is four',
    given: { depths: asDepths(7), wides: asWides({ solid: 0, fluid: 0 }) },
    expect: {
      step: 'wide 1',
      questionHas:
        '4 more solid needed of the 7 left (4+ solid, since a mechanism holds where a reminder fades).',
      prior: [],
      cmdHas: '--wide 1',
    },
  },
  {
    description:
      'seven depths, two solid and one fluid: wide 4 owed, prior lists each',
    given: { depths: asDepths(7), wides: asWides({ solid: 2, fluid: 1 }) },
    expect: {
      step: 'wide 4',
      questionHas: '2 more solid needed of the 4 left (4+ solid',
      prior: [
        'wide 1 (solid): fix 1',
        'wide 2 (solid): fix 2',
        'wide 3 (fluid): fix 3',
      ],
      cmdHas: '--wide 4',
    },
  },
  {
    description:
      'seven depths, four solid and one fluid: the solid floor is met',
    given: { depths: asDepths(7), wides: asWides({ solid: 4, fluid: 1 }) },
    expect: {
      step: 'wide 6',
      questionHas: 'the solid floor is met.',
      prior: [
        'wide 1 (solid): fix 1',
        'wide 2 (solid): fix 2',
        'wide 3 (solid): fix 3',
        'wide 4 (solid): fix 4',
        'wide 5 (fluid): fix 5',
      ],
      cmdHas: '--wide 6',
    },
  },
  {
    description: 'whole with no file named: close owed, cmd asks for the file',
    given: { depths: asDepths(7), wides: asWides({ solid: 4, fluid: 3 }) },
    expect: {
      step: 'close',
      questionHas: 'the reflection is whole.',
      prior: [],
      cmdHas:
        "rhx learn.via.reflect close --slug demo --file '<reflection md>'",
    },
  },
  {
    description: 'whole with a file named: close owed, cmd omits the file',
    given: {
      depths: asDepths(7),
      wides: asWides({ solid: 4, fluid: 3 }),
      file: 'a.md',
    },
    expect: {
      step: 'close',
      questionHas: 'the reflection is whole.',
      prior: [],
      cmdEquals: 'rhx learn.via.reflect close --slug demo',
    },
  },
] as {
  description: string;
  given: Parameters<typeof asReflection>[0];
  expect: {
    step: string;
    question?: string;
    questionHas?: string;
    prior: string[];
    cmdHas?: string;
    cmdEquals?: string;
  };
}[];

describe('asReflectionOwedStep', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asReflectionOwedStep({
        reflection: asReflection(thisCase.given),
      })!;
      expect(output.step).toEqual(thisCase.expect.step);
      expect(output.prior).toEqual(thisCase.expect.prior);
      if (thisCase.expect.question)
        expect(output.question).toEqual(thisCase.expect.question);
      if (thisCase.expect.questionHas)
        expect(output.question).toContain(thisCase.expect.questionHas);
      if (thisCase.expect.cmdHas)
        expect(output.cmd).toContain(thisCase.expect.cmdHas);
      if (thisCase.expect.cmdEquals)
        expect(output.cmd).toEqual(thisCase.expect.cmdEquals);
    }),
  );

  given('[case1] a closed reflection with short depths', () => {
    const reflection = asReflection({
      depths: asDepths(2),
      wides: [],
      closedAt: '2026-11-27',
    });

    when('[t0] the owed step is asked for', () => {
      then('it owes naught, even when depths are short', () => {
        expect(asReflectionOwedStep({ reflection })).toEqual(null);
      });
    });
  });
});
