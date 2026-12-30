import { asProofAnswer, PROOF_KEYS_OF_CONCERN } from './asProofAnswer';
import { asProofGapRefusal } from './asProofGapRefusal';

describe('asProofGapRefusal', () => {
  const asGap = (input: {
    values: (string | null)[];
    form: 'head' | 'body';
    also?: string;
  }): string | null =>
    asProofGapRefusal({
      also: input.also ?? null,
      subject: 'blocker.1',
      path: '.reviews/peer/taken.md',
      answers: PROOF_KEYS_OF_CONCERN.map((key, index) =>
        asProofAnswer({ key, value: input.values[index] }),
      ),
      where: 'under `## blocker.1`',
      form: input.form,
    });

  test('naught is asked where each is answered, with its why', () => {
    expect(
      asGap({ values: ['yes. a', 'no. b', 'yes. c'], form: 'body' }),
    ).toEqual(null);
  });

  test('a line at a head owes no why', () => {
    expect(asGap({ values: ['yes', 'no', 'yes'], form: 'head' })).toEqual(null);
  });

  test('each line to write is drawn, and pasted as it is, it answers naught', () => {
    const open: (string | null)[] = [null, null, null];
    const drawn = '<yes or no, and why>';
    for (const key of PROOF_KEYS_OF_CONCERN) {
      expect(asGap({ values: open, form: 'body' })).toContain(
        `─ - ${key}: ${drawn}`,
      );
      expect(asGap({ values: open, form: 'head' })).toContain(
        `─ ${key}: <yes or no>`,
      );
    }
    expect(asGap({ values: [drawn, drawn, drawn], form: 'body' })).toEqual(
      asGap({ values: open, form: 'body' }),
    );
  });

  test('another place that answers is said right ahead of the way out', () => {
    const also = 'a `revoke` at its head answers it too';
    const lines =
      asGap({
        values: ['yes. a', null, 'yes. c'],
        form: 'body',
        also,
      })?.split('\n') ?? [];
    const place = lines.indexOf(`   ├─ ${also}`);
    expect(place).toBeGreaterThan(0);
    expect(lines[place + 1]).toContain('└─ answer each');
  });

  test('where a word reads both ways, the line drawn answers for no one', () => {
    const unclear = ['yes', 'pass', 'yes'];
    expect(asGap({ values: unclear, form: 'head' })).toContain(
      '└─ rational: <yes or no>',
    );
    expect(asGap({ values: unclear, form: 'body' })).toContain(
      '└─ - rational: <yes or no, and why>',
    );
  });

  const REFUSED: {
    description: string;
    values: (string | null)[];
    form: 'head' | 'body';
    headline: string;
  }[] = [
    {
      description: 'each open question is listed at once, with what it asks',
      values: ['yes. a', null, '?'],
      form: 'body',
      headline: 'blocker.1 has not been considered in full',
    },
    {
      description: 'a word that reads both ways is named ahead of an open one',
      values: ['pass. fine', null, 'yes. c'],
      form: 'body',
      headline: 'blocker.1 says pass, which reads both ways',
    },
    {
      description: 'at a head, the way out asks for the word alone',
      values: ['fail', 'no', 'no'],
      form: 'head',
      headline: 'blocker.1 says fail, which reads both ways',
    },
    {
      description: 'an answer with no why is a box ticked',
      values: ['yes. a', 'yes', 'yes. c'],
      form: 'body',
      headline: 'blocker.1 says rational: yes, with no why',
    },
  ];
  REFUSED.forEach((thisCase) =>
    test(thisCase.description, () => {
      const refusal = asGap(thisCase);
      expect(refusal?.split('\n')[0]).toEqual(thisCase.headline);
      expect(refusal).toMatchSnapshot();
    }),
  );
});
