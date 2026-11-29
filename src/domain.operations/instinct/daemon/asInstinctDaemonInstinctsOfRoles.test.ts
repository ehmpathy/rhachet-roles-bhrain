import type { InstinctOfRole } from '../asInstinctsConfig';
import { asInstinctDaemonInstinctsOfRoles } from './asInstinctDaemonInstinctsOfRoles';

/**
 * .what = a declared instinct; only the slug differs between these cases
 */
const asInstinct = (input: { slug: string }): InstinctOfRole => ({
  slug: input.slug,
  purpose: 'question the assumption under the claim',
  filter: 'reply',
  rules: [],
  refs: [],
  cites: [],
  nudge: 'soft',
  requires: null,
  replayRate: null,
});

describe('asInstinctDaemonInstinctsOfRoles', () => {
  test('no role holds an enabled instinct, so none is asked', () => {
    expect(
      asInstinctDaemonInstinctsOfRoles({
        roles: [
          {
            role: 'skeptic',
            roleLink: '.agent/repo=bhrain/role=skeptic',
            plans: { hard: [], soft: [] },
            ownerSlug: null,
          },
        ],
      }),
    ).toEqual([]);
  });

  test('hard instincts lead each role, and only the owner slug owns the records', () => {
    const result = asInstinctDaemonInstinctsOfRoles({
      roles: [
        {
          role: 'skeptic',
          roleLink: '.agent/repo=bhrain/role=skeptic',
          plans: {
            hard: [{ instinct: asInstinct({ slug: 'b-hard' }), nudge: 'hard' }],
            soft: [{ instinct: asInstinct({ slug: 'a-soft' }), nudge: 'soft' }],
          },
          ownerSlug: 'a-soft',
        },
        {
          role: 'learner',
          roleLink: '.agent/repo=bhrain/role=learner',
          plans: {
            hard: [],
            soft: [{ instinct: asInstinct({ slug: 'c-soft' }), nudge: 'soft' }],
          },
          ownerSlug: null,
        },
      ],
    });
    expect(
      result.map(({ role, instinct, nudge, isRecordsOwner }) => ({
        role,
        slug: instinct.slug,
        nudge,
        isRecordsOwner,
      })),
    ).toEqual([
      { role: 'skeptic', slug: 'b-hard', nudge: 'hard', isRecordsOwner: false },
      { role: 'skeptic', slug: 'a-soft', nudge: 'soft', isRecordsOwner: true },
      { role: 'learner', slug: 'c-soft', nudge: 'soft', isRecordsOwner: false },
    ]);
  });
});
