---
name: design
description: "Optional planning-time design step the planner invokes within the planning cycle when a change has UI surface or a visualisation would materially clarify a decision (flow, state, architecture, concept). Accepts a delivered design or produces one from the spec, iterates to a reviewed result, and hands off a single durable file committed to the repo and referenced by the spec. Reviewed at the spec-acceptance gate as part of the spec package, never a third human stop. Skip when neither applies. Every tool specific comes from the project's `docs/design.md`."
---

# /loopkit:design — produce a reviewed design, committed and spec-referenced

> Truncation guard: if the end-of-skill line is missing from your copy of this skill, it was cut after a compaction — Read ${CLAUDE_SKILL_DIR}/SKILL.md in full before continuing (in a full-file Read, ${CLAUDE_SKILL_DIR} means the directory this SKILL.md sits in).

A sub-step of the planning cycle, invoked by `/loopkit:plan` when a scope has
UI surface or a visualisation would materially clarify a decision (flow /
state / architecture / concept). It owns only the design step: deliver-or-produce
a design -> iterate -> hand off a committed file referenced by the spec. It adds no human
gate — the design rides in the spec package and is reviewed at the existing
spec-acceptance gate. `/loopkit:implement` later consumes the committed artifact.

This is the design-side sibling to `/loopkit:plan` and `/loopkit:implement`.
Like them it reads a contract and never hardcodes specifics — here
`docs/design.md` (the `docs/workflow.md` sibling, produced by
`/loopkit:inception` for projects that enabled the design phase): the medium (tool / MCP), where
designs live, the reviewer, and the handoff form all come from it. If
`docs/design.md` is missing or records `none`, the project did not enable the
design phase: report that and return to `/loopkit:plan` without designing — do
not invent a tool.

Optional, by design surface. A change with neither UI surface nor a decision
a visualisation would materially clarify never reaches this skill (no design
artifact — proportional ceremony). The planner decides the design surface and
points here; this skill does not re-litigate scope.

Autonomy: run the whole step autonomously — read the contract, produce or
ingest the design, iterate, review, commit, hand off. There is no gate here;
the one human review is the spec-acceptance gate `/loopkit:plan` already owns.

Language: all the human reads follows `${CLAUDE_PLUGIN_ROOT}/skills/shared/plain-language.md`, naming included; Read it before the first reply and after a compaction.

## Preconditions

- Invoked from within a planning cycle for a scope with UI surface or a
  decision-clarifying visualisation — `/loopkit:plan` is the caller, the spec for
  the scope is being drafted (or exists in its docs worktree).
- `docs/design.md` resolves and names a tool. Missing or `none` -> report and
  return to the planner; never hardcode a medium.

## 1. Read the contract

- Read `docs/design.md` for every specific: the design medium (tool / MCP),
  where committed designs live in the repo, the reviewer (the in-session review
  path), and the durable handoff form (tokens file / exported image /
  screenshot). Everything tool-shaped comes from here — this skill stays
  tool-free.

## 2. Deliver or produce — bidirectional

Resolve the design through whichever path applies; both end at step 3's review:

- Delivered: the human (or an upstream artifact) already provides a design.
  Ingest it and convert it to the contract's durable form — a file committed to
  the repo. An external-tool share link is the editor's location, not the
  durable form: export it down to the committed file.
- Produced from the spec: no design exists -> generate one from the spec's
  intent using the contract's medium, in-session (subscription auth — never
  `claude -p`, a headless flag, or an API key). This is not UI-only: when the
  scope is a flow, state machine, architecture, or concept, produce a concept
  diagram that settles the decision, in whatever medium `docs/design.md` names.
  Generation reuses the project's design tooling and review primitives named in
  `docs/design.md`; this skill orchestrates the loop, it does not reimplement a
  generator.

## 3. Iterate to a reviewed design

- Review the design with the reviewer named in `docs/design.md`, run
  in-session (the Agent tool / the project's design review path) against the
  spec's intent and the project's design rules. Reuse the in-session review
  primitives — do not shell out to a billed CLI.
- Iterate produce -> review until the reviewer is satisfied. Bounded retry:
  the identical review finding twice in a row stops the step with a resumable
  report handed back to the planner — never grind.

## 4. Hand off — a committed file referenced by the spec

- The durable design form is a file committed to the repo in the location
  `docs/design.md` specifies — a tokens file, an exported image, or a
  screenshot. Commit it on the planning cycle's docs branch (the spec's
  worktree); `/loopkit:plan` operates the worktree via `git -C`.
- Reference it from the spec (a path, not an external URL) so it travels in
  the spec package. An external-tool URL is never the handoff — the tool is the
  editor, the committed file is the source of truth.
- Return control to `/loopkit:plan`: the design is now part of the spec package
  and is reviewed at the spec-acceptance gate with the rest of the spec.
  `/loopkit:implement` consumes the committed artifact for the issues it informs.

## If blocked — report, don't die

- A blocker only a human can clear (the tool needs auth, the contract is
  incomplete, the delivered design cannot be exported to a committed file):
  stop, hand a one-line resumable report back to `/loopkit:plan`, and let the
  planner park it. Never guess a medium, never work around the contract, never
  fabricate a durable form from a URL.

End of /loopkit:design.
