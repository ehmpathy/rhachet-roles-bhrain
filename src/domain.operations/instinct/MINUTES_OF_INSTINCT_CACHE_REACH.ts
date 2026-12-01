/**
 * .what = how long after its last send the instinct brain's prompt prefix can still be read from cache
 * .why = two readers must agree on it: the daemon's flush holds a turn just under it so the shared
 *        judge prefix stays warm (`INSTINCT_DAEMON_FLUSH`), and the cost meter calls a 0% read past
 *        it `lapsed` rather than `missed` (`asInstinctAskCacheCause`)
 *
 * .note = the vision's stated reach for the instinct brain (q5), not a measure. the review brain's
 *         reach (`MINUTES_OF_CACHE_REACH`, 66) was measured for that brain and route, so it is no
 *         stand-in for this one
 */
export const MINUTES_OF_INSTINCT_CACHE_REACH = 5;
