import type { ClaudeHookOfRepo } from './ClaudeSettingsOfRepo';

/**
 * .what = one settings hook entry a toggle owns: where it sits, what it runs, and the mark
 *         every verb matches it by
 * .why = the toggle machinery is the same for every skill that writes one hook entry; only
 *        this declaration differs, so each skill passes its own and the machinery stays one
 *
 * .note = `fragment` is the ownership marker: any inner hook whose command holds it counts as
 *         this entry, whoever wrote it, so `off` leaves no stop that runs it
 * .note = `hook` is the inner object exactly as `on` writes it; the state read compares a found
 *         entry against it whole, so `current` can never drift from what was written
 */
export type ClaudeHookDeclared = {
  event: string;
  matcher: string;
  author: string;
  command: string;
  fragment: string;
  timeoutSeconds: number;
  hook: ClaudeHookOfRepo;
};
