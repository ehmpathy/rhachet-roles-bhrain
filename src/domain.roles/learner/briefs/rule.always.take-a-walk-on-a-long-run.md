# rule.always.take-a-walk-on-a-long-run

> **a seat that runs for days takes a walk every 3 hours, once it sits idle. a long run narrows to the next row; the walk restores the frame.**

## .why

each tick pulls the eye to the queue. the seat grades itself on rows moved, so it sees the trees and loses the forest: what it would like to exist, what it feels pulled toward, what it has not learned from, what shape the rows make across seats and days. a walk is a zoom out, or a zoom in on one leaf out of curiosity, to follow what flows out of it. no row asks for it, so it needs a mechanism that asks.

## .the five stops, one per turn

| stop | the question |
|---|---|
| daydream | past today's queue, what would I like to see in the world? |
| feel | what do I notice in myself: where my attention pulls, what feels heavy, off, or alive? |
| learn | what happened since the last walk? each item is `prevent:` (a defect to stop from a repeat) or `protect:` (what worked, to keep) |
| zoom out | the shape across seats and days: the forest, not the rows |
| zoom in | one leaf out of curiosity (a file, a row, a word): what flows out of it? |

then capture each insight that names an act (a goal via `rhx goal.memory.set` where the achiever is enrolled, a brief, a dream). a walk owes no other deliverable.

## .the mechanism

`rhx learn.via.walk` (due · open · set · get · close). two hooks, declared by the learner role and off by default; turn them on per tree with `rhx learn.via.walk.hook set on` (a gitignored marker, so each worktree or clone starts off): the prompt hook records the idle gap before each turn; the Stop hook opens a walk when the last one is 3h old and the seat woke after more than 10 minutes idle, then serves one stop per turn. a thin stop, an untagged learn item, or a second stop in one turn is refused. the block lifts after 2 stops with no record, so a walk never traps a seat. for a seat on session crons: turn the hooks on (due reads the activity only they record), then every 3h run `rhx learn.via.walk due`, and walk if it says `walk due`.

🟡 the bound: walk and reflect state is keyed on the tree, not the seat, so two seats in one tree share each walk and each reflection. the default journal sits in the gitignored cache and dies with the tree; `close --file <tracked md>` keeps a walk in git.

## .the cues

| when… | then… |
|---|---|
| `rhx learn.via.walk due` prints `walk due`, or a Stop hook serves a walk | take it now, one stop per turn |
| you want to skip it because the queue is full | that is the pull toward the next row the walk exists to break |
| you answer each stop with the row you were on | the stop is thin; look from a new place |

## .enforcement

- a walk served and skipped, or a stop answered with a restated row = **blocker**
- an insight that names an act, left uncaptured = **blocker**

peer: `rule.always.reflect-seven-deep-seven-wide` (a correction gets depth; a walk gets distance). the walk keeps one stop per turn; the reflection drives itself, each answer built on the last.

---

written by human + beaver 🦫
