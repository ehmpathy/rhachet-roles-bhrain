# F20 — four lane nitpicks that name this repo's own conventions, held

## .the fork

the `ergo-snapshot-visual-blemishes` lane on 5.3 raised six nitpicks. two were fixed (`url` in prose;
the yield's vague column). four ask to change what this repo declares as its convention:

| nitpick | the ask | the convention it would change |
|---|---|---|
| 1 | rename `BHROWSER_CDP_PORT_BASE` & co | screaming-snake module constants (`SALT_ATTEMPTS_MAX`, `REPEATABLE_CONFIG`); the function is already camel (`asBrowserCdpPort`) |
| 2 | lowercase the doc comments in `getOneProbeSessionPrefix` & co | they are lowercase already; the lane's own snippet shows it |
| 4 | — | the lane records it as *"a positive check; no defect found"* |
| 5 | thin the 🔴/🟡 marks in the briefs | the severity marks every booted brief in this repo carries, per `rule.always.*` and `rule.forbid.*` shape |

- **A** change them here
- **B** hold them, each with its reason

## .taken — B, and why at the time

none names a harm, and three name no defect. to rename the constants, re-case clean comments, or
thin the severity marks would make these files the odd ones out in their own repo.

## .rework — clean

a rename and a mark sweep over four files.

## .confidence — 85%, and why low

`rule.prefer.chill-nature-emojis` does cap emojis at 5–7; a council may want the briefs held to it
even where the repo's other briefs are not.

## .verdict

open — for the council.
