# Implement — merge hold

> Paths in this file are relative to this file.

> Read when the human gives a merge hold (`../SKILL.md`); re-Read it after any
> compaction.

A merge hold is the human's in-session instruction not to merge. It is never
relayed to a subagent, labelled or written to GitHub.

## Scope

- A hold the human gives with a run, or with no scope named, holds for that
  run, every `/loop` tick included, and ends with it.
- A hold the human gives for the session ("merge nothing without me today")
  holds for every `/loopkit:implement` run of the session until the human
  lifts it. A run that starts under it honours it from its start.

## Solo run (`/loopkit:implement <issue-number>`)

Stop the run before the merge fence: report the open PR and its `$wt`, both
left in place.

## Milestone run

Ending the run honours the hold, between waves or mid-wave: dispatch nothing
more (no fix dispatch or re-dispatch), review or merge no `pr-open` PR yourself
(no step-3b review or merge), tell the human in-flight subagents may still
merge (interrupt them to stop that), and end the run once they return,
reporting the open PRs. A `pr-open` issue left so keeps its `$wt` (no cleanup).
A run that starts under the hold ends the same way before any dispatch.

## Under `/loop`

The hold holds every tick: each ends the same way before any dispatch until
the human lifts it or stops the loop.

End of merge-hold rules.
