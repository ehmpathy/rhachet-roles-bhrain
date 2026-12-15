import { given, then, when } from 'test-fns';

import { asLearnerHeaderLines } from './asLearnerHeaderLines';

describe('asLearnerHeaderLines', () => {
  given('[case1] a vibe and a command', () => {
    when('[t0] the header lines are asked for', () => {
      then(
        'the owl and its vibe, a blank, then the scroll and the command',
        () => {
          expect(
            asLearnerHeaderLines({
              vibe: 'so it is',
              command: 'learn.via.walk.hook get',
            }),
          ).toEqual(['🦉 so it is', '', '📜 learn.via.walk.hook get']);
        },
      );
    });
  });
});
