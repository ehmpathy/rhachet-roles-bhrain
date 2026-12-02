/**
 * .what = is this prompt a nudge a tool typed into the session, not a human's words?
 * .why = a daemon or hook nudge (`🦉 goal.tree: …`, `🗿 you can do it! …`) arrives as a
 *        plain prompt with no meta mark; it opens with a role glyph, where a human's prompt
 *        opens with a word. a reply cross that reads a nudge as a human grades the template
 *        against a tool's text
 */
export const isPromptOfNudge = (input: { prompt: string }): boolean =>
  /^\s*\p{Extended_Pictographic}/u.test(input.prompt);
