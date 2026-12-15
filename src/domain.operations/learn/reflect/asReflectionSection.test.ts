import { asReflectionSection } from './asReflectionSection';
import type { Reflection } from './Reflection';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const asReflection = (input: {
  depthCount: number;
  kinds: ('solid' | 'fluid')[];
}): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: atMins(570),
  openedTurn: 0,
  stalls: 0,
  depths: Array.from({ length: input.depthCount }, (_, index) => ({
    n: index + 1,
    why: `why ${index + 1}`,
    skepticized: `against ${index + 1}`,
    turn: index,
    at: atMins(570),
  })),
  wides: input.kinds.map((kind, index) => ({
    k: index + 1,
    fix: `fix ${index + 1}`,
    kind,
    owner: `seat ${index + 1}`,
    turn: index,
    at: atMins(570),
  })),
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'an empty record renders the header and two bare headings',
    given: {
      reflection: asReflection({ depthCount: 0, kinds: [] }),
      closedOn: '2026-11-28',
    },
    expect: {
      lines: [
        '<!-- learn.via.reflect:demo:563a88cb -->',
        '## reflection: demo',
        '',
        '- about: a correction',
        '- opened: 2026-11-27 · closed: 2026-11-28',
        '',
        '### deep',
        '',
        '### wide',
        '',
      ],
    },
  },
  {
    description: 'depths and wides render in order, dates only',
    given: {
      reflection: asReflection({ depthCount: 2, kinds: ['solid', 'fluid'] }),
      closedOn: '2026-11-28',
    },
    expect: {
      lines: [
        '<!-- learn.via.reflect:demo:563a88cb -->',
        '## reflection: demo',
        '',
        '- about: a correction',
        '- opened: 2026-11-27 · closed: 2026-11-28',
        '',
        '### deep',
        '',
        '#### why1',
        '- why: why 1',
        '- skepticized: against 1',
        '',
        '#### why2',
        '- why: why 2',
        '- skepticized: against 2',
        '',
        '### wide',
        '',
        '#### fix1 · solid · owner: seat 1',
        '- fix: fix 1',
        '',
        '#### fix2 · fluid · owner: seat 2',
        '- fix: fix 2',
        '',
      ],
    },
  },
];

describe('asReflectionSection', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asReflectionSection(thisCase.given);
      expect(output).toEqual(thisCase.expect.lines.join('\n'));
      expect(output).toContain('## reflection: demo');
      expect(output).not.toMatch(/T\d{2}:\d{2}/);
      expect(output).toMatchSnapshot();
    }),
  );
});
