/**
 * .what = whether a prompt is a notice the harness wrote, not words the human typed
 * .why = a background task notice reaches the talk hook as a prompt; it carries no order, so
 *        an ask logged from it is a debt no one owes
 */
export const isPromptOfHarness = (input: { prompt: string }): boolean =>
  /^\s*<task-notification>/.test(input.prompt);
