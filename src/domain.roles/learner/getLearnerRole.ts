import { Role } from 'rhachet';

/**
 * .what = learner role definition
 * .why = enables durable retention of knowledge via lesson externalization
 */
export const ROLE_LEARNER: Role = Role.build({
  slug: 'learner',
  name: 'Learner',
  purpose: 'durable retention of knowledge, externalize lessons into briefs',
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
      // onTool: halt writes to claude native memory, redirect to durable capture.
      // registered as a skill invoked via `rhx <skill> --mode hook` (same pattern
      // as the driver role's route.bounce) — the memory.guard.sh wrapper captures
      // stdin and hands it to node on node's own stdin, never via an env var
      onTool: [
        {
          command: './node_modules/.bin/rhx memory.guard --mode hook',
          timeout: 'PT5S',
          filter: {
            what: 'Write|Edit|Bash',
            when: 'before',
          },
        },
      ],
      // onStop: the reflection hook hands the next question of an open reflection; the walk hook
      // opens a walk when due. both call the linked shim straight, never through rhx, so a stop
      // with no reflection open (and the walk off) exits in bash before node starts. the role-link
      // guard makes an entry left behind after the learner is unlinked a no-op, never an error
      onStop: [
        {
          command:
            '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.reflect.sh --when hook.onStop',
          timeout: 'PT5S',
        },
        {
          command:
            '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.walk.sh --when hook.onStop',
          timeout: 'PT5S',
        },
      ],
      // onTalk: the walk's prompt hook records the idle gap its due test reads. off by default:
      // it exits in bash until `rhx learn.via.walk.hook set on` writes its marker
      onTalk: [
        {
          command:
            '[ ! -e .agent/repo=bhrain/role=learner ] || bash .agent/repo=bhrain/role=learner/skills/learn.via.walk.sh --when hook.onTalk',
          timeout: 'PT5S',
        },
      ],
    },
  },
});
