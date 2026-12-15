# rule.always.place-each-cure-by-role-context-and-depth

> **each cure names where it lands before it lands: the target role, the bounded context, the depth (foundation or application), why that role owns it, and the role it must not land in. a cure with no placement line is a guess about where it belongs.**

every proposed cure is reviewed for placement: the right bounded context, the right role by domain, the right depth of generalization.

## .what

one line per cure, in any reflection, plan, or vision that proposes a cure:

```
placement: <role> · <bounded context> · <foundation|application> · <why that role owns it> · not <the role it must not land in>
```

| part | the question | the law it leans on (stated there, never here) |
|---|---|---|
| role | which role's reader acts on this cure, at the moment of need? | `rule.always.cure-a-correction-at-its-class` (a read of who owns the domain, never habit) |
| bounded context | which context's nouns and operations does the cure bind to? | `rule.require.bounded-contexts` (mechanic, ehmpathy) |
| depth | a foundation (the law with no word of today's domain) or an application (the one act it owes in this domain)? | strip every word of today's domain; what survives is the foundation, and the rest is its application |
| why | why does this role own it, and no peer? | each role holds one responsibility; two roles that both own a cure will drift apart on it |
| not | which role would a first thought have picked, and why is it wrong? | the miss this line prevents |

a foundation lands in a general role: one whose readers act across domains (a repo's `role=any`, or a cross-domain role such as the achiever, learner, reviewer, or telepath). an application lands in its domain role and cites its foundation (`cites <role>/<brief>`). a cure that holds both is two cures, and owes two lines. each role the `file:` of the cure lands in owes a line.

## .the three misplacements

| miss | the tell | the cure |
|---|---|---|
| a wrong role | the file lands in a role whose reader never acts on it, or whose seat never boots it | land it in the role that owns the domain; name the role it left in `not` |
| a domain case written into a general role | an application in role=any or in a cross-domain role: every seat pays to boot a case it never meets | land the application in its domain role; the general role keeps the foundation |
| a general law written only as a case | a foundation stated in one domain's words, in a domain role: a second domain meets the defect and finds no law | state the foundation in the general role; keep the case beside it as the application that cites it |

## .the test

> **whose reader acts on this cure, in which bounded context, at which depth, and which role would a first thought have wrongly picked?**

any one unanswered: the cure is not placed.

## .the handoff

the learner cures a correction at its class (`rule.always.cure-a-correction-at-its-class`); this law names where that cure lands. the placement line comes first: a cure written before its role is named lands where the author stood, which is the first of the three misses.

## .enforcement

- a cure with no placement line = **blocker**
- a placement that names a role whose domain does not own the file, or a file in a role no line names = **blocker**
- a domain case in a general role · a general law only as a case · an application that cites no foundation = **blocker**
- a placement with no `not` role, or a `not` role equal to the role = **blocker**
- a bounded context that names none = **nitpick**

🟡 no check reads the line yet, so here the law is fluid: a reviewer grades it where a cure is proposed.

peers: `rule.always.cure-a-correction-at-its-class.md` · `rule.always.reflect-seven-deep-seven-wide.md` · `rule.always.scope-onetime-lessons-to-the-behavior.md`

---

written by human + beaver 🦫
