# rule.require.evals-as-case-files

> **an eval's data lives in case files a pr diff renders whole, never nested in a test file.**

an **eval** = a set of cases a brain is judged against: a reply and its labels, a turn and the
text a judge must see, a prompt and its expected verdict.

```
case=<id>.input.given.<md|json|jsonl>   # the input, as the brain or step meets it
case=<id>.input.context.json            # optional: every other input a case carries
case=<id>.output.expected.<json|md>     # what must come out
```

the paved tool `rhx fixture.pairs.split` writes `.input.given.<ext>` for the `--ext` you pass
(`md`, `json`, or `jsonl`; default `md`), `.input.context.json`, and always `.output.expected.json`.
`.output.expected.md` is for a case written by hand whose expected output is prose, as in
`src/domain.operations/instinct/.test/assets/turns/`; the tool never writes one.

## .why

- a reviewer reads a case as the brain reads it: a `.md` reply renders as prose, not as an
  escaped string inside a ts array
- one case per file set ⇒ a diff that adds, cuts, or relabels a case touches only that case
- a label change and a code change land in different files, so neither hides in the other's diff
- ⇒ an eval nobody can review is an eval nobody can trust

## .the test

> **can a reviewer read one case, input beside expected, without a read of any test code?**

yes → case files · no → split them out.

| when… | then… |
|---|---|
| you write an array of cases a brain is judged on | 🔴 split it into case files |
| a case carries fields beyond input and expected | they go to `case=<id>.input.context.json`; never drop one |
| an expected output is empty | keep the file, empty; absence reads as a forgotten half |
| a loader reads the cases | it fails loud on a case with an input and no expected, or the reverse |
| you convert extant nested data | prove parity (same cases, same results) before you cut the old fixture |
| the spec is a one-line transformer case | inline is fine; that is a spec, not an eval |

paved: `rhx fixture.pairs.split` turns a nested array into case files (plan by default).

worked examples: `src/infra/brain/.test/instinct.replay/` (26 cases, read by
`getAllInstinctReplayCases`) · `src/domain.operations/instinct/.test/assets/turns/`.

blocker: eval cases nested in a test file · a case file set with one half absent.
false positive: a data-driven unit spec of a pure transformer, one short line per case.

⇒ see also: `rule.prefer.data-driven` (mechanic: the shape of a unit caselist) ·
`rule.forbid.itemization-without-coordinates` (librarian: why `case=<id>`).
