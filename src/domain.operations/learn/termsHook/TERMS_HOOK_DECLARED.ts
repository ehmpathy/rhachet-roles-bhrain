/**
 * .what = the legacy Stop hook entry that `learn.terms.hook set on` once wrote into the claude
 *         settings, kept as the matcher every verb uses to find and remove such entries
 * .why = the learner now declares its Stop hook on the role (fulcrum F063), so a settings entry
 *        that runs the term hook would run it twice on the seats that read it; `get` names any
 *        it finds, and every write removes them
 *
 * .note = matched by `fragment`, so an older body or a hand copy is found too
 * .note = why it moved: rhachet >=1.54 reads a role from an author only beside a nonempty
 *         `repo=` segment, so the peer-actor derive dropped this entry for every peer actor; a
 *         `repo=` author is swapped out for the dispatch manifest, which holds only the hooks a
 *         role declares. so the role declares it, and the opt-in became state the hook reads
 */
const ROLE = 'learner';
const ROLE_LINK = `.agent/repo=bhrain/role=${ROLE}`;
const FRAGMENT = 'learn.domain.terms --when hook.onStop';
const AUTHOR = `toggle=learn.terms.hook/role=${ROLE}`;
const COMMAND = `[ ! -e ${ROLE_LINK} ] || ./node_modules/.bin/rhx ${FRAGMENT}`;
const TIMEOUT_SECONDS = 5;

export const TERMS_HOOK_DECLARED = {
  event: 'Stop',
  matcher: '*',
  author: AUTHOR,
  command: COMMAND,
  fragment: FRAGMENT,
  timeoutSeconds: TIMEOUT_SECONDS,

  /**
   * .what = the inner hook object exactly as `set on` writes it
   * .why = the writer spreads it and the state read compares against it whole, so a field
   *        added here reaches both, and `current` can never drift from what was written
   */
  hook: {
    type: 'command',
    command: COMMAND,
    timeout: TIMEOUT_SECONDS,
    author: AUTHOR,
  },
} as const;
