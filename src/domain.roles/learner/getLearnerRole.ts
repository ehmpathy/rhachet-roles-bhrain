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
      // onStop: the term-distill nudge. declared here so every seat that holds the learner
      // runs it; the skill's shell wrapper exits 0 before node starts until a clone opts in
      // via `rhx learn.terms.hook set on` (fulcrum F063)
      onStop: [
        {
          command:
            './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
          timeout: 'PT5S',
        },
      ],
    },
  },
});
