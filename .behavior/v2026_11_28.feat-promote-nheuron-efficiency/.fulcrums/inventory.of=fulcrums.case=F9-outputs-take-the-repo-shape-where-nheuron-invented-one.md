# F9 — outputs take the repo's shape where nheuron invented one; extant first lines stay

## .the fork
three output shapes differ between the nheuron sources and this repo's conventions:

1. `route.stack` printed `🪨 route.stack push …` — 🪨 is the solid-skill glyph, not a role mark
2. the patch's refusals carry the bound route, seat and bind command inline in one long message;
   this repo's `asConstraintErrorHeader` renders a lead, one `key: value` per metadata field, then
   `hint:`
3. the patch's bind output adds a `└─` leaf under stock's flat first line (`bound route: <r>`)

- (a) port each nheuron text verbatim
- (b) take the repo's shape: 🗿 + owl vibe + treestruct for route.stack; lead + metadata + hint for
  the refusals; keep stock's first bind line and add the leaf beneath it

## .taken
(b). route.stack is a new verb with no consumer yet, so its shape is free to set right
(`define.bhrain-repo-mascot`, `rule.require.stdout-is-treestruct`). the refusals keep every word
the suites assert (`<verb> refused`, the bind command, `--bind-key <slug>`, `is not a driver key`),
moved into the slots the renderer already has. stock's first bind line stays, so a reader that
parses line 1 still works; a full treestruct reshape of the bind verbs is out of scope.

## .rework
clean: text constants and their snapshots.

## .confidence
80%. a suite that asserts the nheuron text by `toEqual` (not `toContain`) needs its expected text
moved; that is a test edit with a named proof (a shape decision, here).

## .where
5.1 execution, #870, #871, #872.
