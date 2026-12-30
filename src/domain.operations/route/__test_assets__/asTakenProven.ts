/**
 * .what = the text of a `.taken` that proves each concern a lane could raise: a section per
 *         concern, each of its three questions answered `yes`, with a why
 * .why = a concession is refused where its concern is not proven, so a test of any LATER beat
 *        (the tally, the budget, the next round) must first answer as a driver does
 *
 * .note = pure text, so the src suites and the blackbox suites share this one copy
 * .note = it answers more concerns than a lane raises, so a caller need not count them; a section
 *         for a concern never raised is read by no one
 */
export const asTakenProven = (input?: { reply?: string }): string =>
  [
    input?.reply ?? '[REPAIR] answered — the repair is in the artifact',
    ...(['blocker', 'nitpick'] as const).flatMap((kind) =>
      ORDINALS.flatMap((ordinal) => [
        '',
        `## ${kind}.${ordinal}`,
        '- reachable: yes. every run of the stone meets it',
        '- rational: yes. it occurred in this very round',
        '- relevant: yes. the stone promises an artifact with none',
      ]),
    ),
    '',
  ].join('\n');

/**
 * .what = the ordinals answered, per kind
 * .why = past the most any fixture lane raises
 */
const ORDINALS = Array.from({ length: 20 }, (_, index) => index + 1);
