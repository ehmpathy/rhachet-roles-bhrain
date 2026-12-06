# domain.term.choice.reason: probe

## .etymology

a probe is an instrument sent into a space you cannot see, which returns what it found. the
research route already names its stones for it (`1.x.probes.aim`, `2.probes.emit`,
`4.probes.remit`), and its yields `q$N.probe.research.response`. the word was in use before any
code named it. this cluster records it once the session-name transformers made it a part of
declared operation names (`getAllProbeSessionNames`, `getOneProbeSessionPrefix`).

the rejected words:

- `query`: it names the string a search runs. one probe may run many queries
- `lookup`: it names one read. a probe reads a dozen sources and returns a yield

## .evidence

- scenario: one question → one subagent → one bhrowser session (`<prefix>-v1-q$N`) → one yield.
  the 1:1:1:1 chain is why a session name carries the question number, and why the init draws a
  name per probe
- invariant: a probe never shares a session with another probe. the session prefix is drawn so
  that every probe name in a route holds its own browser port

## .boundary

`research`, not `route`: a probe exists only inside a research route's emit and remit rounds. the
driver's route stones have no probes.
