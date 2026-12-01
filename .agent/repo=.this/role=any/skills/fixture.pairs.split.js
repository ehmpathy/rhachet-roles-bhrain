/**
 * .what = split eval cases held as data in code into one file pair per case
 * .why = a pr diff renders `case=<id>.input.given.md` and `case=<id>.output.expected.json`
 *        whole; the same case packed in a json array or ts calls is unreadable
 * .note = see fixture.pairs.split.sh for usage and guarantees
 */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

/** .what = fail loud as a constraint, exit 2, with the fix named */
const failConstraint = (message, fix = 'rhx fixture.pairs.split --help') => {
  process.stderr.write(`✋ ConstraintError: fixture.pairs.split: ${message}\n   └─ fix: ${fix}\n`);
  process.exit(2);
};

/** .what = the value of each `--flag value` pair; the help lives in fixture.pairs.split.sh */
const FLAGS_KNOWN = ['given', 'id', 'field', 'ext', 'expected', 'export', 'into', 'mode', 'skill', 'repo', 'role'];
const asArgs = (argv) => {
  const args = {};
  for (let index = 0; index < argv.length; index += 2) {
    const arg = argv[index];
    if (!arg.startsWith('--') || !FLAGS_KNOWN.includes(arg.slice(2)))
      failConstraint(`unknown arg '${arg}'`);
    if (!argv[index + 1]) failConstraint(`${arg} needs a value`);
    args[arg.slice(2)] = argv[index + 1];
  }
  return args;
};

/** .what = a .ts module's exports, via the repo's own typescript */
const getModuleExportsOfTs = (file) => {
  const ts = require(path.join(process.cwd(), 'node_modules', 'typescript'));
  const source = fs.readFileSync(file, 'utf-8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const mod = new Module(file);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(path.dirname(file));
  mod._compile(outputText, file);
  return mod.exports;
};

/** .what = the id → expected map, from json or a ts export */
const getExpectedById = (input) => {
  if (input.file.endsWith('.json'))
    return JSON.parse(fs.readFileSync(input.file, 'utf-8'));
  if (!input.exportName) failConstraint('--export needs a value for a .ts module', '--export <name>');
  const found = getModuleExportsOfTs(input.file)[input.exportName];
  if (!found || typeof found !== 'object')
    failConstraint(`${input.file} exports no map named ${input.exportName}`);
  return found;
};

/** .what = the given half rendered for its extension */
const asGivenText = (input) => {
  if (input.ext === 'md') {
    if (typeof input.value !== 'string')
      failConstraint(`case ${input.id}: --ext md needs a string field`, '--ext json');
    return input.value.endsWith('\n') ? input.value : `${input.value}\n`;
  }
  if (input.ext === 'jsonl') {
    if (!Array.isArray(input.value))
      failConstraint(`case ${input.id}: --ext jsonl needs an array field`, '--ext json');
    return `${input.value.map((line) => JSON.stringify(line)).join('\n')}\n`;
  }
  return `${JSON.stringify(input.value, null, 2)}\n`;
};

const main = () => {
  const args = asArgs(process.argv.slice(2));
  const mode = args.mode ?? 'plan';
  const ext = args.ext ?? 'md';
  for (const key of ['given', 'id', 'field', 'expected', 'into'])
    if (!args[key]) failConstraint(`--${key} needs a value`);
  if (mode !== 'plan' && mode !== 'apply')
    failConstraint(`--mode '${mode}' is not plan or apply`, 'pass --mode apply to write, or omit it to plan');
  if (!['md', 'json', 'jsonl'].includes(ext))
    failConstraint(`--ext '${ext}' is not md, json, or jsonl`, '--ext md');

  // read both halves
  const cases = JSON.parse(fs.readFileSync(args.given, 'utf-8'));
  if (!Array.isArray(cases)) failConstraint(`${args.given} is not a json array`);
  const expectedById = getExpectedById({ file: args.expected, exportName: args.export });

  // every case owes an expected half, and every expected half a case
  const ids = cases.map((each) => String(each[args.id]));
  const idsAbsentExpected = ids.filter((id) => !(id in expectedById));
  const idsAbsentGiven = Object.keys(expectedById).filter((id) => !ids.includes(id));
  if (idsAbsentExpected.length > 0)
    failConstraint(`cases with no expected half: ${idsAbsentExpected.join(', ')}`);
  if (idsAbsentGiven.length > 0)
    failConstraint(`expected halves with no case: ${idsAbsentGiven.join(', ')}`);

  // write or show each pair
  console.log('🦉 one case, one pair');
  console.log('');
  // the echo is the whole call, so a reader can copy it and run it again
  const flagsEchoed = [
    `--given ${args.given}`,
    `--id ${args.id}`,
    `--field ${args.field}`,
    `--ext ${ext}`,
    `--expected ${args.expected}`,
    ...(args.export ? [`--export ${args.export}`] : []),
    `--into ${args.into}`,
    `--mode ${mode}`,
  ];
  console.log(`🐚 fixture.pairs.split ${flagsEchoed.join(' ')}`);
  if (mode === 'apply') fs.mkdirSync(args.into, { recursive: true });
  cases.forEach((each, index) => {
    const id = String(each[args.id]);
    const fileGiven = path.join(args.into, `case=${id}.input.given.${ext}`);
    const fileExpected = path.join(args.into, `case=${id}.output.expected.json`);
    const fileContext = path.join(args.into, `case=${id}.input.context.json`);

    // every key but the id and the given field rides in the context file, so none is lost
    const context = Object.fromEntries(
      Object.entries(each).filter(([key]) => key !== args.id && key !== args.field),
    );
    const hasContext = Object.keys(context).length > 0;
    if (mode === 'apply') {
      fs.writeFileSync(fileGiven, asGivenText({ id, ext, value: each[args.field] }));
      fs.writeFileSync(fileExpected, `${JSON.stringify(expectedById[id], null, 2)}\n`);
      if (hasContext)
        fs.writeFileSync(fileContext, `${JSON.stringify(context, null, 2)}\n`);
    }
    const glyph = index === cases.length - 1 ? '└─' : '├─';
    const parts = [`.input.given.${ext}`, ...(hasContext ? ['.input.context.json'] : []), '.output.expected.json'];
    console.log(`   ${glyph} case=${id} → ${parts.join(' + ')}`);
  });
};

main();
