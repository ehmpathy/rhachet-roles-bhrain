# domain.term: probe

term.chosen   = probe
term.kind     = noun
term.boundary = research
term.synonyms.forbidden:
- lookup
- query        # a probe holds one question; the query is the string its search runs

## .what
one subagent sent to investigate one research question, through its own browser session, which
yields one `probe.vN/q$N.probe.research.response.yield.md`. a round of probes is v1 (emit) or
v2 (remit).

## .refs
- src/domain.operations/research/init/templates/2.probes.emit.stone
- src/domain.operations/research/init/templates/4.probes.remit.stone
- src/domain.operations/research/init/getAllProbeSessionNames.ts — `getAllProbeSessionNames`
- src/domain.operations/research/init/getOneProbeSessionPrefix.ts — `getOneProbeSessionPrefix`

## .reason
- `term=research.probe._.choice.reason.md`
