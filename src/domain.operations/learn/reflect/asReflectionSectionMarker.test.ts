import { given, then, when } from 'test-fns';

import { asReflectionSectionMarker } from './asReflectionSectionMarker';

// instants are built at run time from a date-only base, so no time of day sits in the source
const asInstant = (input: { day: string; mins: number }): string =>
  new Date(Date.parse(input.day) + input.mins * 60_000).toISOString();
const OPENED_AT = asInstant({ day: '2026-11-27', mins: 554 });

describe('asReflectionSectionMarker', () => {
  given('[case1] a reflection with a slug and an open instant', () => {
    const reflection = { slug: 'read-before-order', openedAt: OPENED_AT };

    when('[t0] the marker is made', () => {
      const marker = asReflectionSectionMarker({ reflection });

      then(
        'the marker is an html comment: the skill, the slug, and an 8-hex digest',
        () => {
          expect(marker).toMatch(
            /^<!-- learn\.via\.reflect:read-before-order:[0-9a-f]{8} -->$/,
          );
        },
      );

      then('the marker carries no date and no time of day', () => {
        expect(marker).not.toContain('2026');
        expect(marker).not.toMatch(/\d{2}:\d{2}/);
      });
    });

    when('[t1] the marker is made twice', () => {
      then(
        'one reflection yields one marker, so a re-run finds the section it wrote',
        () => {
          expect(asReflectionSectionMarker({ reflection })).toEqual(
            asReflectionSectionMarker({ reflection }),
          );
        },
      );
    });
  });

  given('[case2] a slug reused at a new open instant', () => {
    when('[t0] a marker is made for each open', () => {
      then('it yields a new marker, so it never reads as landed', () => {
        const before = asReflectionSectionMarker({
          reflection: { slug: 'read-before-order', openedAt: OPENED_AT },
        });
        const after = asReflectionSectionMarker({
          reflection: {
            slug: 'read-before-order',
            openedAt: asInstant({ day: '2026-11-28', mins: 554 }),
          },
        });
        expect(after).not.toEqual(before);
      });
    });
  });
});
