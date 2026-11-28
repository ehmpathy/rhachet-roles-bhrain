import { Role } from 'rhachet';

/**
 * .what = skeptic role definition
 * .why = trust no one, especially not yourself: a peer is never the first skeptic of your claim
 * .note = one hook, the instinct's Stop hook, and it is opt-in by state: it runs `instinct.of` only once a repo
 *         enables an instinct (`.meter/instinct.of.json`); while none is enabled, the skill's shell entrypoint exits 0
 *         before node starts. declared here so rhachet syncs it into every actor that holds the role, peers and
 *         enrolled clones included (fulcrum F063)
 * .note = no hook grades a reply's words: each one this role once held flagged honest replies as often as stale ones,
 *         so a reader learned to skip it (F042). the doubt lives in the briefs, and in acts that test a belief
 *         against the world (predict before you look; send no claim before its read)
 * .note = two skills. `instinct.of`: a repo opts in to the instincts. `skepticism.record`: the one writer of
 *         `.skepticism/`, the records a reply cites
 */
export const ROLE_SKEPTIC: Role = Role.build({
  slug: 'skeptic',
  name: 'Skeptic',
  purpose:
    'trust no one, especially not yourself; doubt each claim of yours before it reaches a peer',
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
      onStop: [
        // .why PT30S = INSTINCT_HOOK_TIMEOUT_SECONDS, the clock each ask bound derives from
        // .why `rhachet run --repo --role --skill` = it names one file, so rhachet's dispatch
        //      runs the skill's shell direct (kind rhx-skill), and its guard exits before node
        //      starts while no instinct is on. `rhx instinct.of --role skeptic` reads as foreign:
        //      `--role` past the slug is a run flag, so rhx would boot node at every stop
        {
          command:
            './node_modules/.bin/rhachet run --repo bhrain --role skeptic --skill instinct.of --when hook.onStop',
          timeout: 'PT30S',
        },
      ],
    },
  },
});
