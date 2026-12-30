/**
 * .what = write into the .snap files what a ci job received, as its log printed it
 * .why  = a test that needs a key runs only in ci, and ci never writes a snapshot. a copy by hand
 *         of a few hundred lines is where a typo hides; this reads each value off the log instead
 *
 * guarantee:
 *   - plan by default; --mode apply writes
 *   - a changed snapshot is patched only where each old line in the diff matches the file on disk
 *   - a value it cannot place is named and refused (exit 2), and then no file is written
 *   - it decides naught: read the git diff of each .snap before you commit it
 */
const fs = require('node:fs');
const path = require('node:path');

// read the flags
const args = process.argv.slice(2);
const flags = { log: [], file: [], mode: 'plan' };
for (let index = 0; index < args.length; index += 1) {
  const flag = args[index];
  const value = args[index + 1];
  if (flag === '--help' || flag === '-h') {
    console.log(
      'usage: rhx snapshots.from-ci-log --log <path> [--file <part of a path>] [--mode apply]',
    );
    process.exit(0);
  }
  // the flags rhx passes to name the skill it ran
  if (['--skill', '--repo', '--role'].includes(flag) && value) {
    index += 1;
    continue;
  }
  if ((flag === '--log' || flag === '--file') && value) {
    flags[flag.slice(2)].push(value);
    index += 1;
    continue;
  }
  if (flag === '--mode' && ['plan', 'apply'].includes(value)) {
    flags.mode = value;
    index += 1;
    continue;
  }
  console.error(`✋ ConstraintError: unknown flag or absent value: ${flag}`);
  process.exit(2);
}
if (flags.log.length === 0) {
  console.error('✋ ConstraintError: at least one --log is required');
  console.error('   └─ e.g. rhx snapshots.from-ci-log --log .temp/ci.log');
  process.exit(2);
}

/** .what = one log line with its github stamp and its colors stripped */
const asPlainLine = (line) =>
  line
    .replace(/\r$/, '')
    .replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z ?/, '')
    // eslint-disable-next-line no-control-regex
    .replace(/\u001b\[[0-9;]*m/g, '');

const isCodeFrame = (line) => /^\s+>?\s*\d+ \|/.test(line);

/** .what = the body lines of one failure, up to its code frame, with jest's indent removed */
const getBodyLines = (lines, start) => {
  const end = lines.findIndex((line, at) => at > start && isCodeFrame(line));
  // the line ahead of the frame is a blank that jest adds
  return lines.slice(start, end - 1).flatMap((line) => [line.replace(/^ {4}/, '')]);
};

/** .what = each failed snapshot a log names, once */
const getAllFailures = (lines) => {
  const failures = [];
  const seen = new Set();
  lines.forEach((line, at) => {
    const named = line.match(/^ {4}Snapshot name: `(.*)`$/);
    if (!named) return;

    // the file is the first test its stack names
    const file = lines
      .slice(at)
      .find((one) => /^\s+at .*\.test\.ts:\d+:\d+/.test(one))
      ?.match(/([^\s(]+\.test\.ts):\d+/)?.[1];
    if (!file) return;

    // a log prints each failure twice: where it fails, and in the summary
    const id = `${file}\n${named[1]}`;
    if (seen.has(id)) return;
    seen.add(id);
    failures.push({ file, key: named[1], body: getBodyLines(lines, at + 1) });
  });
  return failures;
};

const asEscaped = (text) => text.replace(/`|\\|\$\{/g, '\\$&');
const asUnescaped = (text) => text.replace(/\\(`|\\|\$\{)/g, '$1');
const asWrapped = (text) => (text.includes('\n') ? `\n${text}\n` : text);

/** .what = the parts of a .snap file: its header and its entries, each value unescaped */
const asSnapParts = (content) => {
  const entries = [];
  const pattern = /exports\[`((?:\\.|[^`\\])*)`\] = `((?:\\.|[^`\\])*)`;/gs;
  const header = content.split('\nexports[')[0].trimEnd();
  for (const match of content.matchAll(pattern)) {
    const raw = asUnescaped(match[2]);
    const value = raw.includes('\n') ? raw.replace(/^\n/, '').replace(/\n$/, '') : raw;
    entries.push({ key: match[1], value });
  }
  return { header, entries };
};

const asSnapContent = ({ header, entries }) => {
  const texts = [...entries]
    .sort((one, two) => compareNatural(one.key, two.key))
    .flatMap((entry) => [
      `exports[\`${entry.key}\`] = \`${asEscaped(asWrapped(entry.value))}\`;`,
    ]);
  return `${[header, ...texts].join('\n\n')}\n`;
};

/** .what = an order that reads digits as numbers, as jest does */
const compareNatural = (one, two) => {
  const ones = one.match(/\d+|\D/g) ?? [];
  const twos = two.match(/\d+|\D/g) ?? [];
  for (let at = 0; at < Math.min(ones.length, twos.length); at += 1) {
    if (ones[at] === twos[at]) continue;
    if (/^\d/.test(ones[at]) && /^\d/.test(twos[at]))
      return Number(ones[at]) - Number(twos[at]);
    return ones[at] < twos[at] ? -1 : 1;
  }
  return ones.length - twos.length;
};

/** .what = the value a failure received, given the value on disk */
const getValueReceived = ({ failure, valueBefore }) => {
  const { body } = failure;

  // a snapshot never written: the whole value is printed
  const atReceived = body.indexOf('Received:');
  if (atReceived >= 0) return body.slice(atReceived + 1).join('\n');

  // a change on one line: both are printed whole
  const oneLine = body.find((line) => line.startsWith('Received: '));
  if (oneLine) return oneLine.replace(/^Received: +/, '');

  // a change in many lines: a diff to apply onto the value on disk
  if (valueBefore === null) throw new Error('a diff, yet no snapshot on disk to apply it to');
  const atDiff = body.findIndex((line) => /^\+ Received +\+ +\d+$/.test(line));
  if (atDiff < 0) throw new Error('no value and no diff in the log');
  return applyDiff({ before: valueBefore.split('\n'), diff: body.slice(atDiff + 2) });
};

/** .what = the text a jest diff yields, applied onto the lines it was taken from */
const applyDiff = ({ before, diff }) => {
  // a text is diffed without its outer quotes, so they are set aside and put back
  const isText = before[0].startsWith('"') && before.at(-1).endsWith('"');
  const lines = isText ? before.join('\n').slice(1, -1).split('\n') : before;

  const after = [];
  let cursor = 0;
  for (const line of diff) {
    const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+\d+(?:,\d+)? @@$/);
    if (hunk) {
      const until = Number(hunk[1]) - 1;
      after.push(...lines.slice(cursor, until));
      cursor = until;
      continue;
    }

    // a mark, a space, then the line; a blank line is its mark alone
    const text = line.slice(2);
    if (line[0] === '+') {
      after.push(text);
      continue;
    }
    if (lines[cursor] !== text)
      throw new Error(
        `line ${cursor + 1} differs from the disk\n      log:  ${text}\n      disk: ${lines[cursor]}`,
      );
    if (line[0] !== '-') after.push(text);
    cursor += 1;
  }
  const value = [...after, ...lines.slice(cursor)].join('\n');
  return isText ? `"${value}"` : value;
};

// gather the failures of every log
const failures = flags.log
  .flatMap((log) =>
    getAllFailures(
      fs
        .readFileSync(log, 'utf8')
        .split('\n')
        .flatMap((line) => [asPlainLine(line)]),
    ),
  )
  .filter(
    (failure) =>
      flags.file.length === 0 || flags.file.some((part) => failure.file.includes(part)),
  );
if (failures.length === 0) {
  console.error('✋ ConstraintError: no failed snapshot in the log for that --file');
  process.exit(2);
}

// compute each file's new content
const plans = new Map();
const refusals = [];
failures.forEach((failure) => {
  const snap = path.join(
    path.dirname(failure.file),
    '__snapshots__',
    `${path.basename(failure.file)}.snap`,
  );
  if (!plans.has(snap)) {
    const isOnDisk = fs.existsSync(snap);
    const content = isOnDisk ? fs.readFileSync(snap, 'utf8') : '';
    const parts = isOnDisk
      ? asSnapParts(content)
      : { header: '// Jest Snapshot v1, https://jestjs.io/docs/snapshot-testing', entries: [] };
    // a file this cannot write back byte for byte is one it does not understand
    if (isOnDisk && asSnapContent(parts) !== content)
      refusals.push(`${snap}\n   └─ it does not read back as jest wrote it`);
    plans.set(snap, { ...parts, changes: [] });
  }
  const plan = plans.get(snap);
  const found = plan.entries.find((entry) => entry.key === failure.key) ?? null;
  try {
    const value = getValueReceived({ failure, valueBefore: found?.value ?? null });
    if (value.includes('***')) throw new Error('github masked a secret inside the value');
    if (found) found.value = value;
    if (!found) plan.entries.push({ key: failure.key, value });
    plan.changes.push(`${found ? '~' : '+'} ${failure.key}`);
  } catch (error) {
    refusals.push(`${snap}\n   ├─ ${failure.key}\n   └─ ${error.message}`);
  }
});
if (refusals.length > 0) {
  console.error('✋ ConstraintError: a value could not be placed, so no file was written');
  refusals.forEach((refusal) => console.error(refusal));
  process.exit(2);
}

// write, or preview
console.log(`🦉 ${flags.mode === 'apply' ? 'so it is' : 'the path is clear'}`);
console.log('');
console.log(`🐚 snapshots.from-ci-log --mode ${flags.mode}`);
[...plans].forEach(([snap, plan], at) => {
  const isLast = at === plans.size - 1;
  console.log(`   ${isLast ? '└─' : '├─'} ${snap}`);
  plan.changes.forEach((change, changeAt) => {
    const isLastChange = changeAt === plan.changes.length - 1;
    console.log(`   ${isLast ? ' ' : '│'}  ${isLastChange ? '└─' : '├─'} ${change}`);
  });
  if (flags.mode !== 'apply') return;
  fs.mkdirSync(path.dirname(snap), { recursive: true });
  fs.writeFileSync(snap, asSnapContent(plan));
});
