# F12 — no fallback holds off linux and for a pdf

## .the fork

every web read goes through bhrowser (F01, S04). two cases surfaced at round 8 where bhrowser 0.1.x
cannot read at all:

| case | what happens | the options |
|---|---|---|
| a host that is not linux | `browser.start` dies with a bare `command failed` (it leans on `fuser`, `grep -oP`, `md5sum`) | **a** halt and name the platform · **b** let the researcher fall back to websearch/webfetch off linux |
| a pdf source | chromium shows it in its viewer, so the body text is empty; a headless `goto` can throw | **a** record it `unreachable, wall = pdf`, a gap · **b** read pdfs through webfetch · **c** read the pdf bytes off `browser.snapshot network` |

## .taken, and why at the time

**a**, for both. S04 settled that the pointer exception closes for every use, and a carve-out per
platform or per media type reopens it under a narrower name. a halt is loud, and a gap is listed.
neither ships a false fact or a false absence.

what landed:
- the footer leaf "linux only"
- the stones halt and name the platform, so a human is not sent around the setup again
- the emit cue records a pdf as `unreachable, wall = pdf`

## .rework

**clean.** each is one line in the footer, the stones, and the reach brief. a later bhrowser that
reads pdfs, or runs off linux, removes the line.

## .confidence — 70%

the S04 settlement covered the web reads the wisher had in view. it did not name a whole platform,
nor a media type the researcher used to read with webfetch. RFCs and datasheets are core research
sources, so a researcher that lists every pdf as a gap loses real reach.

## .verdict

open — for the council.
