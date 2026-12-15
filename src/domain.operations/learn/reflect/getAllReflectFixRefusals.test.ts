import { given, then, when } from 'test-fns';

import { getAllReflectFixRefusals } from './getAllReflectFixRefusals';
import type { Reflection, ReflectionWide } from './Reflection';

const FIX_SOLID =
  'A send verb precheck that refuses any order whose text cites a live state without a read of that state first.';
const FIXES_PRIOR = [
  'A Stop hook that scans the turn transcript for dispatch verbs that lack a prior read verb, and blocks the stop.',
  'A brief in the director role that names the read-before-order law with the pane read as the worked case.',
  'A checklist line in the cycle report template that asks which claim each order rests on and how it was verified.',
  'A coach drill that replays one past order each cycle and asks the director to name the read that came first.',
];

const genWide = (input: {
  k: number;
  kind: 'solid' | 'fluid';
}): ReflectionWide => ({
  k: input.k,
  fix: FIXES_PRIOR[input.k - 1]!,
  kind: input.kind,
  owner: 'role=director',
  turn: 0,
  at: '2026-11-27',
});

const genReflection = (input: { wides: ReflectionWide[] }): Reflection => ({
  slug: 'read-before-order',
  about: 'an order was sent before the pane was read',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: [],
  wides: input.wides,
  closedAt: null,
});

const NO_WIDES = genReflection({ wides: [] });
// wide 1 solid, wides 2 and 3 fluid: 1 solid with 4 left
const ONE_SOLID_OF_THREE = genReflection({
  wides: [
    genWide({ k: 1, kind: 'solid' }),
    genWide({ k: 2, kind: 'fluid' }),
    genWide({ k: 3, kind: 'fluid' }),
  ],
});
// and wide 4 fluid: 1 solid with 3 left
const ONE_SOLID_OF_FOUR = genReflection({
  wides: [...ONE_SOLID_OF_THREE.wides, genWide({ k: 4, kind: 'fluid' })],
});

const TEST_CASES = [
  {
    description: 'a solid fix that names its change and owner lands',
    given: {
      reflection: NO_WIDES,
      k: 1,
      fix: FIX_SOLID,
      kind: 'solid',
      owner: 'role=director',
    },
    expect: { refusals: [] as string[] },
  },
  {
    description:
      'a kind other than solid or fluid is refused, and names the kinds',
    given: {
      reflection: NO_WIDES,
      k: 1,
      fix: FIX_SOLID,
      kind: 'wet',
      owner: 'role=director',
    },
    expect: { refusals: ["--kind takes solid | fluid, not 'wet'"] },
  },
  {
    description: 'an absent kind is refused',
    given: {
      reflection: NO_WIDES,
      k: 1,
      fix: FIX_SOLID,
      kind: null,
      owner: 'role=director',
    },
    expect: { refusals: ["--kind takes solid | fluid, not ''"] },
  },
  {
    description: 'an owner under 3 chars is refused',
    given: {
      reflection: NO_WIDES,
      k: 1,
      fix: FIX_SOLID,
      kind: 'solid',
      owner: ' ',
    },
    expect: {
      refusals: ['--owner is required: the seat or repo that lands the fix'],
    },
  },
  {
    description: 'a fluid fix that leaves 4 solid within reach lands',
    given: {
      reflection: ONE_SOLID_OF_THREE,
      k: 4,
      fix: FIX_SOLID,
      kind: 'fluid',
      owner: 'role=director',
    },
    expect: { refusals: [] as string[] },
  },
];

describe('getAllReflectFixRefusals', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getAllReflectFixRefusals(thisCase.given)).toEqual(
        thisCase.expect.refusals,
      );
    }),
  );

  given('[case1] a reflection with no wides', () => {
    when('[t0] a thin fix is offered', () => {
      then('it is refused, and names the floor', () => {
        const refusals = getAllReflectFixRefusals({
          reflection: NO_WIDES,
          k: 1,
          fix: 'a short fix',
          kind: 'solid',
          owner: 'role=director',
        });
        expect(refusals).toHaveLength(1);
        expect(refusals[0]).toContain(
          '--fix is thin: it needs 60+ chars and 10+ words',
        );
      });
    });

    when(
      '[t1] a solid fix that reads as a promise held in memory is offered',
      () => {
        then('it is refused', () => {
          const refusals = getAllReflectFixRefusals({
            reflection: NO_WIDES,
            k: 1,
            fix: 'Next time I will check the pane and remember to read it first, every single tick of the loop.',
            kind: 'solid',
            owner: 'role=director',
          });
          expect(refusals).toHaveLength(1);
          expect(refusals[0]).toContain('promise held in memory');
        });
      },
    );

    when('[t2] the same promise words are offered on a fluid fix', () => {
      then('they are not refused as a promise', () => {
        const refusals = getAllReflectFixRefusals({
          reflection: NO_WIDES,
          k: 1,
          fix: 'Next time I will check the pane and remember to read it first, every single tick of the loop.',
          kind: 'fluid',
          owner: 'role=director',
        });
        expect(refusals).toEqual([]);
      });
    });
  });

  given('[case2] a reflection with one solid and two fluid wides', () => {
    when('[t0] a fix that repeats an earlier wide is offered', () => {
      then('it is refused, and names it', () => {
        const refusals = getAllReflectFixRefusals({
          reflection: ONE_SOLID_OF_THREE,
          k: 4,
          fix: FIXES_PRIOR[1]!,
          kind: 'solid',
          owner: 'role=director',
        });
        expect(refusals).toEqual([
          '--fix repeats wide 2: the seven fixes must differ in kind, not in words',
        ]);
      });
    });
  });

  given('[case3] a reflection with one solid and three fluid wides', () => {
    when('[t0] a fluid fix that puts 4 solid out of reach is offered', () => {
      then('it is refused, with the count', () => {
        const refusals = getAllReflectFixRefusals({
          reflection: ONE_SOLID_OF_FOUR,
          k: 5,
          fix: FIX_SOLID,
          kind: 'fluid',
          owner: 'role=director',
        });
        expect(refusals).toHaveLength(1);
        expect(refusals[0]).toContain(
          'only 1 solid after this fix with 2 left',
        );
      });
    });
  });
});
