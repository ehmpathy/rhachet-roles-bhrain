import { Role } from 'rhachet';

/**
 * .what = driver role definition
 * .why = enables autonomous navigation of thought routes via stone milestones
 */
export const ROLE_DRIVER: Role = Role.build({
  slug: 'driver',
  name: 'Driver',
  purpose: 'navigate thought routes via stone milestones',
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
  // .why = a driver's guards run peer reviews and the tally fallback on openrouter, so a repo
  //        that enrolls only the driver still needs that key declared
  keyrack: { uri: __dirname + '/keyrack.yml' },
  inits: {
    dirs: [{ uri: __dirname + '/inits' }],
    exec: [
      { cmd: __dirname + '/inits/init.claude.status-line.sh' },
      // .why = a clone that boots with `.route/**` denied cannot add a stone, emit a
      //        yield, or archive a seed — the driver is locked out of the one directory
      //        it exists to tend. this heals that on init, and leaves the real
      //        protection to route.mutate.guard, which can tell a passed stone from an
      //        unpassed one where a path glob cannot.
      { cmd: __dirname + '/inits/init.claude.permissions.route.sh' },
    ],
  },
  // .why = each hook runs a bash front: it answers "allow / naught to say" with builtins and
  //        execs the stock skill beside it, with the same stdin and args, on any doubt. so a
  //        call that has naught to say costs a few builtins, not a node boot, and every block
  //        and its words stay the stock skill's
  hooks: {
    onBrain: {
      onBoot: [
        // .why PT25S = this hook may probe `clone whoami` (cap 10s, p50 5.5s) and take the
        //      drive-state lock twice; `getCloneAddress.integration.test.ts [case8]` clamps it
        {
          command:
            'bash .agent/repo=bhrain/role=driver/inits/claude.hooks/route.drive.nudge.fast.sh --when hook.onBoot',
          timeout: 'PT25S',
        },
      ],
      onTool: [
        {
          command:
            'bash .agent/repo=bhrain/role=driver/inits/claude.hooks/route.bounce.fast.sh --mode hook',
          timeout: 'PT5S',
          filter: {
            what: 'Write|Edit',
            when: 'before',
          },
        },
        {
          command:
            'bash .agent/repo=bhrain/role=driver/inits/claude.hooks/route.mutate.guard.fast.sh --mode hook',
          timeout: 'PT5S',
          filter: {
            what: 'Read|Write|Edit|Bash',
            when: 'before',
          },
        },
        {
          command:
            'bash .agent/repo=bhrain/role=driver/inits/claude.hooks/route.foreground.guard.fast.sh --mode hook',
          timeout: 'PT5S',
          filter: {
            what: 'Bash',
            when: 'before',
          },
        },
      ],
      onStop: [
        // .why PT25S = the same probe as onBoot's; see the note there
        {
          command:
            'bash .agent/repo=bhrain/role=driver/inits/claude.hooks/route.drive.nudge.fast.sh --when hook.onStop',
          timeout: 'PT25S',
        },
      ],
    },
  },
});
