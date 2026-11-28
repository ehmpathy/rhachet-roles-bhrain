/**
 * .what = the seconds claude code waits on an instinct's Stop hook before it kills it
 * .why = the one clock every ask bound derives from (`INSTINCT_ASK_TIMEOUT_MS`), and the timeout
 *        each role that declares instincts gives its Stop hook (`ROLE_SKEPTIC`), so a change here
 *        moves all of them, never one
 * .note = past it, claude code kills the hook with a non-2 exit, so the stop passes (a hard
 *         nudge fails open)
 */
export const INSTINCT_HOOK_TIMEOUT_SECONDS = 30;
