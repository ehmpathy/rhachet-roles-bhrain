import { given, then, when } from 'test-fns';

import { asWalkSectionMarker } from './asWalkSectionMarker';

const OPENED_AT = '2026-11-27T09:14:00.000Z';

describe('asWalkSectionMarker', () => {
  given('[case1] a walk with an id and an open instant', () => {
    const walk = { id: 'v2026_11_27.1', openedAt: OPENED_AT };

    when('[t0] the marker is made', () => {
      const marker = asWalkSectionMarker({ walk });

      then(
        'the marker is an html comment: the skill, the walk id, and an 8-hex digest',
        () => {
          expect(marker).toMatch(
            /^<!-- learn\.via\.walk:v2026_11_27\.1:[0-9a-f]{8} -->$/,
          );
        },
      );

      then('the marker carries no time of day', () => {
        expect(marker).not.toMatch(/\d{2}:\d{2}/);
      });
    });

    when('[t1] the marker is made twice', () => {
      then(
        'one walk yields one marker, so a re-run finds the section it wrote',
        () => {
          expect(asWalkSectionMarker({ walk })).toEqual(
            asWalkSectionMarker({ walk }),
          );
        },
      );
    });
  });

  given('[case2] two trees whose walks share an id on one day', () => {
    when('[t0] a marker is made for each', () => {
      then('they yield two markers', () => {
        const treeA = asWalkSectionMarker({
          walk: { id: 'v2026_11_27.1', openedAt: OPENED_AT },
        });
        const treeB = asWalkSectionMarker({
          walk: { id: 'v2026_11_27.1', openedAt: '2026-11-27T15:02:00.000Z' },
        });
        expect(treeB).not.toEqual(treeA);
      });
    });
  });
});
