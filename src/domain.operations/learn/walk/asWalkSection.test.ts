import { asWalkSection } from './asWalkSection';
import type { Walk } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-24') + mins * 60_000 + 123).toJSON();

const asWalk = (input: { learnSay: string }): Walk => ({
  id: 'v2026_11_24.1',
  openedAt: atMins(555),
  openedTurn: 0,
  lastPromptedAt: atMins(555),
  stalls: 0,
  stops: [
    {
      key: 'daydream',
      say: 'a world where every lesson lands',
      turn: 0,
      at: atMins(555),
    },
    {
      key: 'learn',
      say: input.learnSay,
      turn: 1,
      at: atMins(560),
    },
  ],
  captured: null,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'a learn stop renders as tagged items; other stops render raw',
    given: {
      walk: asWalk({
        learnSay: 'prevent: a skipped check; protect: the daily review',
      }),
      closedOn: '2026-11-25',
      captured: null,
    },
    expect: {
      lines: [
        '<!-- learn.via.walk:v2026_11_24.1:1ce9ae12 -->',
        '## walk: v2026_11_24.1',
        '',
        '- opened: 2026-11-24 · closed: 2026-11-25',
        '',
        '### daydream',
        'a world where every lesson lands',
        '',
        '### learn',
        '- prevent: a skipped check',
        '- protect: the daily review',
        '',
      ],
    },
  },
  {
    description: 'a captured note adds a captured line after the dates',
    given: {
      walk: asWalk({ learnSay: 'protect: the daily review' }),
      closedOn: '2026-11-25',
      captured: 'one goal set',
    },
    expect: {
      lines: [
        '<!-- learn.via.walk:v2026_11_24.1:1ce9ae12 -->',
        '## walk: v2026_11_24.1',
        '',
        '- opened: 2026-11-24 · closed: 2026-11-25',
        '- captured: one goal set',
        '',
        '### daydream',
        'a world where every lesson lands',
        '',
        '### learn',
        '- protect: the daily review',
        '',
      ],
    },
  },
  {
    description: 'untagged learn text is dropped from the section',
    given: {
      walk: asWalk({ learnSay: 'a loose note\nprotect: the daily review' }),
      closedOn: '2026-11-25',
      captured: '',
    },
    expect: {
      lines: [
        '<!-- learn.via.walk:v2026_11_24.1:1ce9ae12 -->',
        '## walk: v2026_11_24.1',
        '',
        '- opened: 2026-11-24 · closed: 2026-11-25',
        '',
        '### daydream',
        'a world where every lesson lands',
        '',
        '### learn',
        '- protect: the daily review',
        '',
      ],
    },
  },
];

describe('asWalkSection', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asWalkSection(thisCase.given);
      expect(output).toEqual(thisCase.expect.lines.join('\n'));
      expect(output).toContain('## walk: v2026_11_24.1');
      expect(output).toMatchSnapshot();
    }),
  );
});
