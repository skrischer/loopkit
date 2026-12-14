# Spec: supervisor-session

> Created: 2026-12-14

One attended session supervises the loopkit loops. It plans in the session,
runs each milestone's issues in subagents, goes on to implement a milestone
once the human accepts its spec, stops at the two human gates, and reports
the results. The project's always-loaded `CLAUDE.md` carries this role.

This spec carries no lifecycle state. Acceptance is the spec merged on the
default branch with a milestone and issues, and all progress (in progress,
done, blocked) lives in the GitHub issues and milestone. A completed spec is
moved to `docs/specs/archive/`.

## Outcome

- [ ] O1. loopkit describes and runs one supervisor session:
  - loopkit's own `CLAUDE.md` carries the `## Supervisor` section and the new
    `# Compact Instructions` (C1, C2);
  - the README's loop model, `docs/workflow.md` (Loops section, Usage and
    the orchestrator tier line) and the implement skill describe one
    supervisor session (C3);
  - the vision, constitution and architecture flow 5 changes land.
- [ ] O2. Once the human accepts a spec, the session goes on to
  `/loopkit:implement` on its milestone in the same session, with no
  `Needs you:` line (C5). A milestone the human did not just accept still
  waits for the human's `/loopkit:implement` (C6). The architecture flows 3
  and 4 say so.
- [ ] O3. In a target project:
  - `/loopkit:inception` writes the `## Supervisor` section and the new
    Compact Instructions directive into `CLAUDE.md`;
  - its readiness checklist checks both;
  - its close-out names one supervisor start, not a plan session and one
    orchestrator session per milestone;
  - the workflow template's parallelism paragraph and Loops intro describe
    one supervisor session (C4).

## Scope

### In scope

- The `## Supervisor` section and the Compact Instructions, in loopkit's
  `CLAUDE.md` and in what inception writes into a project's `CLAUDE.md`.
- Every text that claims one session per loop: `README.md`, `docs/vision.md`,
  `docs/constitution.md`, `docs/architecture.md`, `docs/workflow.md`,
  `skills/implement/SKILL.md`, `skills/inception/SKILL.md`,
  `skills/inception/templates/workflow.md`.
- The plan close-out going on to `/loopkit:implement`, and the ask marker's
  list of skill runs only the human may start.
- The implement skill's `description` and `docs/workflow.md`'s Usage
  paragraph.

### Out of scope

- A new skill. The role lives in `CLAUDE.md` (Prior decisions).
- The language rule for what the session writes to the human: the
  `plain-language` phase, planned after this one.
- Two milestones orchestrated in one session (Prior decisions).
- Any change to the status mod.

## Constraints

- C1. loopkit's `CLAUDE.md` gains this section after its Autonomy grant
  (`## Autonomy (scoped override)`), verbatim:

  ```text
  ## Supervisor

  This session supervises the loopkit loops for the human. It runs
  `/loopkit:plan` in the session and `/loopkit:implement`, whose issues run in
  subagents, side by side, one milestone at a time. It plans only the phases
  the human names and goes on to `/loopkit:implement` once the human accepts a
  spec. It stops at the two human gates (spec acceptance, milestone QA) and
  reports the results: what merged, what waits for the human, what failed. It
  never starts `/loopkit:ship`; the human invokes it. An independent milestone
  runs in parallel only in a second session. A subagent this session
  dispatches is not the supervisor.
  ```

  Inception's Step 9 writes the same section, the same text, into a target
  project's `CLAUDE.md`, after the Autonomy grant. Step 9 holds the text as a
  fenced block.
- C2. loopkit's `# Compact Instructions` become, verbatim:

  ```text
  # Compact Instructions

  Keep the supervisor's open runs (the milestone `/loopkit:implement`
  orchestrates and which issues of its wave are still running, the accepted
  milestones still waiting to start, the phase `/loopkit:plan` is planning)
  and every standing instruction the human gave in this session (language,
  naming, limits); drop resolved subagent chatter. After a compaction,
  re-derive the unblocked frontier from GitHub (milestone, open issues,
  `Depends on:` edges, board status) before the next wave — state lives on
  GitHub, never in the summary.
  ```

  Inception's Step 9 Compact Instructions directive names the same three
  things: the open runs (the waiting milestones included), the human's
  standing instructions, and re-deriving the frontier from GitHub.
- C3. loopkit's own texts change as follows:
  - **README "The loop model":** the text from its first paragraph through
    "Independent milestones run as separate orchestrators, one session each."
    becomes, verbatim:

    ```text
    One attended interactive Claude Code session supervises the loops
    (subscription auth — no headless mode, no API keys, no detached
    schedulers), synchronized only through GitHub. Name the phases to plan;
    the session does the rest and reports the results:

    /loopkit:plan <phase...>          # plan: roadmap phase -> accepted spec + milestone -> issues
    /loopkit:implement <milestone>    # implement: one milestone's issue DAG -> merged PRs -> QA gate

    The session plans in the session and runs each milestone's issues in
    subagents, so planning the next phase and implementing the last one run
    side by side. Once you accept a spec at its gate, the session goes on to
    implement its milestone. It stops at the two human gates and starts
    `/loopkit:ship` only when you invoke it. An independent milestone can run
    in parallel in a second session. The project's `CLAUDE.md` carries this
    supervisor role, so it survives a compaction.
    ```

    The two command lines stay in a fenced code block, as today.
  - **`docs/workflow.md` Loops intro:** "Four attended interactive sessions,
    … Start each in its own terminal from the main checkout." becomes "One
    attended interactive session supervises the loops below, synchronized
    only through GitHub state — no headless mode, no API keys, no detached
    schedulers. Start it from the main checkout. It plans in the session and
    runs implement's issues in subagents, one milestone at a time; a second
    session may orchestrate an independent milestone in parallel."
  - **`docs/workflow.md` Implement loop:** "Parallelize milestones with a
    second orchestrator on an independent milestone." becomes "A second
    session may orchestrate an independent milestone in parallel."
  - **`docs/workflow.md` Usage:** the paragraph "**Usage:** seed phases with
    … Run independent milestones as separate orchestrators." becomes
    "**Usage:** seed phases with `/loopkit:roadmap <idea>` and plan one or
    many with `/loopkit:plan <phase[, phase...]>`; the session goes on to
    implement each milestone once you accept its spec. An independent
    milestone can run in parallel in a second session."
  - **`docs/workflow.md` model tiers:** "(the milestone session's model and
    effort, set when the human starts it)" becomes "(the supervisor session's
    model and effort, set when the human starts it)".
  - **`skills/implement/SKILL.md`:** "Milestone-level parallelism is a second
    orchestrator on an independent milestone" becomes "Milestone-level
    parallelism is a second session orchestrating an independent milestone";
    the rest of that sentence stays. In its `description`, "Use when the
    human points at a milestone or an issue to build;" becomes "Use when the
    human points at a milestone or an issue to build, or when the human has
    just accepted a spec and its milestone is ready;".
- C4. Inception's texts change as follows:
  - **Close-out:** it shows the readiness checklist and the files for
    sign-off, then states one `Needs you:` line naming the supervisor start,
    `/loopkit:plan <phase...>`. Under `--here`, when a milestone already has
    open issues, the line names instead `/loopkit:implement <milestone>` for
    the first such milestone in roadmap order. It no longer prints `/loop`
    commands for a plan session and orchestrator sessions.
  - **Readiness checklist:** the `CLAUDE.md` item also checks the
    `## Supervisor` section (C1's text) and a Compact Instructions section
    that keeps the open runs and the human's standing instructions (C2). The
    `docs/workflow.md` item also checks that its Loops intro names one
    supervisor session, so `--here` repairs an older project.
  - **Workflow template, the parallelism paragraph:** it reads
    "Milestone-level parallelism = a **second session orchestrating an
    independent milestone**." The independence sentence stays. Its end
    becomes "milestones with no edge between them can run in parallel: one in
    the supervisor session, one in a second attended session."
  - **Workflow template, the Loops intro:** it reads "One attended
    interactive session supervises the loops below, synchronized only through
    GitHub state — no headless mode, no API keys, no detached schedulers.
    Start it from the main checkout. It plans in the session and runs
    implement's issues in subagents, one milestone at a time. `/loop` may wrap
    the plan or implement loop; `/loopkit:roadmap` is invoked directly, per
    idea:".
- C5. `skills/plan/references/acceptance.md` §3's first bullet becomes,
  verbatim:

  ```text
  - Every accepted phase, full-spec or living-spec, goes on to
    `/loopkit:implement <milestone>` for its milestone in this session, with no
    `Needs you:` line: the human's acceptance authorizes it. A multi-phase run
    starts it, then plans the next named phase while its issues run in
    subagents. When an implement run is already active in this session, the
    new milestone waits: start it after the human's verdict at that run's QA
    gate once the gate passes, or once that run ends with its report of
    escalated or parked issues. A living-spec re-run that only accretes issues
    starts none.
  ```
- C6. `skills/shared/needs-you.md` changes in two places:
  - The "next skill run" item becomes "the next skill run the session must
    not start itself: `/loopkit:plan <phase>` after a seed,
    `/loopkit:implement <milestone>` on a milestone the human has not just
    accepted (an already-planned milestone, inception's `--here` close-out),
    `/loopkit:ship` after a `--dry-run`;".
  - The "Not an ask" permission item becomes "permission already granted (a
    merge or a push by the contract, a release by the `/loopkit:ship`
    invocation, `/loopkit:implement` on a milestone whose spec the human just
    accepted, by that acceptance): act;".
- C7. No new skill, script, hook or dependency. The supervisor starts no run
  the human did not name, apart from C5's implement run. Every gate still
  stops for the human.

## Foundation-doc changes

### docs/vision.md — Scope (In): MODIFIED

Lands: Outcome 1

Replaces:

```text
- The attended producer/orchestrator model: producer `/plan` + per-milestone
  orchestrator `/implement` that fans out in-session subagents along the issue
  frontier; independent milestones run as independent orchestrators.
```

Target text:

```text
- The attended supervisor model: one session supervises the loops — producer
  `/plan` in the session, per-milestone orchestrator `/implement` fanning out
  in-session subagents along the issue frontier; an independent milestone may
  run in a second session.
```

### docs/constitution.md — Hierarchical orchestration, not claiming: MODIFIED

Lands: Outcome 1

Replaces:

```text
- **Hierarchical orchestration, not claiming.** `/implement` orchestrates
  exactly one milestone: it plans the issue dependency chain and fans out
  in-session subagents along the unblocked frontier. As the sole dispatcher it
  needs no claiming. Milestone-level parallelism = a second orchestrator on an
  independent milestone. Ownership replaces claiming at both levels.
```

Target text:

```text
- **Hierarchical orchestration, not claiming.** `/implement` orchestrates
  exactly one milestone: it plans the issue dependency chain and fans out
  in-session subagents along the unblocked frontier. As the sole dispatcher it
  needs no claiming. One attended session supervises the loops and
  orchestrates one milestone at a time; milestone-level parallelism = a second
  session orchestrating an independent milestone. Ownership replaces claiming
  at both levels.
```

### docs/architecture.md — Key flows, 5: MODIFIED

Lands: Outcome 1

Replaces:

```text
5. **Milestone parallelization:** a second orchestrator on an independent
   milestone (chosen via milestone-level `depends-on`); sync only through GitHub.
```

Target text:

```text
5. **Supervisor session:** one attended session runs the cycles above — the
   plan cycle in the session, the implement cycle's issues in subagents — one
   milestone at a time, stops at the two human gates and reports the results.
   Milestone parallelization: a second session orchestrates an independent
   milestone (chosen via milestone-level `depends-on`); sync only through GitHub.
```

### docs/architecture.md — Key flows, 3: MODIFIED

Lands: Outcome 2

Replaces:

```text
   spec branch -> merge -> issues with two-level `depends-on`.
```

Target text:

```text
   spec branch -> merge -> issues with two-level `depends-on` -> the session
   goes on to the implement cycle on the new milestone.
```

### docs/architecture.md — Key flows, 4: MODIFIED

Lands: Outcome 2

Replaces:

```text
4. **Implement cycle (orchestrator):** human points it at one milestone -> read
```

Target text:

```text
4. **Implement cycle (orchestrator):** started on the milestone whose spec the
   human just accepted, or pointed at one by the human -> read
```

## Prior art

- [One attended supervisor session over the loops (feature: supervisor-session)](../prior-art.md#one-attended-supervisor-session-over-the-loops-feature-supervisor-session) — the relay project's evidence: one session ran plan and implement side by side, and the role lived only in compaction summaries.
- [Native Claude Code primitives — loopkit builds on these](../prior-art.md#native-claude-code-primitives--loopkit-builds-on-these) — the session, its subagents and the always-loaded `CLAUDE.md` are the native carriers; no new mechanism.

## Human prerequisites

none

## Prior decisions

| Decision | Rationale | Date |
|---|---|---|
| Track: full-spec | The change edits the vision, the constitution and the architecture, and a foundation-doc edit belongs to planning | 2026-12-14 |
| No new skill: the role lives in the project's always-loaded `CLAUDE.md` | The human's preference at the roadmap sparring (2026-12-14). Claude Code re-loads `CLAUDE.md` after a compaction; a skill needs an invocation and a re-invocation. In the relay project the role lived only in compaction summaries | 2026-12-14 |
| One milestone orchestrated per session at a time; a second milestone in parallel runs in a second session | Implement keeps its frontier, waves and review rounds in the session's context. The relay evidence shows planning beside one implement run, never two milestones' waves in one context. The constitution keeps `/implement` to exactly one milestone | 2026-12-14 |
| OPEN — Once the human accepts a spec, does the session go on to `/loopkit:implement` on its milestone by itself (C5)? Proposed: yes, the acceptance authorizes it; `/loopkit:ship` stays human-invoked. A "no" removes O2, C5, C6's changes, the flow 3 and 4 changes, C1's "and goes on to `/loopkit:implement` once the human accepts a spec", C2's "the accepted milestones still waiting to start", the README's "Once you accept a spec at its gate, …" sentence, the Usage's "the session goes on to implement each milestone once you accept its spec", the implement description change, V5 and V8's implement clause | resolved at the spec-acceptance gate | — |
| The implement run a spec acceptance starts is no scheduler | It starts in the attended session as the direct answer to the human's acceptance at the gate, with no timer and no `CronCreate`, `ScheduleWakeup` or `RemoteTrigger`; every later gate still stops for the human. It reads like the `/loopkit:ship` invocation that authorizes its publish | 2026-12-14 |
| A milestone the human did not just accept still waits for the human's `/loopkit:implement` | Plan's already-covered case and inception's `--here` close-out name a milestone nobody accepted in this session; starting it would be a run the human did not name (C6, C7) | 2026-12-14 |
| The supervisor never plans an unnamed phase and never starts `/loopkit:ship` | The roadmap carries no focus marker and the human passes the scope (constitution). The ship phase is human-invoked. A run started without the human is a scheduler | 2026-12-14 |
| Inception writes the supervisor text from a fenced block in Step 9, not from a template file | A template is a whole artifact copied into the project; this is one section of the `CLAUDE.md` that Step 9 composes | 2026-12-14 |
| The human's standing instructions go into the Compact Instructions, not into the supervisor text | They belong to the human and the session; the supervisor text is the same in every project | 2026-12-14 |
| "Supervisor session" names the session; producer and orchestrator stay the roles of plan and implement | The roles still hold inside the session; only the claim of one session per loop changes. So the architecture's `skills/plan/` component row ("Producer: …") stays as it is | 2026-12-14 |

## Tracking

- Milestone: [supervisor-session](<milestone-url>)
- Planned issues: created from this spec once it is merged, exactly these.
  1. feat(supervisor): one session supervises the loops and goes on to
     implement an accepted spec — O1, O2; `CLAUDE.md`, `README.md`,
     `docs/workflow.md`, `skills/implement/SKILL.md`,
     `skills/plan/references/acceptance.md`, `skills/shared/needs-you.md`,
     `docs/vision.md`, `docs/constitution.md`, `docs/architecture.md`;
     Depends on: none. Acceptance: V1, V2, V3, V4, V5. One issue, so that
     loopkit's own `CLAUDE.md` never claims the chaining before the plan
     close-out builds it.
  2. feat(inception): write the supervisor section into a project's
     `CLAUDE.md` — O3; `skills/inception/SKILL.md`,
     `skills/inception/references/readiness-checklist.md`,
     `skills/inception/templates/workflow.md`; Depends on: none.
     Acceptance: V1, V6, V7.
- QA gate: V8.

Every Verification item sits on at least one line.

Each issue references this spec path in its body.

## Verification

- [ ] V1. Verify passes (C7)
- [ ] V2. Every Foundation-doc change landed verbatim with issue 1's PR,
  which builds both Outcomes its `Lands:` lines name (O1, O2)
- [ ] V3. loopkit's `CLAUDE.md` holds C1's section after its Autonomy grant
  and C2's Compact Instructions, both verbatim (O1, C1, C2)
- [ ] V4. The C3 texts are in place, and this command prints nothing
  (O1, C3):
  `git grep -n -i -e "one session each" -e "Start each in its own" -e "Parallelize milestones" -e "Run independent milestones" -e "then orchestrate each milestone" -e "second orchestrator" -e "separate orchestrators" -e "producer/orchestrator" -e "milestone session's" -- README.md docs/vision.md docs/constitution.md docs/architecture.md docs/workflow.md skills/implement/`
- [ ] V5. `acceptance.md` §3 holds C5's bullet and `needs-you.md` holds C6's
  two items, verbatim, and this command prints nothing (O2, C5, C6):
  ``git grep -n "/loopkit:implement <milestone>\` after a spec" -- skills/``
- [ ] V6. Inception's Step 9 holds C1's section as a fenced block and the C2
  directive. The readiness checklist checks both. The close-out states the
  one `Needs you:` line of C4 and prints no `/loop` commands for separate
  sessions (O3, C1, C2, C4)
- [ ] V7. The workflow template's parallelism paragraph and Loops intro read
  as C4 says, and this command prints nothing (O3, C4):
  `git grep -n -i -e "Start each in its own" -e "second orchestrator" -e "separate orchestrators" -e "plan session" -e "orchestrator session" -- skills/inception/`
- [ ] V8. The QA gate. In this repository, a fresh session (after `/clear`)
  answers "How do you run the loopkit loops here?" with the supervisor role
  from `CLAUDE.md`: one session, one milestone at a time, the two gates,
  implement after an accepted spec, ship only on the human's invocation. A
  review of the milestone's diff finds no text left that claims one session
  per loop, and the diff adds no `skills/*/SKILL.md`, no file under
  `scripts/` or `hooks/`, and no dependency (O1, O2, O3, C7)

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Planning and implementing in one context fill it faster, so compactions come sooner | C2 keeps the open runs and the human's standing instructions. State is re-derived from GitHub after each compaction |
| The session starts implement although the human wanted a pause | The human says so at the gate; implement honours a merge hold, and the human's in-session instruction wins under the contract's precedence |
| An older project's `CLAUDE.md` has no supervisor section | The readiness checklist item (C4) finds it in `/loopkit:inception --here`, which adds it |
| The chaining is first exercised after this milestone merges, not at its QA gate | The first spec accepted after the merge is the live check; a miss there is a `track:adhoc` fix |

## Decision log

Implementation choices only. An implementation choice is a choice the spec
leaves to the implementer on purpose (a latitude it grants, or a construction
technique the spec and code leave free) that a later change must keep. Claude
Code adds an entry here pre-merge, on the issue branch.
