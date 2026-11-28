/**
 * .what = the actor an `.agent/.actors/` dir name holds: `actor.via.ambient` → `ambient`
 * .why = a clone's dir name carries a fixed prefix; the transcript rows name the actor alone
 */
export const asActorOfDirName = (input: { name: string }): string =>
  input.name.replace(/^actor\.via\./, '');
