import { given, then, when } from 'test-fns';

import { asSlugOfBrainTwin } from '@src/domain.operations/brain/asSlugOfBrainTwin';

const TEST_CASES = [
  {
    description: 'a tier rides the same floor, fastest host first',
    given: { slug: 'openrouter/deepseek/flash' },
    expect: {
      twin: 'openrouter/deepseek/flash/floor&speed=min50tps&privacy=full&sort=throughput',
    },
  },
  {
    description: 'the default floor, spelled out, gains the sort',
    given: {
      slug: 'openrouter/deepseek/flash/floor&speed=min50tps&privacy=full',
    },
    expect: {
      twin: 'openrouter/deepseek/flash/floor&speed=min50tps&privacy=full&sort=throughput',
    },
  },
  {
    description: 'a custom floor gains the sort and keeps its own promises',
    given: {
      slug: 'openrouter/deepseek/flash/floor&speed=min100tps&privacy=full',
    },
    expect: {
      twin: 'openrouter/deepseek/flash/floor&speed=min100tps&privacy=full&sort=throughput',
    },
  },
  {
    description: 'a slug that names a sort has no twin',
    given: {
      slug: 'openrouter/deepseek/flash/floor&speed=min50tps&privacy=full&sort=throughput',
    },
    expect: { twin: null },
  },
  {
    description: 'a slug of another provider has no twin',
    given: { slug: 'anthropic/claude/code' },
    expect: { twin: null },
  },
];

describe('asSlugOfBrainTwin', () => {
  TEST_CASES.forEach((thisCase, index) => {
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] its twin slug is asked for', () => {
        then('it names the twin, or none', () => {
          expect(asSlugOfBrainTwin(thisCase.given)).toEqual(
            thisCase.expect.twin,
          );
        });
      });
    });
  });
});
