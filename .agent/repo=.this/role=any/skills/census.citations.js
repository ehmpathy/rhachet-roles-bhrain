// .what = list each brief name a role's briefs cite that matches no file in the repo
// .why = a phantom citation is a claim with no read behind it; this is the read
const fs = require('node:fs');
const path = require('node:path');

// fail with the caller's fix named
const failConstraint = (message, fix) => {
  process.stderr.write(`✋ ConstraintError: census.citations: ${message}\n   └─ fix: ${fix}\n`);
  process.exit(2);
};

// read --of; the help lives in census.citations.sh. rhx passes --skill, --repo, --role
const argv = process.argv.slice(2);
let role = null;
for (let index = 0; index < argv.length; index += 2) {
  const flag = argv[index];
  if (!['--of', '--skill', '--repo', '--role'].includes(flag))
    failConstraint(`unknown arg '${flag}'`, 'rhx census.citations --help');
  if (flag === '--of') role = argv[index + 1] ?? null;
}
if (!role) failConstraint('--of needs a value', 'rhx census.citations --of skeptic');

const ROOT = process.cwd();
const DIR_OF_ROLE = path.join(ROOT, 'src/domain.roles', role);
if (!fs.existsSync(DIR_OF_ROLE))
  failConstraint(`no role dir at src/domain.roles/${role}`, 'name a role dir under src/domain.roles/');

// every file under a dir; installs, build output, and logs left out
// .note = links are followed: each linked role under .agent/ is a symlink into node_modules,
//         so a walk that skips links reports every peer role's brief as absent
const DIRS_SKIPPED = new Set(['node_modules', 'dist', '.git', '.log', '.temp']);
const getAllFilesUnder = (dir, seen = new Set()) => {
  if (!fs.existsSync(dir)) return [];
  const real = fs.realpathSync(dir);
  if (seen.has(real)) return [];
  seen.add(real);
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (DIRS_SKIPPED.has(entry.name)) return [];
    const into = path.join(dir, entry.name);
    const stat = fs.statSync(into, { throwIfNoEntry: false });
    if (!stat) return [];
    if (stat.isDirectory()) return getAllFilesUnder(into, seen);
    return stat.isFile() ? [into] : [];
  });
};

// every brief or skill name the repo holds, its suffix stripped
const asStem = (name) => name.replace(/\.(md\.min|md|sh|js|ts)$/, '');
const names = [
  ...new Set(
    [
      ...getAllFilesUnder(path.join(ROOT, 'src/domain.roles')),
      ...getAllFilesUnder(path.join(ROOT, '.agent')),
    ].map((file) => asStem(path.basename(file))),
  ),
];
const setOfNames = new Set(names);

// a cited name: a backticked token that opens on a brief kind
const PATTERN_OF_CITE =
  /`((?:rule|define|catalog|howto|hazard|philosophy|im_an?)\.[a-z0-9_.=\-]+)`/g;

const cites = getAllFilesUnder(DIR_OF_ROLE)
  .filter((file) => /\.md(\.min)?$/.test(file))
  .flatMap((file) =>
    [...fs.readFileSync(file, 'utf8').matchAll(PATTERN_OF_CITE)].map(
      (match) => ({ file: path.relative(ROOT, file), cited: asStem(match[1]) }),
    ),
  );

// a stem counts as found when a file is it, or a cluster root or a peer opens on it
const isFound = (cited) =>
  setOfNames.has(cited) || names.some((name) => name.startsWith(`${cited}.`));

const absent = [
  ...new Set(
    cites
      .filter((one) => !isFound(one.cited))
      .map((one) => `${one.cited}  ← ${one.file}`),
  ),
].sort();

console.log(`🦉 ${absent.length === 0 ? 'so it is' : 'patience, friend'}`);
console.log('');
console.log(`📚 census.citations --of ${role}`);
console.log(`   ├─ cites: ${cites.length}`);
console.log(
  `   ├─ distinct: ${new Set(cites.map((one) => one.cited)).size}`,
);
console.log(`   └─ absent: ${absent.length}`);
absent.forEach((row, index) =>
  console.log(`      ${index === absent.length - 1 ? '└─' : '├─'} ${row}`),
);
process.exit(absent.length === 0 ? 0 : 2);
