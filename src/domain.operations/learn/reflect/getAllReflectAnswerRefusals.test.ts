import { given, then, when } from 'test-fns';

import { getAllReflectAnswerRefusals } from './getAllReflectAnswerRefusals';
import type { Reflection } from './Reflection';

const WHY_1 =
  'I sent the order before I read the pane because the cycle prompt cast the tick as a sweep to finish, so speed felt like the duty.';
const SKEP_1 =
  'Strongest case against: the prompt may truly have ordered speed. Revision: the order never forbade a read, so the habit still stands.';
const WHY_BUILDS =
  'That cast held because my boot lists acts to run each tick yet carries no refusal that fires when an act lacks evidence first.';
const WHY_SIDEWAYS =
  'Tea leaves settle slowly inside quiet ponds whenever autumn winds drop beneath tall cedars, so herons find calm water at dusk.';
const SKEP_2 =
  'Strongest case against: an absent refusal is a tool gap rather than a flaw of my cue order. Revision: both hold, and I control one.';

const genReflection = (input: {
  depths: Reflection['depths'];
}): Reflection => ({
  slug: 'read-before-order',
  about: 'an order was sent before the pane was read',
  file: null,
  openedAt: '2026-11-25',
  openedTurn: 0,
  stalls: 0,
  depths: input.depths,
  wides: [],
  closedAt: null,
});

describe('getAllReflectAnswerRefusals', () => {
  given('[case1] a reflection with depth 1 recorded', () => {
    const reflection = genReflection({
      depths: [
        { n: 1, why: WHY_1, skepticized: SKEP_1, turn: 0, at: '2026-11-25' },
      ],
    });

    when('[t0] depth 2 shares a cause word with depth 1', () => {
      then('it lands: no refusal', () => {
        const refusals = getAllReflectAnswerRefusals({
          reflection,
          n: 2,
          why: WHY_BUILDS,
          skepticized: SKEP_2,
        });
        expect(refusals).toEqual([]);
      });
    });

    when('[t1] depth 2 shares no cause word with depth 1', () => {
      then('it is refused as sideways, and the refusal names depth 1', () => {
        const refusals = getAllReflectAnswerRefusals({
          reflection,
          n: 2,
          why: WHY_SIDEWAYS,
          skepticized: SKEP_2,
        });
        expect(refusals).toHaveLength(1);
        expect(refusals[0]).toContain('depth 2 goes sideways');
        expect(refusals[0]).toContain("depth 1's why or skepticized revision");
      });
    });

    when(
      '[t2] depth 2 shares a word only with depth 1 skepticized revision',
      () => {
        then('it lands: the revision counts as the last answer too', () => {
          const refusals = getAllReflectAnswerRefusals({
            reflection,
            n: 2,
            why: 'The habit formed under measures that count rows touched, never claims checked, which rewards the quick mover.',
            skepticized: SKEP_2,
          });
          expect(
            refusals.some((refusal) => refusal.includes('sideways')),
          ).toEqual(false);
        });
      },
    );
  });

  given('[case2] a reflection with no depth recorded', () => {
    const reflection = genReflection({ depths: [] });

    when('[t0] depth 1 is set', () => {
      then('the sideways law has no prior answer, so it does not fire', () => {
        const refusals = getAllReflectAnswerRefusals({
          reflection,
          n: 1,
          why: WHY_SIDEWAYS,
          skepticized: SKEP_2,
        });
        expect(refusals).toEqual([]);
      });
    });
  });
});
