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
  inits: {
    dirs: [{ uri: __dirname + '/inits' }],
  },
  hooks: {
    onBrain: {
      // onTool: halt writes to claude native memory, redirect to durable capture.
      // .why = the hook runs a bash front: it answers "allow" with builtins when the call names
      //        no `.claude` path, and execs the stock memory.guard.sh beside it, with the same
      //        stdin and args, on any doubt. the stock wrapper captures stdin and hands it to
      //        node on node's own stdin, never via an env var
      onTool: [
        {
          command:
            'bash .agent/repo=bhrain/role=learner/inits/claude.hooks/memory.guard.fast.sh --mode hook',
          timeout: 'PT5S',
          filter: {
            what: 'Write|Edit|Bash',
            when: 'before',
          },
        },
      ],
    },
  },
});
