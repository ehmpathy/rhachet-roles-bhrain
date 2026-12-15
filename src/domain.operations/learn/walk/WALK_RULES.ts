/**
 * .what = the five stops of a walk, and the floors each record must clear
 * .why = one source for the cli, the refusals, the hooks, and the help, so the numbers a
 *        refusal names are the numbers it enforces
 */
export const WALK_RULES = {
  stallsMax: 2,
  sayCharsMin: 80,
  sayWordsMin: 12,
  itemCharsMin: 20,
  everyMinsDefault: 180,
  idleMinsDefault: 10,

  /**
   * .what = the stops, in order, each with the question it asks
   * .why = each looks from a new place: past the queue, into the self, back at what happened,
   *        out to the forest, in to one leaf
   */
  stops: [
    {
      key: 'daydream',
      title: 'daydream',
      question:
        "daydream: past today's queue, what would you like to see in the world? picture it whole: what exists, who it serves, what is gone. no row, no tool, no deadline.",
    },
    {
      key: 'feel',
      title: 'feel',
      question:
        'feel: what do you notice in yourself right now? where does your attention pull, what feels heavy, off, or alive? name the sense and where it sits, before you explain it.',
    },
    {
      key: 'learn',
      title: 'learn',
      question:
        'learn: what happened since the last walk that you can learn from? one item per line, each tagged: `prevent: <a defect to stop from a repeat>` or `protect: <what worked, to keep>`.',
    },
    {
      key: 'zoomout',
      title: 'zoom out',
      question:
        'zoom out: the big picture. the shape across seats and days: the forest, not the rows. what pattern do the trees make that no single row shows?',
    },
    {
      key: 'zoomin',
      title: 'zoom in',
      question:
        'zoom in: pick one leaf (a file, a row, a word) out of curiosity, one you had no reason to open. what is in it, and what flows out of it?',
    },
  ],

  /**
   * .what = how to capture each insight a walk turns up that names an act
   * .why = a walk owes no other deliverable; an insight left in the journal alone is lost
   */
  capture: [
    'capture each insight that names an act (a walk owes no other deliverable)',
    "  an objective → a goal: rhx goal.memory.set --slug <s> --why.ask '<your words>' --what.outcome '<the end state>' --how.gate '<the check>' (its --help names every field)",
    '  a lesson     → a brief in the role whose reader needs it: .agent/repo=.this/role=<role>/briefs/rule.<always|forbid|require>.<topic>.md',
    '  a followup   → a dream: .dream/v<date>.<kind>.<slug>.md, linked from the route: rhx symlink --at <route>/dreams/v<date>.<kind>.<slug>.md --to .dream/v<date>.<kind>.<slug>.md --mode relative --idem findsert',
  ],
} as const;

export type WalkStopKey = (typeof WALK_RULES.stops)[number]['key'];
