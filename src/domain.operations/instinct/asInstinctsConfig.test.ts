import { getError } from 'test-fns';

import { asInstinctsConfig } from './asInstinctsConfig';

describe('asInstinctsConfig', () => {
  test('parses an entry, with filter reply, refs [], nudge hard, and requires null as defaults', () => {
    const config = asInstinctsConfig({
      raw: [
        'instincts:',
        '  - slug: question-assumptions',
        '    purpose: what here was assumed, unquestioned?',
        '    rules: [briefs/instincts/a.md]',
        '  - slug: question-questions-of-peer',
        '    purpose: what is the purpose of the question?',
        '    filter: exchange',
        '    rules: [briefs/instincts/b.md]',
        '    refs: [briefs/instincts/b.example=*.md]',
        '    nudge: soft',
        '    requires: question',
        "    replay: { rate: 0.92, brain: claude/code/haiku, cases: 26, on: '2026-11-26' }",
      ].join('\n'),
    });
    expect(config.instincts).toEqual([
      {
        slug: 'question-assumptions',
        purpose: 'what here was assumed, unquestioned?',
        filter: 'reply',
        rules: ['briefs/instincts/a.md'],
        refs: [],
        cites: [],
        nudge: 'hard',
        requires: null,
        replayRate: null,
      },
      {
        slug: 'question-questions-of-peer',
        purpose: 'what is the purpose of the question?',
        filter: 'exchange',
        rules: ['briefs/instincts/b.md'],
        refs: ['briefs/instincts/b.example=*.md'],
        cites: [],
        nudge: 'soft',
        requires: 'question',
        replayRate: 0.92,
      },
    ]);
  });

  const FAULTS: { description: string; raw: string; message: string }[] = [
    {
      description: 'an empty list',
      raw: 'instincts: []',
      message: 'instincts.yml declares no instincts',
    },
    {
      description: 'a slug that would escape its state dir',
      raw: 'instincts:\n  - slug: ../a\n    purpose: p\n    rules: [r]',
      message: 'instinct "../a" has a slug that is not kebab-case',
    },
    {
      description: 'an entry with no rules',
      raw: 'instincts:\n  - slug: a\n    purpose: p',
      message: 'instinct "a" lacks a rules list',
    },
    {
      description: 'a filter outside the closed set',
      raw: 'instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n    filter: all',
      message: 'instinct "a" has an unknown filter',
    },
    {
      description: 'a nudge outside the closed set',
      raw: 'instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n    nudge: loud',
      message: 'instinct "a" has an unknown nudge',
    },
    {
      description: 'a requires outside the closed set',
      raw: 'instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n    requires: answer',
      message: 'instinct "a" has an unknown requires',
    },
    {
      description: 'a replay rate outside 0..1',
      raw: 'instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n    replay: { rate: 92 }',
      message: 'instinct "a" has a replay with no rate in 0..1',
    },
    {
      description: 'a replay rate with no provenance',
      raw: 'instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n    replay: { rate: 0.95 }',
      message: 'instinct "a" has a replay rate with no provenance',
    },
    {
      description: 'a replay over zero cases',
      raw: "instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n    replay: { rate: 0.95, brain: b, cases: 0, on: '2026-11-26' }",
      message: 'instinct "a" has a replay rate with no provenance',
    },
    {
      description: 'a slug declared twice',
      raw: 'instincts:\n  - slug: a\n    purpose: p\n    rules: [r]\n  - slug: a\n    purpose: q\n    rules: [r]',
      message: 'instincts.yml declares "a" twice',
    },
    {
      description: 'text that is not yaml',
      raw: 'instincts: [',
      message: 'instincts.yml does not parse as yaml',
    },
  ];
  FAULTS.map((thisCase) =>
    test(`refuses ${thisCase.description}`, async () => {
      const error = await getError(() =>
        asInstinctsConfig({ raw: thisCase.raw }),
      );
      expect(error.message).toContain(thisCase.message);
    }),
  );
});
