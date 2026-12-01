/**
 * .what = is this transcript entry a REAL human utterance?
 * .why = a transcript records four things as `type: "user"`, and only one of them is
 *        a human. a hook's replayed output, a subagent's turn, the compaction summary,
 *        and a tool result each arrive as a user entry, and none is a human who spoke
 *
 * 🟡 the `isMeta` exclusion is the decisive one. a stop-hook's own output is replayed
 *    into the transcript as a meta user turn — so without it a nudge that reads this
 *    predicate would mark the reader warm every time it fired, and then never fire
 *    again. that is a self-silenced loop, and it would look exactly like a throttle that works
 *
 * .note = shared at two callers on purpose: what counts as a human turn is one domain rule;
 *         a second copy would let the token report and the telepath disagree on who spoke
 */

/**
 * .what = the provenance glyphs a machine-said message opens with
 * .why = a `rhx clone say` lands as a plain typed prompt, with no meta flag; so its opener is the
 *        only mark that it was said by a machine. 🗿 opens the route reminder's poke
 *        (`REMINDER_NUDGE_PROSE`) and 🫧 opens an instinct's nudge (`asInstinctNudgeText`). without
 *        this, a nudge opens a new turn, and the real human prompt before it falls out of the window
 */
const PROVENANCE_GLYPHS_OF_MACHINE_SAID = ['🗿', '🫧'];

/**
 * .what = the openers of the harness's own user entries
 * .why = a background task's notice, a local command's echoed output, and an interrupt marker each
 *        land as a plain user entry, yet no human typed them; read as a turn, each would push the
 *        real prompt out of the window
 */
const OPENERS_OF_HARNESS_SAID = [
  '<task-notification>',
  '<local-command-stdout>',
  '<local-command-stderr>',
  '<local-command-caveat>',
  '[Request interrupted',
];

/**
 * .what = the text a user entry opens with: its string content, or its first text block
 */
const asUserEntryTextLead = (content: unknown): string => {
  if (typeof content === 'string') return content.trimStart();
  if (!Array.isArray(content)) return '';
  const block: { type?: unknown; text?: unknown } | undefined = content.find(
    (item: { type?: unknown }) => item?.type === 'text',
  );
  return typeof block?.text === 'string' ? block.text.trimStart() : '';
};

/**
 * .what = whether a user entry was said by a machine, per its provenance opener
 */
const isMachineSaid = (content: unknown): boolean => {
  const lead = asUserEntryTextLead(content);
  return [
    ...PROVENANCE_GLYPHS_OF_MACHINE_SAID,
    ...OPENERS_OF_HARNESS_SAID,
  ].some((opener) => lead.startsWith(opener));
};
export const isHumanTurn = (entry: {
  type?: unknown;
  isMeta?: unknown;
  isSidechain?: unknown;
  isCompactSummary?: unknown;
  message?: { content?: unknown };
}): boolean => {
  if (entry.type !== 'user') return false;

  // a hook's replayed output, a subagent's turn, and the compaction summary each arrive
  // as a user entry and none is a human who spoke
  if (entry.isMeta === true) return false;
  if (entry.isSidechain === true) return false;
  if (entry.isCompactSummary === true) return false;

  // a machine's say (a route poke, an instinct nudge) types into the seat, yet no human spoke
  const content = entry.message?.content;
  if (isMachineSaid(content)) return false;

  // a tool result is the harness that answers the assistant, never a human
  if (typeof content === 'string') return true;
  if (!Array.isArray(content)) return false;
  return !content.some(
    (block: { type?: unknown }) => block?.type === 'tool_result',
  );
};
