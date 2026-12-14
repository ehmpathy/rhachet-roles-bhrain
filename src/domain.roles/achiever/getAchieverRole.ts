import { Role } from 'rhachet';

/**
 * .what = achiever role definition
 * .why = enables goal detection, persistence, and triage
 */
export const ROLE_ACHIEVER: Role = Role.build({
  slug: 'achiever',
  name: 'Achiever',
  purpose:
    'track every ask to a goal, act on sight, and cure each block at its owner — no ask forgotten, no excuse',
  readme: { uri: __dirname + '/readme.md' },
  boot: { uri: __dirname + '/boot.yml' },
  traits: [],
  skills: {
    dirs: [{ uri: __dirname + '/skills' }],
    refs: [],
  },
  briefs: {
    dirs: [{ uri: __dirname + '/briefs' }],
  },
  hooks: {
    onBrain: {
      // onBoot: refresh goal state after compaction (briefs and skills boot via boot.md)
      onBoot: [
        {
          command:
            './node_modules/.bin/rhx goal.triage.next --when hook.onBoot',
          timeout: 'PT10S',
        },
      ],
      // onTool: protect .goals/ from direct manipulation
      onTool: [
        {
          command: './node_modules/.bin/rhx goal.guard',
          timeout: 'PT5S',
          filter: {
            what: 'Read|Write|Edit|Bash',
            when: 'before',
          },
        },
      ],
      // onTalk: accumulate asks as they arrive
      onTalk: [
        {
          command:
            './node_modules/.bin/rhx goal.triage.infer --when hook.onTalk',
          timeout: 'PT5S',
        },
      ],
      // onStop: hold the stop on an ask with no goal, and on an excuse with no solution
      onStop: [
        {
          command:
            './node_modules/.bin/rhx goal.triage.infer --when hook.onStop',
          timeout: 'PT60S',
        },
        {
          command:
            './node_modules/.bin/rhx achieve.resilience.via.solution --when hook.onStop',
          timeout: 'PT60S',
        },
        {
          command:
            './node_modules/.bin/rhx achieve.resilience.via.charter --when hook.onStop',
          timeout: 'PT60S',
        },
      ],
    },
  },
});
