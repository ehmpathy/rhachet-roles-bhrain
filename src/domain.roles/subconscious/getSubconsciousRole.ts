import { Role } from 'rhachet';

/**
 * .what = subconscious role definition
 * .why = the instinct: a cheap second brain that reads what the seat said and flags what the
 *        served role's question would flag. it knows no question of its own
 * .note = no hooks. a role that declares instincts declares its own hook; a seat that never
 *         enrolled such a role has no instinct hook, so this role never reads an enroll list
 */
export const ROLE_SUBCONSCIOUS: Role = Role.build({
  slug: 'subconscious',
  name: 'Subconscious',
  purpose:
    'the instinct: read what the seat said and flag what the served role would doubt',
  readme: { uri: __dirname + '/readme.md' },
  boot: { uri: __dirname + '/boot.yml' },
  traits: [],
  skills: {
    dirs: [{ uri: __dirname + '/skills' }],
    refs: [],
  },
  briefs: {
    dirs: [],
  },
});
