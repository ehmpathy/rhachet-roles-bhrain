#!/usr/bin/env node
/**
 * .what = list every identity leak in the text files this branch changed
 * .why  = a tracked file ships to every clone and fork; a home dir, an email, or a
 *         transcript path names a person or a session
 * .note = read only. the host username ($USER) is checked by default; more names come via --also,
 *         so this file holds no real name
 */
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

// fail with the caller's fix named
const failConstraint = (message, fix) => {
  process.stderr.write(`✋ ConstraintError: doxxers.scan: ${message}\n   └─ fix: ${fix}\n`);
  process.exit(2);
};

// parse args; the help lives in doxxers.scan.sh. rhx passes --skill, --repo, --role
const args = process.argv.slice(2);
const flags = { base: 'origin/main', also: null };
for (let index = 0; index < args.length; index += 2) {
  const name = args[index];
  const value = args[index + 1];
  if (!['--base', '--also', '--skill', '--repo', '--role'].includes(name))
    failConstraint(`unknown arg '${name}'`, 'rhx doxxers.scan --help');
  if (!value) failConstraint(`${name} needs a value`, "rhx doxxers.scan --also 'name1|name2'");
  if (name === '--base') flags.base = value;
  if (name === '--also') flags.also = value;
}
const { base, also } = flags;

// gather the files this branch touched: committed vs base, staged, unstaged, untracked
const git = (argv) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...argv])
    .toString()
    .split('\n')
    .filter(Boolean);
const files = [
  ...new Set([
    ...git(['diff', '--name-only', '--diff-filter=ACMR', `${base}...HEAD`]),
    ...git(['diff', '--name-only', '--diff-filter=ACMR', '--cached']),
    ...git(['diff', '--name-only', '--diff-filter=ACMR']),
    ...git(['ls-files', '--others', '--exclude-standard']),
  ]),
].filter((f) => fs.existsSync(f) && fs.statSync(f).isFile());

// the shapes of a leak
const user = os.userInfo().username;
const SHAPES = [
  { kind: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z][A-Za-z0-9-]*(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,}/g },
  { kind: 'home dir', re: /\/(?:home|Users)\/[A-Za-z0-9._-]+/g },
  { kind: 'transcript path', re: /-(?:home|Users)-[A-Za-z0-9._-]+-[A-Za-z0-9._-]+/g },
  { kind: 'host user', re: new RegExp(`\\b${user}\\b`, 'g') },
  ...(also ? [{ kind: 'name', re: new RegExp(also, 'gi') }] : []),
];

// matches that name no person: placeholder emails and placeholder home dirs
const SAFE_EMAIL = /@(example\.(com|org|net)|test\.com|users\.noreply\.github\.com)$|^noreply@/i;
const SAFE_HOME = /^\/(home|Users)\/(user|you|me|<[^>]*>)$/;

// sweep
const hits = [];
for (const file of files) {
  const text = fs.readFileSync(file).toString();
  if (text.includes('\u0000')) continue;
  text.split('\n').forEach((line, idx) => {
    for (const { kind, re } of SHAPES) {
      for (const m of line.match(re) ?? []) {
        if (kind === 'email' && SAFE_EMAIL.test(m)) continue;
        if (kind === 'home dir' && SAFE_HOME.test(m)) continue;
        if (kind === 'transcript path' && /^-(home|Users)-user-/.test(m)) continue;
        hits.push(`${file}:${idx + 1}: ${kind}: ${m}`);
      }
    }
  });
}

// report
console.log(`🦉 ${hits.length ? 'ears up' : 'so it is, clean'}`);
console.log('');
console.log(`🔍 doxxers.scan --base ${base}${also ? ' --also <names>' : ''}`);
console.log(`   ├─ files scanned: ${files.length}`);
console.log(`   └─ leaks found: ${hits.length}`);
hits.forEach((h, i) => console.log(`      ${i === hits.length - 1 ? '└─' : '├─'} ${h}`));
process.exit(hits.length ? 2 : 0);
