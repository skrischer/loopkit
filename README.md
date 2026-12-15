# loopkit

Spec-driven loop engineering for Claude Code. Six skills take a project from
zero to attended development loops — tech-stack-agnostic, with GitHub issues,
milestones, and a project board as the mandatory state machine.

- `/loopkit:inception` — Phase-0 dialog: vision, constitution, prior-art,
  architecture, roadmap, workflow contract, optional design and release
  contracts (`docs/design.md`, `docs/release.md`), project board, permission
  settings, CLAUDE.md wiring. On existing projects (`--here`) it runs as a
  loop-readiness check and closes only the gaps. Idempotent.
- `/loopkit:plan` — one planning cycle: readiness -> spec (incl. human
  prerequisites) -> one human stop, the spec-acceptance gate -> milestone +
  roadmap link on the spec branch -> one squash-merge (the merge is the
  acceptance — specs carry no lifecycle marker) -> issues with `Depends on:`
  edges + board entries.
- `/loopkit:implement` — orchestrate one milestone: build the issue DAG from
  the `Depends on:` edges and fan out in-session subagents along the unblocked
  frontier -> bootstrapped worktree -> implement -> verify -> PR -> in-session
  agent review -> autonomous merge. Ownership, not claiming — the orchestrator
  is the sole dispatcher. One human stop: the milestone QA gate. Also drives a
  single issue or a `track:adhoc` fast-lane issue solo.
- `/loopkit:design` — optional planning-time design step: reads `docs/design.md`,
  accepts or produces a design, hands off one committed file referenced by the
  spec and reviewed at the spec-acceptance gate. Skipped when a change has no UI
  surface and needs no clarifying visualisation.
- `/loopkit:roadmap` — prior-art-driven idea-sparring loop on an already-loop-ready
  project: per idea offers a research mode, spars the idea against prior art, then
  seeds one or more roadmap phases with backing prior-art. Records any
  foundation-doc impact onto the seeded phase; runs no readiness sweep.
- `/loopkit:ship` — cuts a release: bumps the version, updates the changelog,
  tags, and publishes a GitHub release per the project's `docs/release.md`;
  `--dry-run` previews without publishing.

## The loop model

One attended interactive Claude Code session supervises the loops
(subscription auth — no headless mode, no API keys, no detached
schedulers), synchronized only through GitHub. Name the phases to plan;
the session does the rest and reports the results:

```
/loopkit:plan <phase...>          # plan: roadmap phase -> accepted spec + milestone -> issues
/loopkit:implement <milestone>    # implement: one milestone's issue DAG -> merged PRs -> QA gate
```

The session plans in the session and runs each milestone's issues in
subagents, so planning the next phase and implementing the last one run
side by side. Once you accept a spec at its gate, the session goes on to
implement its milestone. It stops at the two human gates and starts
`/loopkit:ship` only when you invoke it. An independent milestone can run
in parallel in a second session. The project's `CLAUDE.md` carries this
supervisor role, so it survives a compaction.

The exact loop prompts live in each project's `docs/workflow.md` (Loops
section). Machine gates run per PR (single Verify command + agent review);
human gates run per milestone (spec acceptance with prerequisites handover,
milestone QA from the spec's Verification section). Blockers only a human can
clear are parked (`blocked:human` label + comment), never fatal:
`gh issue list --label blocked:human` is the delivery queue. A request the loop
does not wait for appears as one `Needs you:` line.

## Status pane

In a loopkit project, the plugin ships a read-only status view, a Claude Code
mod, that answers "what needs me?" without looking it up. It opens beside the
chat at session start. Under the repo line a dim header line shows the session's
heartbeat, and the pane has five sections:

- **Needs you** — what waits for the human: a milestone ready for QA, an open
  spec-acceptance PR, issues labelled `needs:planning` or `blocked:human`, an
  open `AskUserQuestion`, and any `Needs you:` line from the session's last
  answers.
- **Milestones** — each open milestone with a progress bar, closed/total and
  percentage, plus how many issues are in flight and blocked (a living-spec
  milestone shows its closed count).
- **Running** — the session's subagents and background tasks, with their age.
- **Events** — the newest eight session events, one line each with its time:
  an issue closed, a failed `gh pr merge`, a subagent that failed or was
  stopped, a stopped task, an auto-mode denial, a compaction and a usage limit.
  The issue or PR an event is about carries its title; a repeat collapses into
  one row with `×n`.
- **Up next** — the unblocked issue frontier, then the roadmap phases not yet
  planned.

The header line reads `working <age>` while a turn runs, else `idle <age>`, then
`last text <age> ago` and `<n> compacted`, for example `idle 3m · last text 1m
ago · 1 compacted`. After a usage-limit stop it opens with `limited until
<time> ·` (or `limited ·` when no reset time is known) in the warning colour,
and the status line opens with the same stop. The stop clears when a reading puts
every usage window under 100 % or its reset time has passed. Context fill and
the usage windows are not drawn: Claude Code's own status line shows them.

The status line carries a one-line summary: `loopkit: <n> need you · #<m>
<closed>/<total> · <n> running` (Claude Code adds the `loopkit: ` lead).

The status line stays text.

A click on a number shows its details; ctrl+click opens GitHub. The details
are an issue's or PR's body and last comments, or a milestone's issues. `Back`
returns.

`/loopkit-status` opens the pane and refreshes it from GitHub, even mid-turn.
Otherwise it refreshes every two minutes, after a turn (at most once every 15
seconds) and after a `gh pr merge`.

The engine seats the pane that opens unasked only on a terminal of at least 144
columns, and keeps it waiting below that; once you have opened it, it stays from
110 columns.

The pane is read-only: it reads GitHub through `gh` read commands and the
session through its hooks, writes nothing to GitHub or disk, and offers only
open and refresh, plus the links the terminal opens and the detail view. It is
active only in a loopkit project (a working directory whose `docs/workflow.md`
has `# Workflow contract` as its first heading) and stays silent elsewhere.
Verified on Claude Code 2.1.334; mods are on by default from 2.1.287.
Where Claude Code does not recognise a terminal's link support, the numbers are
plain text; `FORCE_HYPERLINK=1` turns the links on for a terminal that supports
them.

## Requirements

- `gh` CLI authenticated with `repo` and `project` scopes.
- A GitHub repository per project; issues, milestones, and a Project board are
  mandatory — they are the loops' durable state machine.
- Project permissions are written per project by inception into
  `.claude/settings.json` (plugins cannot ship permission rules). Its deny
  rules are the enforced source for the constitution hard limits, plus the
  stack's destructive database commands.

## Install

```
/plugin marketplace add /path/to/loopkit
/plugin install loopkit@loopkit
```

Enable at user scope to make the skills available in every project; then run
`/loopkit:inception` (greenfield) or `/loopkit:inception --here` (existing
project) per project.

After a plugin update, run `/loopkit:inception --here` in each existing project.
Its readiness check finds what the new version expects (for example the
`## Supervisor` section in `CLAUDE.md`) and adds only that.
