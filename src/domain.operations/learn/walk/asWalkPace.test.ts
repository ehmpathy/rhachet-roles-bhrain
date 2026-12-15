import { given, then, when } from 'test-fns';

import { asWalkPace } from './asWalkPace';

describe('asWalkPace', () => {
  given('[case1] hooks on', () => {
    when('[t0] the pace is asked for', () => {
      then('each stop waits for a turn of its own', () => {
        const pace = asWalkPace({ isHooksOn: true });
        expect(pace.overview).toContain('one per turn');
        expect(pace.next).toContain('end this turn');
        expect(pace.owedSuffix).toContain('a turn of its own');
      });
    });
  });

  given('[case2] hooks off', () => {
    when('[t0] the pace is asked for', () => {
      then('no step names a turn edge that no hook will move', () => {
        const pace = asWalkPace({ isHooksOn: false });
        [pace.overview, pace.next, pace.owedSuffix].forEach((text) => {
          expect(text).not.toContain('end this turn');
          expect(text).not.toContain('a turn of its own');
          expect(text).toContain('no turn gate');
        });
      });
    });
  });
});
