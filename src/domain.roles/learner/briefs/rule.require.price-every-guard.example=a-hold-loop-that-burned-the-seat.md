# rule.require.price-every-guard.example=a-hold-loop-that-burned-the-seat

2026-11-21, uladkasach/nheuron, a director seat, the director stop guards.

## .what happened
the seat pledged a token cut to 4.5M/h. it burned 16.9M in about 1.45h, about 11.7M/h (read: git.crew.tokens burndown over that window).
each stop guard held the reply on its own verdict. on a box at load 58 to 64 on 12 cores, many verdicts lagged one reply. so one fix often drew the next hold.
every held reply re-sent about 350k of context. a one-line mend cost a full call.

## .the cost
the cut missed by about 2.6x. the seat counted its replies as cheap, since each text was short.
the next hour, with the cause named, still read about 9M/h (10.1M over that hour): a seat that knows the cause cannot cure it by conduct while each hold still forces a reply.

## .the lesson
each guard was priced alone, by wall and cpu. none was priced by the context its forced reply re-sends, or summed with its peers against the seat budget. the row for stop guards in the parent rule closes that gap.

parent: `rule.require.price-every-guard.md.min`
