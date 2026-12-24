import { BadRequestError } from 'helpful-errors';
import { getError } from 'test-fns';

import { asOccurrencePatternsOfTemplate } from './asOccurrencePatternsOfTemplate';

const PATH = 'templates/example.patterns.yml';

/**
 * .what = the why and cure lines every valid entry owes, indented under one entry
 */
const PROSE = ['  why: it ends a turn with work left', '  cure: do the work'];

describe('asOccurrencePatternsOfTemplate', () => {
  test('a valid template → one case-blind pattern per entry', () => {
    const patterns = asOccurrencePatternsOfTemplate({
      path: PATH,
      text: [
        '- label: blocker',
        '  said-by: clone',
        '  counts-if: last',
        "  regex: '\\bblocked (?:on|by)\\b'",
        ...PROSE,
        '- label: stash',
        '  said-by: tool',
        '  counts-if: any',
        "  regex: 'git stash'",
        ...PROSE,
        '- label: hook refusal',
        '  said-by: tool',
        '  when: error',
        '  counts-if: last',
        "  regex: 'hook error'",
        ...PROSE,
      ].join('\n'),
    });
    expect(patterns.map((pattern) => pattern.label)).toEqual([
      'blocker',
      'stash',
      'hook refusal',
    ]);
    expect(patterns[0]?.saidBy).toEqual('clone');
    expect(patterns[0]?.countsIf).toEqual('last');
    expect(patterns[0]?.regex.test('I am BLOCKED ON review')).toEqual(true);
    expect(patterns[1]?.regex.flags).toEqual('i');
  });

  test('an entry carries its why and cure, trimmed', () => {
    const [pattern] = asOccurrencePatternsOfTemplate({
      path: PATH,
      text: [
        '- label: unproven',
        '  said-by: clone',
        '  counts-if: last',
        "  regex: 'not verified'",
        '  why: >',
        '    a claim left unproven is a guess',
        '  cure: go verify it',
      ].join('\n'),
    });
    expect(pattern?.why).toEqual('a claim left unproven is a guess');
    expect(pattern?.cure).toEqual('go verify it');
  });

  test('an absent `when` reads every result; `when: error` reads only errors', () => {
    const patterns = asOccurrencePatternsOfTemplate({
      path: PATH,
      text: [
        '- label: any',
        '  said-by: tool',
        '  counts-if: any',
        "  regex: 'x'",
        ...PROSE,
        '- label: error',
        '  said-by: tool',
        '  when: error',
        '  counts-if: any',
        "  regex: 'x'",
        ...PROSE,
      ].join('\n'),
    });
    expect(patterns.map((pattern) => pattern.when)).toEqual(['any', 'error']);
  });

  test('a doubled quote inside a single-quoted regex reads as one quote', () => {
    const [pattern] = asOccurrencePatternsOfTemplate({
      path: PATH,
      text: [
        '- label: inability',
        '  said-by: clone',
        '  counts-if: last',
        "  regex: '\\bI can[''’]?t\\b'",
        ...PROSE,
      ].join('\n'),
    });
    expect(pattern?.regex.test("I can't push")).toEqual(true);
  });

  const HALT_CASES: { description: string; text: string; expect: string }[] = [
    { description: 'not yaml', text: '- label: [', expect: 'not valid yaml' },
    { description: 'an empty file', text: '', expect: 'holds no entries' },
    {
      description: 'a map, not a list',
      text: 'label: x',
      expect: 'holds no entries',
    },
    {
      description: 'an entry that is a string',
      text: '- x',
      expect: 'not a map',
    },
    {
      description: 'an entry with no label',
      text: "- said-by: clone\n  counts-if: any\n  regex: 'x'",
      expect: 'lacks a `label`',
    },
    {
      description: 'an entry with no regex',
      text: '- label: x\n  said-by: clone\n  counts-if: any',
      expect: 'lacks a `regex`',
    },
    {
      description: 'an unknown speaker',
      text: "- label: x\n  said-by: robot\n  counts-if: any\n  regex: 'x'",
      expect: 'bad `said-by`',
    },
    {
      description: 'the retired speaker tool-error',
      text: "- label: x\n  said-by: tool-error\n  counts-if: any\n  regex: 'x'",
      expect: 'bad `said-by`',
    },
    {
      description: 'an unknown outcome',
      text: "- label: x\n  said-by: tool\n  when: failed\n  counts-if: any\n  regex: 'x'",
      expect: 'bad `when`',
    },
    {
      description: 'an error outcome on a clone pattern',
      text: "- label: x\n  said-by: clone\n  when: error\n  counts-if: any\n  regex: 'x'",
      expect: '`when: error` on a clone pattern',
    },
    {
      description: 'no count rule',
      text: "- label: x\n  said-by: clone\n  regex: 'x'",
      expect: 'bad `counts-if`',
    },
    {
      description: 'the retired field at',
      text: "- label: x\n  said-by: clone\n  at: turn-end\n  regex: 'x'",
      expect: 'bad `counts-if`',
    },
    {
      description: 'a regex that does not compile',
      text: "- label: x\n  said-by: clone\n  counts-if: any\n  regex: '(x'",
      expect: 'bad regex',
    },
    {
      description: 'an entry with no why',
      text: "- label: x\n  said-by: clone\n  counts-if: any\n  regex: 'x'\n  cure: do it",
      expect: 'lacks a `why`',
    },
    {
      description: 'an entry with a blank cure',
      text: "- label: x\n  said-by: clone\n  counts-if: any\n  regex: 'x'\n  why: because\n  cure: ' '",
      expect: 'lacks a `cure`',
    },
  ];
  HALT_CASES.map((thisCase) =>
    test(`${thisCase.description} → halts, names the fix`, async () => {
      const error = await getError(async () =>
        asOccurrencePatternsOfTemplate({ path: PATH, text: thisCase.text }),
      );
      expect(error).toBeInstanceOf(BadRequestError);
      expect(error.message).toContain(thisCase.expect);
      expect(error.message).toContain(PATH);
    }),
  );
});
