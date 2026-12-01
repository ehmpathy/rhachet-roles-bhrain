import { RoleRegistry } from 'rhachet';

import { ROLE_ACHIEVER } from '@src/domain.roles/achiever/getAchieverRole';
import { ROLE_DRIVER } from '@src/domain.roles/driver/getDriverRole';
import { ROLE_LEARNER } from '@src/domain.roles/learner/getLearnerRole';
import { ROLE_LIBRARIAN } from '@src/domain.roles/librarian/getLibrarianRole';
import { ROLE_NAVIGATOR } from '@src/domain.roles/navigator/getNavigatorRole';
import { ROLE_REFLECTOR } from '@src/domain.roles/reflector/getReflectorRole';
import { ROLE_RESEARCHER } from '@src/domain.roles/researcher/getResearcherRole';
import { ROLE_REVIEWER } from '@src/domain.roles/reviewer/getReviewerRole';
import { ROLE_SKEPTIC } from '@src/domain.roles/skeptic/getSkepticRole';
import { ROLE_SUBCONSCIOUS } from '@src/domain.roles/subconscious/getSubconsciousRole';
import { ROLE_TELEPATH } from '@src/domain.roles/telepath/getTelepathRole';
import { ROLE_THINKER } from '@src/domain.roles/thinker/getThinkerRole';

/**
 * .what = returns the core registry of predefined roles and skills
 * .why =
 *   - enables CLI or thread logic to load available roles
 *   - avoids dynamic load or global mutation
 */
export const getRoleRegistry = (): RoleRegistry =>
  new RoleRegistry({
    slug: 'bhrain',
    readme: { uri: __dirname + '/readme.md' },
    roles: [
      ROLE_ACHIEVER,
      ROLE_DRIVER,
      ROLE_LEARNER,
      ROLE_LIBRARIAN,
      ROLE_NAVIGATOR,
      ROLE_REFLECTOR,
      ROLE_RESEARCHER,
      ROLE_REVIEWER,
      ROLE_SKEPTIC,
      ROLE_SUBCONSCIOUS,
      ROLE_TELEPATH,
      ROLE_THINKER,
    ],
  });
