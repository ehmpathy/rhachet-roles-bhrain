import { given, then, when } from 'test-fns';

import { asInstinctClaimMarkerPath } from './asInstinctClaimMarkerPath';

const BASE = { repoRoot: '/repo', transcriptPath: '/home/a/sess-1.jsonl' };

describe('asInstinctClaimMarkerPath', () => {
  given('[case1] one claim in one session', () => {
    when('[t0] its marker path is cast', () => {
      then(
        'it sits under the repo, one dir per session, one file per claim',
        () => {
          const at = asInstinctClaimMarkerPath({
            ...BASE,
            claim: 'the queue is empty',
          });
          expect(at).toMatch(
            /^\/repo\/\.meter\/instinct\.of\.flagged\/[0-9a-f]{16}\/[0-9a-f]{16}$/,
          );
        },
      );
    });
  });

  given('[case2] a requote that differs in case and edge space alone', () => {
    when('[t0] both marker paths are cast', () => {
      then('they are one path: the claim reads as already flagged', () => {
        expect(
          asInstinctClaimMarkerPath({
            ...BASE,
            claim: '  The Queue is EMPTY ',
          }),
        ).toEqual(
          asInstinctClaimMarkerPath({ ...BASE, claim: 'the queue is empty' }),
        );
      });
    });
  });

  given('[case3] one claim in two sessions, or two claims in one', () => {
    when('[t0] the marker paths are cast', () => {
      then(
        'each pair differs: a claim flagged in one session stays open in the next',
        () => {
          const one = asInstinctClaimMarkerPath({ ...BASE, claim: 'a' });
          expect(
            asInstinctClaimMarkerPath({
              ...BASE,
              transcriptPath: '/home/a/sess-2.jsonl',
              claim: 'a',
            }),
          ).not.toEqual(one);
          expect(
            asInstinctClaimMarkerPath({ ...BASE, claim: 'b' }),
          ).not.toEqual(one);
        },
      );
    });
  });

  given('[case4] a claim with quotes and slashes', () => {
    when('[t0] its marker path is cast', () => {
      then('no byte of the claim reaches the path', () => {
        const at = asInstinctClaimMarkerPath({
          ...BASE,
          claim: 'see "../etc/passwd"',
        });
        expect(at).not.toContain('passwd');
        expect(at.split('/').length).toEqual(6);
      });
    });
  });
});
