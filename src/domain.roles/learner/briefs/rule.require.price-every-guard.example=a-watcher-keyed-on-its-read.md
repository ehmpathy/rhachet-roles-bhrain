# rule.require.price-every-guard.example=a-watcher-keyed-on-its-read

date: 2026-11-22 · repo: uladkasach/nheuron · path: `.agent/repo=.this/role=director/skills/director.hooks.watch.operations.sh`

## .what happened

the hook budget watcher prices each guard against its `hooks.yml` line, and opens an incident when a guard sits past its line two turns in a row. it wrote the live median into the incident `--what`. each new median read as a new incident, so one breach opened a fresh incident per tick: 161 open incidents for a handful of guards.

## .the cost

each open incident with no cause blocks every `director.reply` of its seat until a cause is recorded. a seat spent its turns on records for one defect, many times over.

## .the cure

the incident key names the cause, never the measured value: `hooks budget: <rule> <metric> past its <cap> ms line, two turns in a row`. the live median moves to `--why`. one breach is one incident; a new value updates it.

## .the law it shows

a guard that prices other guards is a guard too: its own output has a cost. key what it opens on the stable cause, so the count of records tracks the count of defects.

parent: `rule.require.price-every-guard.md`
