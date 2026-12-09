#!/usr/bin/env node
// .what = rename one identifier, whole word and case sensitive, across the ts files
//         that cite one module path.
//
// .why  = `sedreplace` is literal, so `Goal` also hits `setGoal` and `GoalStatus`.
//         a word boundary cannot be passed to it. a limit to the citers of one
//         module keeps prose and strings of unrelated files out of the rewrite.
//
// usage:
//   rhx rename.identifier --old Goal --new AchieverGoal --module 'domain.objects/Achiever/Goal'
//   rhx rename.identifier --old Goal --new AchieverGoal --module '...' --mode apply
//
// exit: 0 = planned or applied, 2 = bad input

const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};

const oldName = flag('old', null);
const newName = flag('new', null);
const modulePath = flag('module', null);
const root = path.join(process.cwd(), flag('path', 'src'));
const mode = flag('mode', 'plan');
if (!oldName || !newName || !modulePath || !/^[A-Za-z_]\w*$/.test(oldName)) {
  console.error(
    "✋ ConstraintError: usage: --old <Identifier> --new <Identifier> --module '<module path>' [--path src] [--mode plan|apply]",
  );
  process.exit(2);
}

const IGNORE = new Set(['node_modules', '.git', 'dist', '.log', 'coverage']);
const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name) || entry.isSymbolicLink()) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.ts$/.test(entry.name)) files.push(full);
  }
};
walk(root);

// a file is in scope when it cites the module, or sits in the module's own dir
const moduleDir = path.dirname(modulePath);
const pattern = new RegExp(`\\b${oldName}\\b`, 'g');
let total = 0;
const touched = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf-8');
  const inScope = text.includes(modulePath) || file.includes(`/${moduleDir}/`);
  if (!inScope) continue;
  const count = (text.match(pattern) ?? []).length;
  if (count === 0) continue;
  total += count;
  touched.push(`${path.relative(process.cwd(), file)} (${count})`);
  if (mode === 'apply') fs.writeFileSync(file, text.replace(pattern, newName));
}

console.log(`🐚 rename.identifier --mode ${mode}`);
console.log(`   ├─ ${oldName} → ${newName}`);
console.log(`   ├─ files: ${touched.length}, matches: ${total}`);
touched.forEach((line) => console.log(`   │  ├─ ${line}`));
console.log(mode === 'apply' ? '   └─ applied' : '   └─ run with --mode apply to execute');
