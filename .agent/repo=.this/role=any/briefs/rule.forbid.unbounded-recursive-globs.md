# rule.forbid.unbounded-recursive-globs

## .what

recursive globs (`**`) must always exclude `node_modules` (and other heavy directories)

## .why

a recursive glob with `cwd: process.cwd()` and no `ignore` traverses the entire file tree - this includes `node_modules`. on a typical npm project:

- 50,000+ files in node_modules
- 10,000+ directories
- memory consumption scales with file count
- causes OOM on large dependency trees

### the OOM chain

```
route.bind.set
  → enumFilesFromGlob({ glob: '**/.route/.bind.*.flag', cwd: process.cwd() })
  → fast-glob traverses node_modules
  → 50k+ stat calls
  → memory exhaustion
```

## .pattern

```ts
// 👎 bad - scans all of node_modules
const files = await enumFilesFromGlob({
  glob: '**/.route/.bind.*.flag',
  cwd: process.cwd(),
  dot: true,
});

// 👍 good - excludes node_modules
const files = await enumFilesFromGlob({
  glob: '**/.route/.bind.*.flag',
  cwd: process.cwd(),
  dot: true,
  ignore: ['**/node_modules/**'],
});
```

## .the second bound — a `**` walk from the repo root does not follow links

`ignore` bounds the dirs a walk names. it cannot bound the dirs a walk reaches through a **link**:
globby follows symlinked dirs by default, and this repo holds links into `dist/`, into peer trees,
and out of the tree. a link that leads back up the tree is a cycle the walk never leaves.

measured on 2026-11-29: the instinct cites glob `**/.skepticism/**`, walked from the repo root with
links followed, grew the daemon's heap past 2 GB and killed it with `FATAL ERROR: … heap out of
memory` about a minute after each boot. the same walk with `isLinkFollowed: false` returned in
96 ms.

```ts
// 👍 good - the records it seeks live in real dirs, so the walk never descends a link
await enumFilesFromGlob({
  glob: '**/.skepticism/**',
  cwd: repoRoot,
  ignore: ['**/node_modules/**'],
  isLinkFollowed: false,
});
```

⇒ a walk whose targets sit **behind** a link on purpose (a role's briefs, reached through
`.agent/repo=*/role=*` → `dist/`) keeps the default. scope its `cwd` or its glob to that link
instead of `**` from the root.

## .when

always add `ignore: ['**/node_modules/**']` when:
- `**` recursive glob is used
- `cwd` is `process.cwd()` or repo root
- glob searches for config/flag files

## .exception

explicit scoped globs are fine:
```ts
// ok - cwd is already a specific directory
await enumFilesFromGlob({ glob: '*.md', cwd: input.route });
```

## .enforcement

unbounded `**` glob without ignore = **BLOCKER**
a `**` glob from the repo root that follows links, where its targets never sit behind one = **BLOCKER**
