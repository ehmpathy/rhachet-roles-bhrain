// .what = replay a withheld `rhx clone say` screen through the INSTALLED rhachet classifier
// .why = a debug log holds the exact screen a say was refused on; a replay tells whether the
//        installed rhachet would still refuse it, with no live clone and no wait for a stop
const fs = require('node:fs');

const args = process.argv.slice(2);
const asArg = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? null : (args[at + 1] ?? null);
};
const logPath = asArg('--log');
const entryArg = asArg('--entry');
if (!logPath) {
  console.error('✋ ConstraintError: clone.say.replay: --log <path> is required');
  console.error('   └─ fix: rhx clone.say.replay --log .agent/.cache/repo=rhachet/skill=clone-say/debug.<date>.log');
  process.exit(2);
}

const classifierFile = `${process.cwd()}/node_modules/rhachet/dist/domain.operations/clone/screen/computeCloneInputState.js`;
const { computeCloneInputState } = require(classifierFile);
const version = JSON.parse(
  fs.readFileSync(`${process.cwd()}/node_modules/rhachet/package.json`, 'utf8'),
).version;

// split the log into entries; each opens with `═══ clone say`
const lines = fs.readFileSync(logPath, 'utf8').split('\n');
const starts = lines.flatMap((line, at) => (line.startsWith('═══ clone say') ? [at] : []));
if (starts.length === 0) {
  console.error(`✋ ConstraintError: clone.say.replay: no entry in ${logPath}`);
  process.exit(2);
}
const entryIndex = entryArg === null ? starts.length - 1 : Number(entryArg) - 1;
if (!(entryIndex >= 0 && entryIndex < starts.length)) {
  console.error(`✋ ConstraintError: clone.say.replay: --entry must be 1..${starts.length}`);
  process.exit(2);
}
const entry = lines.slice(starts[entryIndex], starts[entryIndex + 1] ?? lines.length);

// the first two framed screens of the entry: the full baseline, then its bright-only twin
const frames = [];
const geometry = { cols: null, rows: null };
for (let at = 0; at < entry.length && frames.length < 2; at++) {
  const size = /cols=(\d+) rows=(\d+)/.exec(entry[at]);
  if (size && geometry.cols === null) {
    geometry.cols = Number(size[1]);
    geometry.rows = Number(size[2]);
  }
  if (entry[at].trim() !== '┌─────') continue;
  const end = entry.findIndex((line, i) => i > at && line.trim() === '└─────');
  frames.push(
    entry
      .slice(at + 1, end)
      .map((line) => line.replace(/^\s*\d+ │/, '').replace(/│$/, '')),
  );
  at = end;
}
if (frames.length < 2 || geometry.rows === null) {
  console.error('✋ ConstraintError: clone.say.replay: entry holds no baseline screen pair');
  process.exit(2);
}

const reasonLogged = (/^reason\s+(\S+)/m.exec(entry.join('\n')) ?? [])[1] ?? '(none)';
const state = computeCloneInputState({
  screen: { lines: frames[0], linesBright: frames[1], rows: geometry.rows, cols: geometry.cols },
  message: '',
});

console.log('🦉 the screen, read again');
console.log('');
console.log(`🔍 clone.say.replay --log ${logPath} --entry ${entryIndex + 1}`);
console.log(`   ├─ entry: ${entryIndex + 1} of ${starts.length}`);
console.log(`   ├─ logged: ${reasonLogged}`);
console.log(`   └─ replayed on rhachet v${version}`);
console.log(`      ├─ focus: ${state.focus}`);
console.log(`      ├─ input: ${state.input}`);
console.log(`      └─ queued: ${state.queued}`);
