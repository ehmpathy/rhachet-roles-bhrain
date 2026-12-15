/**
 * .what = the shape a reflection must reach, and the floors each record must clear
 * .why = one source for the cli, the refusals, the hook, and the help, so the numbers a
 *        refusal names are the numbers it enforces
 */
export const REFLECT_RULES = {
  depths: 7,
  wides: 7,
  solidMin: 4,
  stallsMax: 2,
  whyCharsMin: 120,
  whyWordsMin: 15,
  skepCharsMin: 80,
  skepWordsMin: 10,
  fixCharsMin: 60,
  fixWordsMin: 10,
  ownerCharsMin: 3,

  /**
   * .what = the question each depth asks, in order
   * .why = each climbs one cause above the last; depth 7 names the law of the role, so it
   *        must hold for any seat, in any repo, on any day
   */
  questionsOfDepth: [
    'why1, the act: why did you do the act the correction names? name the belief or habit that moved you, not the act itself.',
    'why2, the habit: why did that belief or habit hold in you? which rule, cue, or reward kept it in place?',
    'why3, the formation: why did that habit form? what in your role, your measures, or your tools rewarded it?',
    'why4, the missed signal: why did no signal stop you in the moment? which cue was absent, silent, or ignored?',
    'why5, the absent mechanism: why was no mechanism there to refuse the act or fire an alarm? what would have had to exist?',
    'why6, the feedback loop: why did no earlier correction, review, or measure expose this gap before now?',
    'why7, how the role was built: why was the role built so that this whole chain could run unseen? state it as a law of any seat, in any repo, on any day. name no file, no pr number, no date.',
  ],
} as const;
