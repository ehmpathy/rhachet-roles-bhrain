#!/usr/bin/env node
// .what = list every concern of one stone's review round, by lane and lane-wide ordinal
// .why  = a partitioned lane's merged report numbers concerns per partition, while
//         `route.stone.set --about` takes the lane-wide ordinal; this is that map
// .note = see review.concerns.list.sh for usage and guarantees; the .sh owns --help

const fs = require('node:fs');
const path = require('node:path');

// fail with the caller's fix named
const failConstraint = (message, fix) => {
  process.stderr.write(`✋ ConstraintError: review.concerns.list: ${message}\n   └─ fix: ${fix}\n`);
  process.exit(2);
};
const USAGE = 'rhx review.concerns.list --route <route> --stone <stone> --iter i001';

// read the flags; rhx passes --skill, --repo, --role to name the skill it ran
const argv = process.argv.slice(2);
const flags = { route: '', stone: '', iter: '' };
for (let index = 0; index < argv.length; index += 2) {
  const flag = argv[index];
  const value = argv[index + 1] ?? '';
  if (['--skill', '--repo', '--role'].includes(flag)) continue;
  if (!['--route', '--stone', '--iter'].includes(flag))
    failConstraint(`unknown arg '${flag}'`, 'rhx review.concerns.list --help');
  if (!value) failConstraint(`${flag} needs a value`, USAGE);
  flags[flag.slice(2)] = value;
}
if (!flags.route) failConstraint('--route needs a value', USAGE);
if (!flags.stone) failConstraint('--stone needs a value', USAGE);
if (!flags.iter) failConstraint('--iter needs a value', USAGE);
if (!/^i\d+$/.test(flags.iter))
  failConstraint(`--iter '${flags.iter}' is not a round, as iNNN`, USAGE);

// the merged reports of this round, one per lane, in lane order
const dir = path.join(flags.route, '.reviews', 'peer');
const prefix = `${flags.stone}._.review.${flags.iter}.`;
const files = fs.existsSync(dir)
  ? fs
      .readdirSync(dir)
      .filter((f) => f.startsWith(prefix) && f.endsWith('.report.md'))
      .sort()
  : [];
if (files.length === 0)
  failConstraint(
    `no ${flags.iter} report of ${flags.stone} under ${dir}`,
    'check --route, --stone, and --iter against the reviews dir',
  );

// one row per concern, numbered lane-wide in report order
const rows = files.flatMap((file) => {
  const lane = file.match(/\.(r\d+)\._\.given\.by_peer\.(.*)\.report\.md$/);
  if (!lane) return [];
  const counts = { blocker: 0, nitpick: 0 };
  let partition = '-';
  return fs
    .readFileSync(path.join(dir, file), 'utf8')
    .split('\n')
    .flatMap((line) => {
      const part = line.match(/^## partition: (.*)$/);
      if (part) partition = part[1];
      const concern = line.match(/^# (blocker|nitpick)\.\d+: (.*)$/);
      if (!concern) return [];
      counts[concern[1]] += 1;
      return [`${lane[1]} ${lane[2]} | ${concern[1]}.${counts[concern[1]]} | ${partition} | ${concern[2]}`];
    });
});

// report as a tree
console.log(`🦉 the concerns of ${flags.stone} ${flags.iter}`);
console.log('');
// the echo is the whole call, so a reader can copy it and run it again
console.log(
  `🔍 review.concerns.list --route ${flags.route} --stone ${flags.stone} --iter ${flags.iter}`,
);
console.log(`   ├─ concerns: ${rows.length}`);
console.log('   └─ rows: lane | ordinal | partition | title');
rows.forEach((row, index) =>
  console.log(`      ${index === rows.length - 1 ? '└─' : '├─'} ${row}`),
);
