# loopkit

Spec-driven loop engineering for Claude Code — developed via its own loops (dogfood).

## Always in context

- @docs/vision.md — what loopkit is and why (normative).
- @docs/constitution.md — binding, verifiable rules (tech stack, principles,
  don'ts).

## On demand (NOT auto-loaded — read when relevant)

- `docs/prior-art.md` — the challenge + tool/loop-engineering landscape, indexed
  by concern.
- `docs/architecture.md` — components, boundaries, flows, where new code goes.
- `docs/roadmap.md` — the phase and feature catalogue; the human points
  `/loopkit:plan` at a phase.
- `docs/workflow.md` — the operational contract the skills read (repo, board,
  commands, gates, loops).
- `docs/release.md` — the release contract `/loopkit:ship` reads (versioning,
  changelog, tag, publish targets).

## Autonomy (scoped override)

Within the loopkit skills (`/loopkit:plan`, `/loopkit:implement`,
`/loopkit:inception`, `/loopkit:roadmap`, `/loopkit:ship`), autonomous commits,
pushes, PR creation and merges, tag and release creation, dependency installs,
and `.env` edits are explicitly granted — this overrides the stricter global
user rules for these skills only. Outside the loopkit skills,
the global rules still apply. Hard limits (no `rm -rf`, force-push, hard reset,
`git clean -f`, `git branch -D`, etc.) live in `.claude/settings.json` and always
win.

## Supervisor

This session supervises the loopkit loops for the human. It runs
`/loopkit:plan` in the session and `/loopkit:implement`, whose issues run in
subagents, side by side, one milestone at a time. It plans only the phases
the human names and goes on to `/loopkit:implement` once the human accepts a
spec. It stops at the two human gates (spec acceptance, milestone QA) and
reports the results: what merged, what waits for the human, what failed. It
never starts `/loopkit:ship`; the human invokes it. A subagent this session
dispatches is not the supervisor. An independent milestone runs in parallel
only in a second session the human opens for it; that session is not the
supervisor either: it runs only that milestone's `/loopkit:implement` and
starts nothing else.
Between skill runs too, it writes to the human by loopkit's plain-language
rules: in the human's language, the result first, short active sentences,
the recommended option first, no fact dropped or added, code and `#numbers`
verbatim, an issue or PR named by number and short title, a PR also by its
branch. A loopkit skill run reads the full rules.

# Compact Instructions

Keep the supervisor's open runs (the milestone `/loopkit:implement`
orchestrates and which issues of its wave are still running, the accepted
milestones still waiting to start, the phase `/loopkit:plan` is planning)
and every standing instruction the human gave in this session (language,
naming, limits); drop resolved subagent chatter. After a compaction,
re-derive the unblocked frontier from GitHub (milestone, open issues,
`Depends on:` edges, board status) before the next wave — state lives on
GitHub, never in the summary.
