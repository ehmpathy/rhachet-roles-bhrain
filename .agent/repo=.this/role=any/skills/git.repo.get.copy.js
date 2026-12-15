/**
 * .what = turn one `rhx git.repo.get lines` read (piped in via `--from @stdin`) back into the file it shows, written to --into
 * .why  = a cross-repo source may only be read through the paved verb, which prints each line
 *         behind a tree glyph and its number. to retype those lines is the defect a copy must
 *         not have, so this strips the frame mechanically and proves the count before it writes
 *
 * usage:
 *   rhx git.repo.get lines --in <org/repo> --tree <tree> --paths '<file>' | rhx git.repo.get.copy --from @stdin --into <dest>
 *
 * guarantee:
 *   - reads stdin only when `--from @stdin` declares it (rule.require.explicit-stdin-flags)
 *   - refuses a read that holds zero or 2+ files, or whose line numbers skip or disagree with the header count
 *   - writes the lines joined by \n, with one final \n; makes the dest dir if absent
 *   - prints the source path, the dest, and the line count it wrote
 *   - exit 2 on bad input
 */
const fs = require('node:fs');
const path = require('node:path');

// read the flags
const args = process.argv.slice(2);
const intoAt = args.indexOf('--into');
const fromAt = args.indexOf('--from');
const EXAMPLE =
  "rhx git.repo.get lines --in org/repo --paths 'a.md' | rhx git.repo.get.copy --from @stdin --into src/a.md";
if (args.includes('--help') || args.includes('-h')) {
  console.log(
    "usage: rhx git.repo.get lines --in <org/repo> --tree <tree> --paths '<file>' | rhx git.repo.get.copy --from @stdin --into <dest>",
  );
  process.exit(0);
}
if (fromAt < 0 || args[fromAt + 1] !== '@stdin') {
  console.error(
    '✋ ConstraintError: --from @stdin is required: the framed read comes in on stdin, and stdin is read only when declared',
  );
  console.error(`   └─ e.g. ${EXAMPLE}`);
  process.exit(2);
}
if (intoAt < 0 || !args[intoAt + 1]) {
  console.error('✋ ConstraintError: --into <dest> is required');
  console.error(`   └─ e.g. ${EXAMPLE}`);
  process.exit(2);
}
const into = args[intoAt + 1];

// read the framed text from stdin, as --from @stdin declared
const framed = fs.readFileSync(0, 'utf8');
const rows = framed.split('\n');

// find the one file header: `   ├─ <path> (<N> lines)` or `   └─ …`
const headers = rows
  .map((row) => row.match(/^ {3}[├└]─ (\S.*) \((\d+) lines?\)$/))
  .filter(Boolean);
if (headers.length !== 1) {
  console.error(
    `✋ ConstraintError: the read must hold exactly one file; found ${headers.length}`,
  );
  console.error('   └─ narrow --paths to one file');
  process.exit(2);
}
const source = headers[0][1];
const countDeclared = Number(headers[0][2]);

// strip the frame from each content line: `   │  │ <marker><number>: <content>`
const lines = rows
  .map((row) => row.match(/^ {3}[│ ] {2}│ [ >] *(\d+): ?(.*)$/))
  .filter(Boolean)
  .map((match) => ({ number: Number(match[1]), text: match[2] }));

// prove the numbers run 1..N with no gap, and N matches the header
const gap = lines.findIndex((line, index) => line.number !== index + 1);
if (gap >= 0 || lines.length !== countDeclared) {
  console.error('✋ ConstraintError: the read is not one whole file');
  console.error(
    `   ├─ header says ${countDeclared} lines; parsed ${lines.length}${gap >= 0 ? `, first gap at row ${gap + 1}` : ''}`,
  );
  console.error('   └─ a search read (--words) is partial; read with --paths alone');
  process.exit(2);
}

// write the file
fs.mkdirSync(path.dirname(into), { recursive: true });
fs.writeFileSync(into, lines.map((line) => line.text).join('\n') + '\n');
console.log('🦉 copied');
console.log(`   ├─ from: ${source}`);
console.log(`   ├─ into: ${into}`);
console.log(`   └─ lines: ${lines.length}`);
