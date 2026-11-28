import { ConstraintError } from 'helpful-errors';
import { given, then, when } from 'test-fns';

import { asCliFaultOfError } from '@src/contract/cli/asCliFaultOfError';

import { getOneInstinctBrainStackFault } from './getOneInstinctBrainStackFault';

/**
 * .what = the refusal a caller reads when `instinct.of set --as enabled` meets this fault
 * .why = the cli throws `instinct.of: <fault>` with the hint, and the shared render prints it;
 *        the snap shows the whole frame a consumer meets on the first enable
 */
const asEnableRefusalShown = (input: {
  fault: { fault: string; hint: string } | null;
}): string | null =>
  input.fault
    ? (asCliFaultOfError({
        error: new ConstraintError(`instinct.of: ${input.fault.fault}`, {
          hint: input.fault.hint,
        }),
      })?.stderr ?? null)
    : null;

/**
 * .what = a fake brains module with the given repls, and a haiku tier at the given context
 * .note = a test stub at the package boundary: only each repl's `.slug` and the haiku atom's
 *         context size are read
 */
const genBrains = (input: {
  repls: string[];
  haikuContext: number | null;
}) => ({
  getBrainReplsByAnthropic: () =>
    input.repls.map((slug) => ({ slug })) as never,
  getBrainAtomsByAnthropic: () =>
    (input.haikuContext === null
      ? []
      : [
          {
            slug: 'claude/haiku',
            spec: {
              gain: { size: { context: { tokens: input.haikuContext } } },
            },
          },
        ]) as never,
});

describe('getOneInstinctBrainStackFault', () => {
  given('[case1] the package is absent', () => {
    when('[t0] the stack is checked for a fault', () => {
      then('it names the install', () => {
        const fault = getOneInstinctBrainStackFault(
          { slug: 'claude/code/haiku' },
          { getBrains: () => null },
        );
        expect(fault?.fault).toContain('is not installed');
        expect(fault?.hint).toContain('npm install');
        expect(asEnableRefusalShown({ fault })).toMatchSnapshot(
          'enable refused - the package is absent',
        );
      });
    });
  });

  given('[case2] the package lacks the repl', () => {
    when('[t0] the stack is checked for a fault', () => {
      then('it names the slug', () => {
        const fault = getOneInstinctBrainStackFault(
          { slug: 'claude/code/haiku' },
          { getBrains: () => genBrains({ repls: [], haikuContext: null }) },
        );
        expect(fault?.fault).toContain('claude/code/haiku is not registered');
        expect(asEnableRefusalShown({ fault })).toMatchSnapshot(
          'enable refused - the repl is not registered',
        );
      });
    });
  });

  given('[case3] the package is the unpatched release', () => {
    when('[t0] the stack is checked for a fault', () => {
      then('it names the older haiku the tier binds to', () => {
        const fault = getOneInstinctBrainStackFault(
          { slug: 'claude/code/haiku' },
          {
            getBrains: () =>
              genBrains({
                repls: ['claude/code/haiku'],
                haikuContext: 200_000,
              }),
          },
        );
        expect(fault?.fault).toContain('to an older haiku than the 5.5');
        expect(asEnableRefusalShown({ fault })).toMatchSnapshot(
          'enable refused - the unpatched release',
        );
      });
    });
  });

  given('[case4] the package is current', () => {
    when('[t0] the stack is checked for a fault', () => {
      then('no fault', () => {
        const fault = getOneInstinctBrainStackFault(
          { slug: 'claude/code/haiku' },
          {
            getBrains: () =>
              genBrains({
                repls: ['claude/code/haiku'],
                haikuContext: 1_000_000,
              }),
          },
        );
        expect(fault).toBeNull();
      });
    });
  });
});
