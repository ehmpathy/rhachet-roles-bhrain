import { given, then, when } from 'test-fns';

import { asLooklessRetryLine } from '@src/domain.operations/review/asLooklessRetryLine';
import { MARK_OF_ABSENT } from '@src/domain.operations/review/meter/asFigureHuman';

describe('asLooklessRetryLine', () => {
  given('[case1] a lookless answer whose billed count was reported', () => {
    when('[t0] the retry line renders', () => {
      const line = asLooklessRetryLine({
        evidence: {
          provider: 'PrimaLabs',
          generationId: 'gen-abc123',
          tokensOutput: 17,
        },
      });

      then(
        'the line names the fault, the spend, the host, and the retry',
        () => {
          expect(line).toContain('💥 MalfunctionError:');
          expect(line).toContain('(17 output tokens billed,');
          expect(line).toContain('provider PrimaLabs,');
          expect(line).toContain('generation gen-abc123);');
          expect(line).toContain('one retry');
        },
      );

      then('the line matches its snapshot', () => {
        expect(line).toMatchSnapshot();
      });
    });
  });

  given(
    '[case2] a lookless answer that billed exactly one output token',
    () => {
      when('[t0] the retry line renders', () => {
        const line = asLooklessRetryLine({
          evidence: { provider: null, generationId: null, tokensOutput: 1 },
        });

        then('🔴 the noun agrees with the count', () => {
          expect(line).toContain('(1 output token billed,');
        });

        then('the line matches its snapshot', () => {
          expect(line).toMatchSnapshot();
        });
      });
    },
  );

  given('[case3] a lookless answer whose billed count was not reported', () => {
    when('[t0] the retry line renders', () => {
      const line = asLooklessRetryLine({
        evidence: { provider: null, generationId: null, tokensOutput: null },
      });

      then('🔴 the count renders absent, never a bare `?`', () => {
        expect(line).toContain(`(${MARK_OF_ABSENT} output tokens billed,`);
        expect(line).not.toContain('?');
      });

      then('the line matches its snapshot', () => {
        expect(line).toMatchSnapshot();
      });
    });
  });
});
