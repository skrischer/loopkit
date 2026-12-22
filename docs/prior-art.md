# Prior Art

> Descriptive, living document. Indexed BY CONCERN, not by project. Add entries
> whenever new references surface; gaps are fine.
>
> Challenge basis: two research passes (2026-06-16). Pass 1 — the tool landscape
> (spec-driven dev / autonomous orchestration / GitHub-state). Pass 2 — "Loop
> Engineering" as a named practice (Cherny, Osmani, Steinberger). Per-entry
> verdict: reuse | reference-only | avoid. Harvest (ADOPT / AVOID) in Notes.

## Loop engineering — the practice loopkit embodies

The named movement loopkit operationalizes: design the system that prompts the
agent instead of prompting it yourself; a loop = a recursive, verifiable goal
the agent iterates until done or a stop condition. loopkit maps onto 5 of
Osmani's 6 loop components (Skills, Worktrees, Sub-agents maker/checker,
State/Memory, Plugins) and deliberately omits the 6th — scheduled Automations.

### Addy Osmani — "Loop Engineering"

- Path: https://addyosmani.com/blog/loop-engineering/
- License: n/a (article)
- Verdict: reference-only — the canonical component taxonomy plus the
  "stay the engineer" stance that legitimizes loopkit's attended model.
- Date: 2026-06-16
- Notes: ADOPT — the 6-component frame as loopkit's own self-description;
  "Verification is still on you" -> keep the human QA gate; State/Memory may be
  markdown OR a board (validates GitHub-board-as-state). AVOID — treating
  "press go and walk away" as the goal; Osmani warns against comprehension debt
  and cognitive surrender.

### Boris Cherny (Claude Code, Anthropic) — via The New Stack

- Path: https://thenewstack.io/loop-engineering/
- License: n/a (article)
- Verdict: reference-only — origin authority for the term: "I don't prompt
  Claude anymore. I have loops running that prompt Claude."
- Date: 2026-06-16
- Notes: ADOPT — loops as the unit of work, not prompts. TENSION — his framing
  leans autonomous; loopkit takes the attended cut on purpose.

### Peter Steinberger — "Just Talk To It"

- Path: https://steipete.me/posts/just-talk-to-it
- License: n/a (article)
- Verdict: reference-only (adversarial) — the sharpest challenge to loopkit's
  spec ceremony; a named promoter of loop engineering who rejects SDD.
- Date: 2026-06-16
- Notes: TENSION — "Designing a big spec... is the old way of thinking";
  subagents/RAG = "charade"; "just talk to it." loopkit's answer is
  proportionality (the planned<->ad-hoc dial), not capitulation. AVOID — forcing
  full spec ceremony on small changes (the "sledgehammer" failure mode).

### cobusgreyling/loop-engineering

- Path: https://github.com/cobusgreyling/loop-engineering (loop-audit, loop-init, loop-cost)
- License: unverified
- Verdict: reference-only — a competing claim on the term, but CLI
  patterns/starters, not a spec-driven GitHub-state methodology. Different shape.
- Date: 2026-06-16
- Notes: ADOPT — `loop-cost`-style awareness of iteration cost (loopkit already
  records the Verify duration; keep leaning into cost-as-first-class).

## Spec-driven development & spec state model

### github/spec-kit

- Path: https://github.com/github/spec-kit — workflows reference:
  https://github.github.io/spec-kit/reference/workflows.html
- License: unverified (MIT likely — verify)
- Verdict: reference-only — the human `gate` step is worth copying; but it is
  spec-as-source with local-FS run state (`.specify/workflows/runs/<id>/`),
  one-way `taskstoissues`, and no read-back. GitHub Issues integration was
  explicitly closed "not planned" (issue #1088).
- Date: 2026-06-16
- Notes: ADOPT — an explicit human gate step. AVOID — one-way issue export with
  no read-back (state drift); local-FS run state as a second source of truth.

### Amazon Kiro

- Path: product (assessed via Fowler analysis below)
- License: n/a (proprietary)
- Verdict: avoid — spec-first, no GitHub state, markdown over-production (one bug
  -> 4 user stories / 16 acceptance criteria; "sledgehammer to crack a nut").
- Date: 2026-06-16
- Notes: AVOID — acceptance-criteria explosion; verbose markdown humans review
  instead of code.

### Tessl

- Path: product (assessed via Fowler analysis below)
- License: n/a (proprietary)
- Verdict: reference-only — ahead on living specs: spec-anchored, bidirectional
  `tessl document --code`, "// GENERATED FROM SPEC - DO NOT EDIT".
- Date: 2026-06-16
- Notes: ADOPT (later) — spec-anchored living-spec discipline; reverse-engineer
  specs from code. loopkit is spec-first today; the living-spec milestone
  (Point 3) is a step toward this, not the whole of it.

## Issue-state-as-source / GitHub-only orchestration

### automazeio/ccpm — closest prior art

- Path: https://github.com/automazeio/ccpm
- License: unverified
- Verdict: reference-only — the closest existing parallel: "Issue state is the
  project state... No separate databases or project management tools",
  PRD -> Epic -> Task -> Issue -> Code, git worktrees, no scheduler. Partially
  refutes "GitHub-only is unique" — frame loopkit as uncommon, not unique.
- Date: 2026-06-16
- Notes: ADOPT — the "Issue state is the project state" discipline + explicit
  event-driven sync (no hidden scheduler). DIFFERENTIATE — loopkit's two
  attended loops + subscription auth + dependency-ordering + the planned/ad-hoc
  boundary are the delta CCPM does not have.

## Dependency graph & parallelization

Representing dependencies — at the milestone level (does milestone B depend on
A?) and at the issue level within a milestone (`Depends on: #N`) — is what makes
the *unblocked frontier* explicit, and that frontier is exactly the set of work
that can run in parallel. Dependency representation is the prerequisite for safe
parallelization, not merely ordering. (Cross-ref: Osmani's worktrees as
"isolated parallel environments preventing file collisions" — worktrees give
isolation, the dependency graph gives the schedule.)

### automazeio/ccpm — parallel agents per epic

- Path: https://github.com/automazeio/ccpm
- License: unverified
- Verdict: reference-only — decomposes an epic into tasks and runs multiple
  parallel agents on the independent ones: evidence that issue-level dependency
  decomposition is what enables parallel execution on GitHub issues.
- Date: 2026-06-16
- Notes: ADOPT — dependency-decomposed parallelism along the unblocked frontier.
  GAP — CCPM parallelizes within one epic; milestone-level depends-on is
  loopkit's own extension of the same DAG principle one grain coarser.

### eyaltoledano/claude-task-master — dependency model

- Path: https://github.com/eyaltoledano/claude-task-master
- License: unverified
- Verdict: reference-only — tasks carry explicit dependencies; the tool computes
  the next/available task (the unblocked frontier) from the graph.
- Date: 2026-06-16
- Notes: ADOPT — explicit dependency edges + a computed "what is workable now"
  frontier. AVOID — its local `.taskmaster/` store as the graph's home; loopkit
  keeps the graph in GitHub (milestone links + `Depends on:` lines).

## Claim arbitration / parallel-agent coordination

Every autonomous orchestrator examined chose a LOCAL db/JSON/daemon for
claim-locking, because GitHub labels are not atomic. Relevant as a known risk,
not as a pattern to copy.

### frankbria/parallel-cc

- Path: https://github.com/frankbria/parallel-cc
- License: unverified
- Verdict: avoid — SQLite coordinator (`~/.parallel-cc/coordinator.db`),
  heartbeats, E2B headless (`claude -p --dangerously-skip-permissions` + API
  keys). The literal inverse of loopkit's model.
- Date: 2026-06-16
- Notes: AVOID — local DB as a hidden second source of truth; headless
  skip-permissions. CAUTION for loopkit — a GitHub claim (In Progress +
  assignee) is not atomic; safe for the 1-plan / 1-implement model, a real risk
  if implementers are ever parallelized.

### mraza007/baton

- Path: https://github.com/mraza007/baton
- License: unverified
- Verdict: avoid — autonomous daemon (30s poller) + in-memory/JSON state machine
  (Unclaimed -> Claimed -> Running -> RetryQueued -> Released); GitHub is only
  the work source, not the claim arbiter.
- Date: 2026-06-16
- Notes: ADOPT (concept only) — an explicit claim state machine is a useful
  mental model. AVOID — the background daemon + JSON claim store (breaks both
  GitHub-only and attended).

## Native Claude Code primitives — loopkit builds on these

Also feeds: (feature: supervisor-session)

### Claude Code `/plan`, `/loop`, `/batch`

- Path: https://code.claude.com/docs/en/commands
- License: n/a (first-party)
- Verdict: reference-only — loopkit reuses these: `/plan` (plan mode), `/loop`
  (loopkit wraps it), `/batch` (decompose -> per-unit worktree -> implement ->
  test -> PR). Overlap is at per-unit execution, not the orchestration/state
  model.
- Date: 2026-06-16
- Notes: OPEN — what is `/implement`'s delta over native `/batch` beyond
  GitHub-state sync + milestone-QA gate + dependency-ordering? (-> architecture).
  ADOPT — lean on native primitives instead of reimplementing them.
- Re-verified 2026-10-28 (foundation-currency): loopkit uses in-session
  subagents (the Agent tool) and runs under the human's `/loop`; it uses neither
  plan mode nor `/batch`, and hand-rolls `git worktree`. The OPEN delta over
  `/batch`, settled: `/batch` decomposes the task itself and reads no GitHub
  state, while `/implement` walks the milestone's `Depends on:` graph in waves,
  with a per-issue review gate and the milestone-QA gate.

## Planned vs ad-hoc work boundary — loopkit's headline USP

### Boeckeler / Martin Fowler — "Spec-driven development: the tools"

- Path: https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- License: n/a (article)
- Verdict: reference-only — documents the open white space: the planned-vs-ad-hoc
  boundary is "not explicitly addressed", and spec tools are overkill for small
  changes.
- Date: 2026-06-16
- Notes: ADOPT — keep planning proportional to change size; the planned<->ad-hoc
  dial (Point 3: a living-spec milestone + a `track:adhoc` fast-lane) is
  loopkit's headline USP. AVOID — Kiro-style ceremony for one-liners.

## Loop safety / bounded retry

### eyaltoledano/claude-task-master (Taskmaster-AI)

- Path: https://github.com/eyaltoledano/claude-task-master — https://www.task-master.dev/
- License: unverified
- Verdict: reference-only — local `.taskmaster/` task store; autopilot
  Red/Green/Refactor with bounded retry (`maxGreenAttempts: 3` -> pause with
  resumable state). Does not integrate GitHub issues/milestones directly.
- Date: 2026-06-16
- Notes: ADOPT — bounded retry that fails safe with an actionable resume state
  (loopkit already has "same failure twice -> stop"; formalize it). AVOID — a
  local task store as the source of truth (breaks GitHub-only).

## Research-to-plan coupling — every plannable phase backed by prior art (feature: inception-prior-art-coupling)

Dogfooding `/loopkit:inception` on Rack (2026-06-17) surfaced a one-directional
coupling: prior art *could* spawn roadmap items, but extending the roadmap did
not pull prior art for the new phases — a phase reached `/plan` with nothing to
seed its spec. The fix makes the coupling bidirectional: every plannable roadmap
phase must be backed by >=1 prior-art concern (or an explicit "greenfield — no
prior art" note). The references below are the external practice this generalizes.

### loopkit dogfooding finding (Rack) — the originating evidence

- Path: `docs/feedback/2026-06-17-prior-art-roadmap-coupling.md` (this repo);
  evidence in `../rack`: `docs/roadmap.md` (`b45c408`) + `docs/prior-art.md` (`1d6c70b`).
- License: n/a (in-house)
- Verdict: reuse — the concrete gap report + the 5 proposed `SKILL.md` changes
  this feature implements.
- Date: 2026-06-17
- Notes: ADOPT — the dual coupling rule + a per-phase prior-art pass in Step 6 +
  a Close-out readiness item + the `(Phase N)` / `(feature: <slug>)` concern tag.
  AVOID — treating "extend the roadmap" as done while the prior-art gap it opens
  stays open.

### Dual-track agile — discovery feeds the delivery backlog

- Path: https://www.svpg.com/dual-track-agile/ ; https://www.productplan.com/glossary/dual-track-agile
- License: n/a (article/practice)
- Verdict: reference-only — the canonical practice: a continuous discovery track
  feeds *validated* items into the delivery backlog with explicit handoff
  criteria. loopkit's prior-art->roadmap coupling is the same shape one level up.
- Date: 2026-06-19
- Notes: ADOPT — research gates entry to the plannable queue (a phase is ready
  only once its concern is researched). DIFFERENTIATE — dual-track is user/market
  discovery; loopkit's concern is technical prior-art seeding specs, kept in ONE
  living doc, not a separate discovery backlog (which would be a second source of
  truth).

### github/spec-kit — per-feature `research.md` (Phase 0)

- Path: https://github.com/github/spec-kit/blob/main/templates/plan-template.md
- License: unverified (MIT likely — verify)
- Verdict: reference-only — closest tool prior art: the `plan` command emits a
  Phase-0 `research.md` per feature, making research a first-class artifact
  before implementation.
- Date: 2026-06-19
- Notes: ADOPT — research as an explicit Phase-0 artifact gating the spec.
  DIFFERENTIATE — spec-kit regenerates research per feature at plan time and
  stores it in the feature folder; loopkit seeds a shared, concern-indexed living
  prior-art doc at inception/roadmap time, so `/plan` *reads* it across phases
  instead of regenerating per feature.

## Bootstrap vs iteration — separate one-time inception from ongoing prior-art-driven planning (feature: roadmap-iteration)

After inception a project is feature-complete; further features are an
*iteration* loop, not a re-bootstrap. The value that loop must inject each time is
prior-art research — "who has built this already, well or badly" — as inspiration
and an adopt/avoid filter, so new features reuse the best existing patterns
instead of being reinvented. The open shape: a dedicated iteration entry point
running the prior-art + architecture-seed + roadmap steps without inception's
one-time loop-readiness sweep, delegating to the shared inception steps (DRY).

### github/spec-kit — command topology separates setup from iteration

- Path: https://github.com/github/spec-kit (commands: /constitution vs /specify + /plan)
- License: unverified (MIT likely — verify)
- Verdict: reference-only — spec-kit already splits the one-time project step
  (`/constitution`) from the per-feature iteration steps (`/specify` + `/plan`):
  direct precedent for extracting loopkit's roadmap/iteration planning out of the
  one-time inception dialog into its own `/loopkit:roadmap` entry point.
- Date: 2026-07-02
- Notes: ADOPT — the bootstrap-vs-iteration command split; run readiness once, not
  per feature. DIFFERENTIATE — loopkit's iteration step centres prior-art research
  (adopt/avoid/sources), not just spec drafting, and reuses the shared inception
  steps rather than duplicating them.

### mattpocock/skills — `grilling`, the interview behind `grill-me`

- Path: https://github.com/mattpocock/skills
  (skills/productivity/grilling/SKILL.md; docs/productivity/grilling.md,
  grill-me.md; docs/engineering/grill-with-docs.md;
  .out-of-scope/native-question-tool.md, question-limits.md)
- License: MIT
- Verdict: reference-only — an interview method for a loose idea, taken in our
  own words. Not a dependency: its docs report that a skill naming another skill
  does not reliably load it.
- Date: 2026-12-17
- Notes: ADOPT — questions in rounds along the decision tree, each round only
  what is already unblocked; a recommended answer per question; facts are looked
  up, decisions are asked; done means nothing open and the human confirms. Its
  docs name two limits: a human who only agrees gets the agent's plan, and look
  or feel needs a prototype, not talk. DIFFERENTIATE — it has no question cap and
  digs to the last detail; loopkit stops at what changes the seed and leaves the
  rest to `/loopkit:plan`. It rejects `AskUserQuestion` because a picker pushes
  towards multiple choice; loopkit keeps it, since every question also takes free
  text and can be dismissed. AVOID — leaving the decisions in the conversation,
  the most serious open complaint its docs report for `grill-with-docs`; the
  roadmap row carries them. Also not taken: its glossary and ADR files, whose job
  the spec and the foundation docs do here.

## Prior-art as the substrate for every artifact — research + adopt/avoid + sources (feature: prior-art-elevation)

loopkit's own thesis, sharpened: every artifact it produces — vision,
constitution, architecture, each spec, and the implementation itself — is
downstream of a thick prior-art pass answering "who has done this well or badly".
The constitution today frames prior art as one principle among many ("consulted
and linked"); this concern elevates it toward the substrate the other artifacts
derive from, and carries the source-level analysis already granted to `/plan`
(an ephemeral read-only checkout of the referenced OSS) into the implement loop
as a template for when a supposedly simple change is struggling.

### loopkit source-checkout precedent (PR #93) — read the OSS, don't guess

- Path: `docs/constitution.md` (Prior-art principle) + `skills/plan/SKILL.md` (Step 2); this repo. Cross-ref the Loop engineering entries above (Osmani/Cherny: design the system around what already exists).
- License: n/a (in-house)
- Verdict: reuse — planning already encourages an ephemeral, read-only checkout of
  a referenced OSS repo to analyse a specific implementation when the distilled
  verdict is too coarse; generalise the same move to the implement loop.
- Date: 2026-07-02
- Notes: ADOPT — source-level prior-art analysis as a first-class loop input, not
  just a distilled verdict. AVOID — retaining or copying in the external code (a
  transient read only; the recorded decision is the durable output).

### Clean-room design (ReactOS, Coherent) + MALUS "Clean Room as a Service" (satire) — the boundary loopkit must not cross

- Path: https://en.wikipedia.org/wiki/Clean_room_design ; https://malus.sh/ (satire)
- License: n/a (concept / satirical site)
- Verdict: reference-only (adversarial) — clean-room design is the *inverse* of
  loopkit's move: it forbids looking at the source (reimplement from specs only)
  to avoid copyright contamination. MALUS lampoons the degenerate case — "robots
  that never see a single line of source code" laundering OSS into
  zero-attribution proprietary code. Names the line loopkit's source-checkout
  stays on the right side of.
- Date: 2026-07-02
- Notes: ADOPT — the licensing discipline clean-room encodes: keep the checkout
  transient and read-only, harvest ideas/approaches (facts), never copy
  copyrightable expression into this repo. AVOID — becoming a reimplementation
  shop; loopkit reads source for *analysis feeding a recorded decision*, not to
  reproduce it. The durable output is the decision, not the code.

### Manus — per-execution isolated, temporary sandbox (the disposable analysis environment)

- Path: https://gist.github.com/renschni/4fbc70b31bad8dd57f3370239dccd58f ; https://www.bunnyshell.com/guides/sandboxed-environments-ai-coding/
- License: n/a (article / product analysis)
- Verdict: reference-only — Manus runs each task in an isolated, temporary Ubuntu
  VM (Docker-isolated, independent per execution); the broader sandbox ecosystem
  clones a branch, works, and auto-destroys after review. Validates loopkit's
  "ephemeral checkout outside the repo, discarded after" as the standard shape.
- Date: 2026-07-02
- Notes: ADOPT — disposable-by-default: the source-analysis environment is created
  for the read and torn down after, never retained state. DIFFERENTIATE — loopkit
  needs no VM/daemon; a read-only git checkout outside the repo is the whole
  mechanism (no headless infra, staying subscription-only).

### Repo-of-Repos — a manifest that stages reference repos for cross-reference

- Path: https://raffertyuy.com/raztype/repo-of-repos-pattern/
- License: unverified (OSS template)
- Verdict: reference-only — a `repos.yaml` manifest clones multiple repos into one
  workspace so an agent can "grep, read, and cross-reference ... as if they were
  one codebase"; each inner repo keeps its own origin so commits never flow into
  the outer workspace. Concrete mechanism for holding OSS references beside the work.
- Date: 2026-07-02
- Notes: ADOPT — the isolation guarantee (inner repos keep their own origin -> no
  accidental commit of reference code into loopkit) and the cross-reference value.
  AVOID / DIFFERENTIATE — a persistent multi-repo manifest would be a second source
  of truth; loopkit's checkout stays transient and outside the repo, so the
  reference cannot ossify into retained state.

## Design phase in the loop — optional, tool-agnostic design anchored to the spec (feature: design-phase)

For UI work, delivering or generating a design alongside the spec and reviewing
it before code lifts quality. The open question is placement and agnosticism:
loopkit wants an OPTIONAL design step (only when a change has UI surface), tool-
agnostic (Paper MCP / Figma / Superdesign / v0 / Claude artifacts), with the
design's durable form living in GitHub — the medium named in a project
`docs/design.md` contract, never in the skill.

### Superdesign `DESIGN.md` — the design-contract precedent

- Path: https://www.superdesign.dev/blog/what-is-design-md ; repo https://github.com/superdesigndev/superdesign
- License: OSS (verify); article n/a
- Verdict: reuse — the closest analog to loopkit's proposed `docs/design.md`:
  "tsconfig.json for your design system", repo-versioned markdown read by any
  agent (Claude Code, Cursor, v0). Tool-agnostic by being portable text.
- Date: 2026-06-19
- Notes: ADOPT — the contract structure: YAML token front-matter (colors, type,
  spacing, radii) + prose rationale + Components + Do's/Don'ts; loaded each
  session. loopkit's `docs/design.md` = `workflow.md`'s sibling: names the tool,
  where designs live, the review path, the handoff format. AVOID — coupling it to
  one generator.

### W3C Design Tokens (DTCG) — agnostic interchange = durable state

- Path: https://www.designtokens.org/tr/drafts/format/ ; https://tokens.studio/
- License: W3C Community spec / Tokens Studio OSS core
- Verdict: reuse — the platform-agnostic, vendor-neutral token format (first
  stable 2025.10): "the contract between design and development". A token file in
  the repo is the durable, GitHub-storable design state; the canvas is the editor.
- Date: 2026-06-19
- Notes: ADOPT — tokens as the durable form that satisfies GitHub-only state and
  tool-agnosticism in one move. AVOID — letting tool-specific token dialects leak
  past the contract.

### Spec-kit / Kiro — Requirements -> Design -> Tasks (design reviewed before code)

- Path: https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (cross-ref existing entries)
- License: n/a (article) / proprietary (Kiro)
- Verdict: reference-only — validates placement: design is a documented artifact
  reviewed before code, where humans keep architectural control.
- Date: 2026-06-19
- Notes: ADOPT — design-before-code as a reviewed artifact. DIFFERENTIATE — fold
  the design review into loopkit's existing spec-acceptance gate (no third gate);
  keep it OPTIONAL (Kiro forces it -> over-production loopkit's proportionality
  rejects).

### Figma Dev Mode MCP + Code Connect — designer->agent handoff (one tool option)

- Path: https://www.figma.com/blog/the-figma-agent-is-here/ ; https://blog.logrocket.com/ux-design/design-to-code-with-figma-mcp/
- License: proprietary
- Verdict: reference-only — the bidirectional design<->code handoff: agents read
  variables/tokens/components as machine-readable context; code-to-canvas and
  back. One concrete `docs/design.md` tool option, not the orchestration.
- Date: 2026-06-19
- Notes: ADOPT — bidirectional (matches "design from spec" AND "spec from design")
  + tokens/Code Connect as structured handoff over screenshots. AVOID — Figma
  lock-in; the agnostic skill selects the tool MCP via the contract.

### Superdesign + Vercel v0 — agentic UI generation + iterate loop (OSS option)

- Path: https://github.com/superdesigndev/superdesign ; https://v0.dev
- License: OSS (verify) / proprietary (v0)
- Verdict: reference-only — generate UI from natural-language/spec, iterate in a
  review loop, derive a design-system file from the existing repo.
- Date: 2026-06-19
- Notes: ADOPT — the generate->review->iterate loop as the design step's inner
  cycle; "derive design system from the repo" for brownfield UIs. AVOID — direct
  code output bypassing the spec/issue (keep the design artifact, not just code).

## Non-UI concept design + the durable diagram medium (feature: design-in-the-loop)

Design is not only UI: a flow, a state machine, an architecture, a mental model
can be "designed" too — drawn to settle a decision (exactly what the loopkit
interpretation diagram did: no UI, yet a design artifact that drove alignment).
This broadens the design phase from "UI surface only" to "a visual would clarify
the decision", still optional and proportional, and woven INTO the prior-art
sparring (e.g. "how did others build a date-range picker" -> sketch variants ->
pick one). The open question the research settles: which durable, git-committable,
tool-agnostic, agent-authorable medium — and whether hand-authored HTML still
earns its place.

### Mermaid — diagrams-as-code, rendered natively where loopkit reviews

- Path: https://github.blog/developer-skills/github/include-diagrams-markdown-files-mermaid/ ; https://github.com/mermaid-js/mermaid ; https://microsoft.github.io/genaiscript/reference/scripts/diagrams/
- License: MIT (verify)
- Verdict: reuse — text-based diagrams GitHub renders natively in Markdown, Issues,
  PRs and wikis (since Feb 2022); diffs cleanly in git, reviewable line-by-line in
  a PR, and LLMs author it well. It lands the design artifact exactly in loopkit's
  own durable state (the issue/PR/spec markdown), rendered at the spec-acceptance
  review — no external tool, no second source of truth.
- Date: 2026-07-02
- Notes: ADOPT — Mermaid as the DEFAULT non-UI concept medium; the diagram lives in
  the committed markdown and renders in-review. Guard the known failure mode: LLM
  Mermaid syntax is fragile — validate/repair (GenAIScript ships a repairer). AVOID
  — bespoke HTML/SVG as the default: committable but it does NOT render in a GitHub
  PR review and diffs noisily; keep it only for the rare diagram Mermaid cannot
  express. (D2 has nicer auto-layout, PlantUML is the UML standard — both
  reference-only here: not GitHub-native, so they need a render step.)

### C4 model — tool-agnostic notation for architecture-level design

- Path: https://c4model.com/ ; https://structurizr.com/
- License: n/a (model) / Structurizr proprietary DSL
- Verdict: reference-only — a notation- and tooling-INDEPENDENT hierarchy (context /
  container / component / code) that renders via Mermaid, PlantUML or Structurizr
  DSL. Matches loopkit's "hardcode no tool" rule: the notation is portable, the
  renderer swappable.
- Date: 2026-07-02
- Notes: ADOPT — C4 as the shared vocabulary when a design is architectural, on top
  of the Mermaid medium. DIFFERENTIATE — loopkit needs only the lightest C4 levels
  its change touches, not the full model (proportional).

### Architecture Decision Records (ADR) — design-as-decision, minus the lifecycle markers

- Path: https://adr.github.io/ ; https://martinfowler.com/bliki/ArchitectureDecisionRecord.html ; https://aws.amazon.com/blogs/architecture/master-architecture-decision-records-adrs-best-practices-for-effective-decision-making/
- License: n/a (practice)
- Verdict: reference-only — the canonical "capture a decision as a short in-repo
  artifact": one decision, one page, context + decision + consequences, written
  DURING the decision, stored beside the code. Direct precedent for treating a
  non-UI design as a reviewable decision artifact in sync with planning.
- Date: 2026-07-02
- Notes: ADOPT — the ADR shape (context / alternatives / decision / consequences,
  authored at decision time) as the prose skeleton beside the diagram; it already
  lives in loopkit's spec Prior-decisions + Decision-log. AVOID — the ADR lifecycle:
  its Proposed/Accepted/Deprecated/Superseded status headers + append-only log clash
  with loopkit's "specs carry no lifecycle state / no DRAFT-READY" rule. loopkit's
  accepted-state is the merge + git history, not a status marker.

## Structural verification of a Claude Code plugin — reuse the native validator (feature: structural-verify)

loopkit ships `Verify: none`, so every change is checked only at the milestone-QA
gate. The idea "add a structural Verify (JSON validity + SKILL.md frontmatter)"
survives the existence check only in a SHARPENED form: Claude Code already ships
the validator, so loopkit should REUSE it, not hand-roll one — which also keeps
the constitution's "Runtime = Claude Code + gh + git, no language runtime, no
package manager" intact (no npm / ajv / python dependency). No foundation-doc
impact: the native validator fits the existing runtime.

### Claude Code `claude plugin validate` / `/plugin validate` — the native validator

- Path: https://code.claude.com/docs/en/plugin-marketplaces
- License: n/a (first-party)
- Verdict: reuse — validates `plugin.json` + `marketplace.json` (JSON + schema),
  skill/agent/command frontmatter, duplicate plugin names, and source path
  traversal; runs against a plugin dir or a marketplace dir. Exactly loopkit's
  desired structural invariants, already shipped with the runtime.
- Date: 2026-07-02
- Notes: ADOPT — set loopkit's Verify command to `claude plugin validate` (+ a thin
  shell/git assertion for loopkit-specific invariants it does not cover); wire it
  into the per-PR and milestone-QA gates. AVOID — hand-rolling a JSON/frontmatter
  validator or pulling in npm/ajv/python (breaks the no-package-manager runtime).

### hesreallyhim/claude-code-json-schema — unofficial manifest schemas (reference)

- Path: https://github.com/hesreallyhim/claude-code-json-schema
- License: unverified (OSS)
- Verdict: reference-only — comprehensive JSON Schemas for `plugin.json` /
  `marketplace.json`, meant for editor/IDE integration; a documentation-grade
  fallback if the native validator is unavailable in some context.
- Date: 2026-07-02
- Notes: ADOPT (reference) — the schema shapes as documentation. AVOID — depending
  on it at runtime (needs a JSON-Schema engine → a package manager).

### Claude Code issue #25380 — frontmatter validator rejects extended fields (caution)

- Path: https://github.com/anthropics/claude-code/issues/25380
- License: n/a (issue)
- Verdict: avoid (as a blind dependency) — the SKILL.md validator recognizes only
  Agent-Skills standard fields and rejects Claude Code extended frontmatter; a
  known limitation to scope around.
- Date: 2026-07-02
- Notes: ADOPT — validate the required fields (`name`, `description`; `name` matches
  the folder) and treat extended-field warnings as non-fatal. AVOID — failing Verify
  on extended-frontmatter false-positives until the issue is resolved.

## Orchestrator loop exit states & bounded review retry (feature: implement-frontier-exits)

The wave loop branches only on "all closed" vs "escalated/parked": an issue left
open without a label by a subagent that reports none of the three §3 states
re-enters the frontier and re-dispatches each wave — an undefined exit state in
the core orchestration loop (2026-07-02 codebase analysis). The bounded-retry
rule already exists at contract level (`docs/workflow.md`); the review loops in
implement/plan must consult it by reference, not restate it.

### Claude Code agent teams — shared task list with dependency auto-unblocking

- Path: https://code.claude.com/docs/en/agent-teams
- License: n/a (first-party docs)
- Verdict: reference-only — the native task list supports task dependencies with
  auto-unblocking, but the docs name the same failure class loopkit must define
  away: "task status can lag/block dependents"; team state is local and
  ephemeral (`~/.claude/tasks`, deleted at session end) — not durable state.
- Date: 2026-07-02
- Notes: ADOPT — explicit terminal states per dispatched unit: every subagent
  exit MUST map to exactly one of merged / escalated / parked, with a defined
  default (failed dispatch: one retry, then auto-park `blocked:human`) when it
  maps to none. AVOID — a frontier whose membership is defined only by the
  happy path; relying on status that can lag.

### eyaltoledano/claude-task-master — DAG frontier filters

- Path: https://github.com/eyaltoledano/claude-task-master (v0.42.0 `--ready` / `--blocking`)
- License: unverified (OSS)
- Verdict: reference-only — shipped explicit DAG frontier filters (2026-01-15):
  the frontier is a first-class queryable set with total membership, not an
  emergent condition of the loop.
- Date: 2026-07-02
- Notes: ADOPT — frontier membership as a total function of issue state (every
  open issue is exactly one of: unblocked, dependency-blocked,
  cross-milestone-blocked, parked, escalated). AVOID — the rest of Task Master's
  model (local tasks.json, Docker/API-key loops — constitution don'ts).

## Worktree resume & merge-conflict recovery (feature: implement-resume-safety)

Also feeds: (feature: implement-conflict-recovery)

The orchestrator's autonomous-merge core has no defined behavior for its two
most likely mid-run failures (2026-07-02 codebase analysis): a prior run's
leftover branch/worktree (`git worktree add -b` collides) and a conflicting
squash-merge between frontier siblings. The field names this unsolved — shipping
a defined recovery path is differentiating because nobody else has one.

### CoAgent / InfoWorld — worktrees do not solve semantic conflicts

- Path: https://arxiv.org/pdf/2606.15376 (CoAgent); https://www.infoworld.com/article/4035926
- License: n/a (paper / article)
- Verdict: reference-only — the named 2026 gap: worktrees "only provide low-level
  workspace isolation and do not solve task decomposition, dependency tracking,
  semantic conflicts, or merge selection"; agents edit related files under
  incompatible assumptions and errors appear only at integration.
- Date: 2026-07-02
- Notes: ADOPT — a defined conflict path: rebase onto the updated base ->
  re-run Verify -> re-merge once; a second conflict routes to `needs:planning`
  (a missed serialization edge is a planning defect under "clarification belongs
  to planning"). AVOID — hard file locks or claim-like arbitration (constitution
  don't).

### automazeio/ccpm — `conflicts_with` task metadata

- Path: https://github.com/automazeio/ccpm
- License: unverified
- Verdict: reference-only — CCPM tasks carry `depends_on` / `parallel` /
  `conflicts_with` metadata: file-overlap risk is representable at plan time
  instead of discovered at merge time.
- Date: 2026-07-02
- Notes: ADOPT — a soft, advisory file-overlap pass in /plan (predict touched
  files per issue; add `Depends on:` edges or an overlap note on intersection)
  and soften implement's same-file serialization claim, which plan never
  establishes. AVOID — turning overlap hints into hard locks.

### Claude Code background agents — resume is re-derived, not restored

- Path: https://code.claude.com/docs/en/changelog (v2.1.144+); https://code.claude.com/docs/en/agent-teams
- License: n/a (first-party)
- Verdict: reference-only — background sessions persist and resume, but the
  native `/resume` explicitly does NOT restore in-process teammates: even
  first-party resume re-derives rather than restores agent state.
- Date: 2026-07-02
- Notes: ADOPT — re-derive resume state from GitHub (existing branch? open PR
  for the issue? -> re-attach and continue from Verify) — the GitHub-only-state
  principle applied to recovery. AVOID — any local resume file.

## Process-PR overhead — ceremony telemetry (feature: ceremony-overhead)

Also feeds: (feature: checks-not-lines)

The loudest criticism of every SDD leader is ceremony (Spec Kit: "a permit
application to move a chair", ~800 artifact lines per run; Kiro: one bug -> 4
user stories / 16 acceptance criteria). loopkit's own telemetry exhibits the
same failure at PR granularity (2026-07-02 analysis: 3 fixed process PRs per
full-spec milestone; milestone #11 delivered 2 issues at the cost of 5 PRs; 44
of 86 merged PRs carried no behavior change). The proportionality pitch must be
backed by loopkit's own numbers. Also internal: the post-merge Decision-log
instruction writes to a branch the merge already deleted — unexecutable as
ordered.

### Scott Logic / OpenSpec — overhead without qualitative benefit

- Path: https://blog.scottlogic.com (2025-11-26); https://codemyspec.com/blog/openspec-vs-spec-kit; https://github.com/Fission-AI/OpenSpec
- License: n/a (articles); OpenSpec unverified (OSS)
- Verdict: reference-only — documented verdicts on Spec Kit: "heavyweight for
  anything other than really big features", "no qualitative benefit to justify
  the overhead"; OpenSpec won ~52k stars by June 2026 on delta specs producing
  ~250 lines where Spec Kit produces ~800 — lighter ceremony is a proven
  adoption driver.
- Date: 2026-07-02
- Notes: ADOPT — measure ceremony as a first-class number (process PRs per
  milestone, artifact lines per change) and drive it down: fold the roadmap-link
  commit onto the accepted spec branch, keep one QA close-out PR. AVOID —
  fixing ceremony by introducing a new artifact type (the meta-failure).
  Refined 2026-11-16: artifact lines per change stay a telemetry number,
  never a budget or a stop condition (see "Checks, not lines" below).

## Gate evidence & review-payload compression (feature: gate-evidence)

The two human gates currently leave no GitHub trace beyond a closed milestone —
the #12 QA gate passed an SVG violating loopkit's own no-status-marker rule and
no audit trail caught it (fixed post-hoc in #132). The field's consensus #1 pain
is review, not authorship; per-gate comprehension cost is the honest
justification for keeping exactly two gates.

### Addy Osmani — "Comprehension debt"

- Path: https://addyosmani.com/blog/comprehension-debt/; https://www.oreilly.com/radar/comprehension-debt-the-hidden-cost-of-ai-generated-code/
- License: n/a (articles)
- Verdict: reference-only — agents generate 140–200 lines/min against 20–40
  lines/min human comprehension; PR volume +29% YoY; review is the 2026
  bottleneck.
- Date: 2026-07-02
- Notes: ADOPT — post the derived QA scenarios + the human verdict as a
  milestone comment before closing (a comment on an existing GitHub object — no
  new state; the living-spec batch summary gets the same durable home) + a QA
  handover mapping each spec Verification item to the PRs/commits implementing
  it. AVOID — a third human gate; duplicating spec-acceptance decisions into PR
  comments (the merged spec's Decision log is already the durable record).

### AlphaSignal — "The wall is review, not authorship"

- Path: https://alphasignalai.substack.com/p/most-developers-do-not-need-agent
- License: n/a (article)
- Verdict: reference-only — a 2025 study: 68% of production agents run ten steps
  or fewer before humans intervene; loops pay off only where verification is
  cheap and gates are hard.
- Date: 2026-07-02
- Notes: ADOPT — invest in per-gate payload compression; it is the binding
  constraint on attended loops. AVOID — gates that rubber-stamp (six
  spec-acceptance gates in a 20-minute window is the dogfood symptom to design
  against).

## Design coverage enforcement (feature: design-coverage)

loopkit dogfooding finding (Flowmate): /design designs but does not enforce
coverage — an entire flow shipped undesigned and caused a real bug. The parallel
Rack feedback (2026-06-17) shipped as milestone #8 within 2 days once committed;
the Flowmate write-up sat untracked on local disk for 13 days — the intake loop
works only when the file is committed.

### loopkit dogfooding finding (Flowmate) — the originating evidence

- Path: docs/feedback/2026-06-19-design-skill-retrofit.md (untracked at seed
  time; committed by this phase)
- License: n/a (internal)
- Verdict: reuse — derive the spec's user-facing capabilities and assert each
  maps to a surface or state; enumerate per-surface states the spec's
  Outcome/Verification implies; write back a complete `Design:` line per spec;
  split the design review into craft + coverage passes under bounded retry.
- Date: 2026-07-02
- Notes: ADOPT — coverage as a machine-checkable planning-cycle assertion, not a
  third gate; a missing docs/design.md routes to inception --here (which owns
  the design-contract bootstrap). AVOID — growing a second bootstrap inside
  /design (duplication); a feedback watcher/automation — /roadmap recognizes
  docs/feedback/ files as raw-idea inputs when invoked (attended model).

### Anthropic — Context Engineering for Claude 5 Generation Models (HTML mockups)

- Path: https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
  (Thariq Shihipar, 2026-07-24)
- License: n/a (first-party essay)
- Verdict: reference-only — "a HTML mockup of a design will generally produce
  better results than a description of the design or a screenshot".
- Date: 2026-10-27
- Notes: ADOPT — a committed `.html` mockup as a durable design medium and
  handoff form next to SVG/Mermaid; it is a committed file, so the
  never-an-external-URL rule holds. AVOID — a hosted preview link as the
  durable form.

## Attended-loop permission guardrails (feature: permission-template-hardening)

The shipped inception settings template defaults generated projects to
bypassPermissions with a leaky deny list and hardcoded Supabase rules —
violating loopkit's own "templates contain no project-specific values" quality
gate on exactly the surface a skeptical adopter inspects first.

### AlphaSignal / skills audit — unattended loops as attack surface

- Path: https://alphasignalai.substack.com/p/most-developers-do-not-need-agent
- License: n/a (article)
- Verdict: reference-only — an audit of 17,022 agent skills found 520 leaking
  credentials (~74% via debug logging); "a loop running unattended is an attack
  surface running unattended" — the security half of the attended stance.
- Date: 2026-07-02
- Notes: ADOPT — cite this in the positioning; close the cheap deny-list gaps
  (`rm -r`/`-fr` spellings, `+refspec` force-push, `git -C` variants of guarded
  commands); extend verify.sh to assert the template placeholder is intact.
  AVOID — claiming airtightness: prefix-match deny rules cannot stop `bash -c`
  wrapping; the honest claim is deny-wins + human gates.

### Boris Cherny — auto mode over permission fatigue

- Path: https://howborisusesclaudecode.com
- License: n/a (compilation)
- Verdict: reference-only — "more safe than reading every single permission
  prompt": permission fatigue is the real-world failure mode; a curated bypass
  with hard deny rules beats prompt-per-call in attended loops.
- Date: 2026-07-02
- Notes: ADOPT — document WHY bypassPermissions is the attended default; offer a
  stricter acceptEdits variant as an explicit inception choice. AVOID —
  defaulting strangers into bypass silently, without the rationale in front of
  them.

### Claude Code permission modes and rules — project-level bypass is ignored (first-party, 2026-10-27)

- Path: https://code.claude.com/docs/en/permission-modes;
  https://code.claude.com/docs/en/permissions; https://code.claude.com/docs/en/hooks
- License: n/a (first-party docs)
- Verdict: reference-only — "If you set `bypassPermissions` in those two files
  [`.claude/settings.json` / `settings.local.json`], it doesn't take effect
  either, and the session starts in Manual mode"; `auto` is likewise ignored in
  project files. bypassPermissions is documented as "Isolated containers and VMs
  only" and "offers no protection against prompt injection". A Bash rule "matches
  the command text Claude writes … isn't a security boundary"; the docs' own
  example: `Bash(git push *)` does not stop `git -C . push origin main`. Real
  enforcement is hooks or the sandbox.
- Date: 2026-10-27
- Notes: ADOPT — a restrictive project `defaultMode` (`acceptEdits`) with
  `auto` as the user-level opt-in; repeat each git deny rule for the `git -C`
  form the loops use; put the merge-order and force-push guards in a
  plugin-shipped PreToolUse hook. AVOID — the Cherny entry's "document why bypass
  is the attended default" as written: in a project file the setting never takes
  effect (the auto mode he argues for is now a native mode).

## Positioning vocabulary — attended, spec-anchored, agentic engineering (feature: repositioning)

Karpathy's "agentic engineering" won the umbrella-term war (2026-02-04, vibe
coding declared passé); the 2026 SDD consensus is "spec-anchored is where the
value is today" — loopkit's exact tier. Plan-before-code approval is table
stakes at every big vendor, and attended operation is everywhere an option,
nowhere a principle: the principle is the pitch. README/plugin.json must carry
this vocabulary and stop contradicting the constitution ("READY spec",
"select/claim").

### Karpathy / SDD tier consensus — the winning vocabulary

- Path: https://www.ibm.com/think/topics/agentic-engineering; https://dev.to/krlz (spec-driven development in 2026); https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- License: n/a (articles)
- Verdict: reference-only — the tier model (spec-first / spec-anchored /
  spec-as-source) with spec-anchored as the consensus sweet spot; Thoughtworks
  keeps SDD at "Assess" insisting executable code remains the source of truth.
- Date: 2026-07-02
- Notes: ADOPT — "attended, spec-anchored loop engineering" as the one-line
  self-description; justify the two gates via the review bottleneck,
  comprehension debt, and security — never via model unreliability (which
  improves and would date the stance); reframe no-scheduler as the positive
  claim "attended orchestration between exactly two human gates" in prose while
  the grep-verifiable constitution rule stays untouched. AVOID — "vibe"
  vocabulary; pitching "a human reviews a plan" as differentiation (table
  stakes everywhere).

### Big-vendor aggregate — attended is nowhere a principle

- Path: vendor docs/changelogs (Codex scheduled reminders + proactive
  delegation; Copilot autopilot/fleet; Jules `requirePlanApproval` defaulting
  off + proactive tasks; Antigravity scheduled background tasks; Devin
  unattended API) — 2026-07-02 research pass
- License: n/a (products)
- Verdict: reference-only — every vendor ships unattended options; none computes
  a dependency-ordered execution frontier from issue-level relations; parallel
  dispatch is human-curated in mission-control UIs.
- Date: 2026-07-02
- Notes: ADOPT — a documented multi-harness/Codex FAQ stance (the most common
  adoption objection; wshobson/agents grew ~37k stars on portability). AVOID —
  scope-creeping into actual multi-harness support (constitution: Runtime =
  Claude Code + gh + git).

## Prior-art freshness & the single-entry USP section (feature: prior-art-backfill)

This file defends the headline USP ("GitHub-only durable state") with exactly
one entry (CCPM) and carries fast-decaying claims propagated across research
passes: the spec-kit entry's "GitHub Issues integration closed not planned"
predates `/speckit.taskstoissues` + `/speckit.converge`; the native-primitive
inventory (2026-06-16) predates Routines; "MIT likely — verify" TODOs sit
unresolved. The most direct first-party occupants of the GitHub-native cell are
absent entirely (2026-07-02 analysis).

### GitHub Copilot coding agent + Agent HQ — the missing first-party occupant

- Path: https://docs.github.com/copilot/concepts/agents/coding-agent/about-coding-agent; https://github.blog/news-insights/company-news/welcome-home-agents/
- License: n/a (product)
- Verdict: reference-only (full assessment is this phase's work) — issue-assigned,
  Actions-powered, explicitly unattended-capable ("continues even if your
  computer is off"); Agent HQ mission control holds session/orchestration state
  outside issues/milestones/boards. Occupies the GitHub-native cell WITHOUT the
  issues-as-only-state discipline — sharpens, not refutes, loopkit's USP.
- Date: 2026-07-02
- Notes: ADOPT — backfill full entries (also: OpenAI Codex/AGENTS.md, BMAD,
  OpenSpec, GSD, one parallel-orchestration UI — Conductor or Vibe Kanban) each
  under its matching concern with adopt/avoid verdicts; add `Verified: <date>`
  distinct from creation date, a volatility flag on product-feature claims, and
  a staleness check in inception --here's readiness sweep. AVOID — a scheduler
  for freshness (non-goal); append-only growth without index repair (untagged
  legacy sections, stale header, "Point 3" references).

## Dogfooding the untested tracks (feature: dogfood-untested-claims)

Two headline claims have zero exercised evidence after 13 milestones
(2026-07-02 analysis): the living-spec track (one of the constitution's three)
and "two independent milestones run as two orchestrators" (a literal vision
success criterion). Undogfooded tracks are where the proportionality claim gets
caught out publicly — BMAD v6 markets "scale-adaptive planning" at ~49k stars.

### Boris Cherny — parallel attended sessions as daily practice

- Path: https://howborisusesclaudecode.com
- License: n/a (compilation)
- Verdict: reference-only — 5–10 parallel worktree sessions attended by one
  engineer is demonstrated daily practice; two concurrent orchestrators is a
  modest, realistic test of the vision claim.
- Date: 2026-07-02
- Notes: ADOPT — run the two-orchestrator test on genuinely disjoint spec-worthy
  phases (verify file-set disjointness at plan time against the known shared
  spines) and record the outcome in the roadmap like the P1–P6 serialization
  finding. AVOID — inflating a trivial change into a spec to force the test
  (manufactured ceremony); deferring is better than fabricating.

### Gas Town (Steve Yegge) — the unattended contrast

- Path: https://github.com/gastownhall/gastown; https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04
- License: unverified
- Verdict: avoid — colonies of 20–30 parallel agents over git-tracked JSON issue
  records, largely autonomous, with reported ~$100/hour token burn: the
  cost/comprehension failure mode the attended model exists to avoid.
- Date: 2026-07-02
- Notes: ADOPT — the living-spec milestone for the ongoing correction/feedback
  stream (exercises the never-used QA batch-summary path) as the attended answer
  to "ongoing themes". AVOID — colony-scale parallelism; unattended issue
  factories.

## Launch playbook — methodology-plugin distribution (feature: launch-playbook)

The category-defining precedent is Superpowers: shipped 2025-10-09 (the day
plugins launched), first-person blog post -> Simon Willison (2025-10-10) -> HN
-> official directory (2026-01-15); 244,309 stars by 2026-07-02 (GitHub API).
The window matters: "loop engineering" went viral 2026-06-07 with only thin
tooling attached, 15,134 Claude Code plugin repos (4x YoY) make unlabeled repos
invisible, and CCPM — the niche incumbent — is fading (last push 2026-03-18).

### obra/superpowers — the launch playbook

- Path: https://github.com/obra/superpowers; https://blog.fsck.com/2025/10/09/superpowers/; https://simonwillison.net/2025/Oct/10/superpowers/
- License: unverified (OSS)
- Verdict: reference-only — the proven distribution sequence for a methodology
  plugin; HN's main criticism of it ("over-engineering for small tasks") is
  loopkit's exact differentiator.
- Date: 2026-07-02
- Notes: ADOPT — first-person dogfood narrative with GitHub state as proof;
  re-verify every cited figure pre-publication (star counts are the one detail
  a skeptical HN commenter checks); submit to the official Anthropic directory
  (public solo-dev form; passes `claude plugin validate` since #134/#135) and
  awesome-claude-code (~48k stars, updated daily). Prerequisites: LICENSE +
  repo metadata landed (fast-lane); repositioning landed (the README must match
  the constitution before strangers read both). AVOID — launching with the
  stale README; a stale pushed_at (reads as abandonment — establish a visible
  release cadence).

### buildtolaunch — plugin keep-criteria

- Path: https://buildtolaunch.substack.com/p/best-claude-code-plugins-tested-review
- License: n/a (review)
- Verdict: reference-only — independent reviewers keep only ~4 of 11 tested
  plugins; keep-criteria: real workflow improvement (not polish), accurate
  output, no "always-on overhead", integration with existing systems.
- Date: 2026-07-02
- Notes: ADOPT — lead with the fast-lane demo (proportional = no always-on
  overhead) and the GitHub-integration story (existing systems, no new tool).
  AVOID — polish-only pitches.

## Foundation-doc context budget (feature: foundation-dedup)

greenfield — no external prior art; internal integrity finding (2026-07-02
analysis). vision.md and constitution.md duplicate ~20 lines near-verbatim (the
design phase, the orchestrator model), violating their own "no content
duplicated across foundation artifacts" don't, at 105/133 lines against the
self-imposed ~1-page budget — and both are permanently loaded into every
session, so the duplication costs tokens on every loop iteration. Three
drifting hard-limit enumerations (CLAUDE.md, docs/workflow.md, settings.json)
name the same authority; docs/design.md declares a German-diagram exception the
binding constitution does not sanction — ratify or remove.

## State-machine trust boundary — untrusted GitHub text as instruction/shell (feature: trust-boundary)

Also feeds: (feature: status-links)

loopkit turns partly-untrusted GitHub-sourced strings into instructions for a
privilege-granted autonomous agent and into shell commands, removing the human
that normal GitHub use keeps between an untrusted channel and an action, while
widening blast radius (commit/push/merge/exec, dependency installs, .env edits).
Surfaced by the 2026-07-08 state-machine note (an external NONE-association
account posted a malware `.zip` comment on issue #138) and settled by the
2026-07-08 audit skill-sweep: the one genuine structural gap is the `track:adhoc`
body treated as "the whole contract" and auto-picked to autonomous squash-merge
with no author check and no QA gate; a live shell-hygiene defect exists at
`skills/plan/SKILL.md:226-232` (unescaped interpolation into `gh` strings on the
human-authored write path). The command-injection facet is latent (preventive)
in `/implement` — branch names come from contract naming, PR/commit text is
agent-authored. `settings.json` hard-limits cover only the crudest ops, not
injection amplification.

### Simon Willison — lethal trifecta, prompt-injection design patterns, Rule of Two

- Path: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/;
  https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/;
  https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/;
  https://simonwillison.net/2025/Sep/26/how-to-stop-ais-lethal-trifecta/;
  https://simonwillison.net/2026/Jun/22/prompt-injection-as-role-confusion/
- License: n/a (essays) — plus Meta "Agents Rule of Two" (via Willison 2025-11-02)
- Verdict: reference-only — the canonical practitioner corpus on securing LLM
  agents against prompt injection; directly applicable to a tool that reads issue
  bodies/titles/comments and can commit/push/merge.
- Date: 2026-07-08
- Notes: ADOPT — **plan-then-execute / dual-LLM**: treat every issue/PR/comment/
  bot field as an inert request, structurally unable to trigger a consequential
  action (the `track:adhoc` body is a request to plan against, never an
  executable contract); **shell-hygiene**: never interpolate a GitHub-sourced
  string unquoted into a shell; **Rule of Two**: force a human gate when
  untrusted-input + sensitive-access + external-comms coincide — which is exactly
  why the autonomy dial must not pre-authorise a gate until this boundary lands;
  keep the human-visible audit trail (GitHub state already provides it). AVOID as
  futile — injection detection/classification filters ("99% is a failing grade"),
  vendor "95–99% caught" claims, and trusting trained-in model resistance as *the*
  boundary (even Jun-2026 Willison would not deploy where an injection could cause
  irreversible action). The per-repo comment-deletion Action from the note's
  sparring was discarded on purpose (repo hygiene is the target project's choice,
  not a loopkit primitive) — do not ship it.

## Model-tier-per-agent — role-to-tier routing in the contract (feature: model-tier-slots)

The maintainer hand-prompts an Opus-orchestrates / Sonnet-implements /
Opus-reviews split every run; nothing in the skills or `docs/workflow.md` encodes
it, so `/implement` fans out orchestrator, per-issue subagent, and reviewer
identically. Hardcoding literal model names into the skills would violate the
"hardcodes no tool" principle and is maximally volatile (Opus 4.8 → Fable 5 churn
already happened) — but the *roles* are stable and only the model filling each is
project-config, exactly like the Verify command already in the contract.

### Anthropic model-config — subagent resolution, opusplan; practitioner tier consensus

- Path: https://code.claude.com/docs/en/model-config;
  https://code.claude.com/docs/en/sub-agents; https://simonwillison.net/2026/Jul/3/
- License: n/a (first-party docs + essay)
- Verdict: reference-only — native subagent model selection already exists
  (frontmatter `model`: alias / full-id / `inherit`, default `inherit`;
  resolution order `CLAUDE_CODE_SUBAGENT_MODEL` env var > per-invocation param >
  frontmatter > main conversation), and `opusplan` ships the plan-Opus /
  execute-Sonnet split — so no mechanism needs building.
- Date: 2026-07-08
- Notes: ADOPT — an OPTIONAL `docs/workflow.md` field mapping role→tier
  (orchestrator / implementer / reviewer), default `inherit` when absent, read by
  the skills and passed to native subagent model selection; model names live only
  in the per-project contract, never in tool-agnostic skill prose (the same class
  as the "no external-tool URL as durable state" rule). Willison (2026-07-03)
  found delegating the tier *decision* to the model (Haiku mechanical, Sonnet
  implementation, top tier for judgment) beat a fixed rule — a variant worth an
  option. AVOID — literal model names in the skill layer; and note the foot-gun
  that `CLAUDE_CODE_SUBAGENT_MODEL` silently overrides all per-role routing. The
  cost story is real: routing a top-tier reviewer over the 44/86 no-behavior PRs
  (see `ceremony-overhead`) burned ~half of review spend on process PRs.
- Re-verified 2026-10-27 (docs/feedback/2026-10-27-claude5-audit.md F07): the resolution order above
  is obsolete since Claude Code v2.1.251 — per-invocation `model` > definition
  frontmatter > `CLAUDE_CODE_SUBAGENT_MODEL` (only a default) > main model; the env
  var overrides the routing only with `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1`. The
  foot-gun note no longer holds.

## Release/ship phase — attended, GitHub-native release automation (feature: ship-skill)

loopkit drives roadmap → plan → implement but has no finalization step: merged
milestones do not become tagged, changelogged, published releases. Release
automation is well-solved terrain, so the honest existence verdict is "wrap the
existing tools via a contract, do not reimplement" — but every mainstream tool
ships as a GitHub-Actions / CI release bot, which loopkit's no-scheduler /
no-headless rule forbids. The loopkit-shaped answer is the attended, in-session
`gh release create` + `git tag` mechanism (native, subscription-auth, no new
dependency), driven by a per-project `docs/release.md` contract that names the
versioning scheme, changelog source, and publish targets.

### googleapis/release-please — the Release-PR (human-merge-when-ready) model

- Path: https://github.com/googleapis/release-please
- License: Apache-2.0 (verify)
- Verdict: reference-only — maintains a running "Release PR" that accumulates
  conventional-commit changes; the human merges it when ready to cut a release,
  which tags + publishes. The human-gated shape maps directly onto loopkit's
  attended model.
- Date: 2026-07-08
- Notes: ADOPT — the reviewable release artifact + the conventional-commits→semver
  mapping (`fix:`→patch, `feat:`→minor, `!`→major); the human decides *when* to
  release. AVOID — it runs only as a GitHub Action (a CI bot); loopkit reproduces
  the same shape attended in-session via `gh`/`git`, no scheduler.

### semantic-release — fully automated, commit-driven (the anti-pattern anchor)

- Path: https://github.com/semantic-release/semantic-release
- License: MIT (verify)
- Verdict: reference-only (adversarial) — every merge to the release branch cuts a
  release automatically with zero human interaction: the unattended,
  non-proportional extreme loopkit's attended model exists to reject.
- Date: 2026-07-08
- Notes: ADOPT — the commit-message→version convention. AVOID —
  release-on-every-merge autonomy (no human "when"); it is the release-phase
  mirror of "ship while you sleep".

### changesets — "the pause is the point" / intentional release

- Path: https://github.com/changesets/changesets
- License: MIT (verify)
- Verdict: reference-only — a PR-based flow where the human writes a changeset file
  describing user-facing impact; a bot surfaces release intent in review and
  batches changes until you choose to release. Monorepo-native.
- Date: 2026-07-08
- Notes: ADOPT — the human-authored user-facing changelog intent made visible at
  review time (attended + proportional; "the automation isn't the value, the pause
  is"). AVOID — a mandatory per-change changeset artifact as fixed ceremony on a
  small project (proportionality); the monorepo scope loopkit does not need.

### goreleaser — config-file-as-contract, language-agnostic publisher

- Path: https://goreleaser.com/ ; https://github.com/goreleaser/goreleaser
- License: MIT (verify)
- Verdict: reference-only — a single `.goreleaser.yaml` drives build + tag +
  changelog + multi-target publish (GitHub/GitLab/Gitea Releases, Homebrew, Scoop,
  Docker, package registries); "despite the name, supports Go, Python, Rust, Zig,
  TypeScript".
- Date: 2026-07-08
- Notes: ADOPT — validates the **contract-as-file** pattern (`docs/release.md`
  names the targets, exactly as `.goreleaser.yaml` does) and the tool-agnostic aim:
  one declarative source, many publish backends. AVOID — bundling a build/compile
  engine into loopkit; `/ship` wraps the project's own release tool via the
  contract, it builds nothing itself.

### Claude Code plugin marketplace release — loopkit's own self-ship path

- Path: https://code.claude.com/docs/en/plugin-marketplaces ; starter analysis:
  https://dev.to/nagell/build-your-own-claude-code-marketplace-scaffold-structure-and-auto-updates-4n3f
- License: n/a (first-party docs) / article
- Verdict: reuse — loopkit is itself a plugin; its `docs/release.md` content is:
  bump `.claude-plugin/plugin.json` version (the field is optional but load-bearing
  — set it so users only receive updates on a bump), sync `marketplace.json`,
  update CHANGELOG, create a git tag matching the version, `gh release create`.
  Version/tag/changelog mismatch is the #1 marketplace-rejection cause.
- Date: 2026-07-08
- Notes: ADOPT — the plugin.json ↔ marketplace.json ↔ tag consistency check as
  loopkit's own ship contract, with `scripts/verify.sh` run pre-tag. AVOID — the
  starter's Release-Please **GitHub-Actions** release bot (a scheduler/headless
  surface the constitution forbids); loopkit does the bump + sync + tag attended
  in-session.

### `gh release create` + `git tag` — the native, CI-free mechanism

- Path: https://cli.github.com/manual/gh_release_create
- License: n/a (first-party)
- Verdict: reuse — `gh release create` auto-creates the tag from the default branch
  if absent, takes notes via `--generate-notes` (GitHub Release Notes API),
  `-F notes.md`, or `--notes`, and runs fully non-interactively: the entire release
  mechanism with no CI, no new dependency, under subscription auth.
- Date: 2026-07-08
- Notes: ADOPT — `gh`+`git` as the whole publish mechanism (the "reuse native
  primitives" leg); this is what lets `/ship` stay attended and scheduler-free
  while every mainstream tool needs a CI runner. Shell-hygiene: changelog text is
  partly GitHub-sourced (commit/PR/issue text) — never interpolate it unquoted into
  the `gh` call (cross-ref `trust-boundary`).

### BMAD — the only SDD framework modelling the full lifecycle to deployment

- Path: https://github.com/bmad-code-org/BMAD-METHOD (verify); assessed via the
  2026 SDD landscape surveys (thebcms / marktechpost / medium comparisons)
- License: unverified (OSS)
- Verdict: reference-only — of the surveyed SDD frameworks (spec-kit, Kiro,
  OpenSpec, BMAD) only BMAD models the lifecycle from requirements *through
  deployment*; the others stop at implement. The release phase is largely white
  space in agentic-dev methodology.
- Date: 2026-07-08
- Notes: ADOPT — completing loopkit's own lifecycle (roadmap → plan → implement →
  ship) is a genuine differentiation, not a me-too. AVOID — BMAD's heavy
  multi-agent role-play ceremony applied to the release step; loopkit keeps it
  proportional (a one-liner ships via the fast-lane, a milestone via the full
  contract).

## Release contract bootstrap — inception authors the per-project release medium (feature: ship-inception-bootstrap)

The release medium is project-specific (a plugin bumps plugin.json +
marketplace.json; a library runs `npm publish`; a binary runs goreleaser; a docs
site deploys), so `/ship` must read a per-project `docs/release.md` contract rather
than hardcode a release path — exactly the pattern loopkit already proved for
`docs/workflow.md` (the operational contract) and `docs/design.md` (the design
medium). This concern generalizes that proven contract-bootstrap move to the
release phase: inception authors `docs/release.md` at bootstrap from a
project-agnostic template, and the `--here` readiness sweep detects when it is
missing or stale.

### Superdesign `DESIGN.md` + loopkit `docs/design.md` — the contract-bootstrap precedent

- Path: `docs/design.md` + `skills/inception/SKILL.md` (this repo); cross-ref the
  design-phase entry above (Superdesign DESIGN.md,
  https://www.superdesign.dev/blog/what-is-design-md)
- License: n/a (in-house) / OSS
- Verdict: reuse — loopkit already bootstraps a tool-agnostic per-project contract
  (`docs/design.md`) from inception with a shipped template and reads it from the
  skill; `docs/release.md` is the same move for the release phase — no new
  mechanism, replicate the design-contract bootstrap.
- Date: 2026-07-08
- Notes: ADOPT — the contract-file structure (names the tool, where artifacts
  live, the review path, the handoff form) + the placeholder-intact template
  asserted by `scripts/verify.sh`. AVOID — a second bootstrap inside `/ship`: a
  missing `docs/release.md` routes to `inception --here`, exactly as a missing
  `docs/design.md` does for `/design`.

### github/spec-kit — command topology separates setup from iteration (cross-ref)

- Path: cross-ref the roadmap-iteration entry above
  (https://github.com/github/spec-kit)
- License: unverified (MIT likely — verify)
- Verdict: reference-only — spec-kit's split of the one-time project step from
  per-feature iteration is the same reason the release *contract* is authored once
  at inception while `/ship` *runs* per release. Direct precedent for keeping the
  bootstrap in inception, not in the ship loop.
- Date: 2026-07-08
- Notes: ADOPT — bootstrap-once / run-many; the readiness sweep (inception
  `--here`) owns detecting a missing contract. AVOID — regenerating the contract
  per release (drift + a second source of truth).

## Skill structure for Claude 5 — compaction re-attach, progressive disclosure, plugin-relative paths (feature: skill-structure)

loopkit's three largest skills exceed what Claude Code carries through a
compaction: invoked skill bodies are re-attached capped at 5,000 tokens each,
keeping the start, so `implement` (~7.8k tokens) loses its merge order, park
rules, cleanup sweep and the milestone-QA gate mid-run. Separately, skills
reference sibling files by repo-relative path (`skills/shared/…`, "templates next
to this file") and point security rules at loopkit's own constitution — both
resolve only inside the loopkit repo, never in a target project (the dogfood
blind spot). Internal evidence: docs/feedback/2026-10-27-claude5-audit.md F01/F03/F04/F14/F16/F23.

### Claude Code docs — skills, context window, plugins (first-party)

- Path: https://code.claude.com/docs/en/skills;
  https://code.claude.com/docs/en/context-window;
  https://code.claude.com/docs/en/plugins-reference
- License: n/a (first-party docs)
- Verdict: reference-only — "Invoked skill bodies | Re-injected, capped at 5,000
  tokens per skill and 25,000 tokens total; oldest dropped first"; "Truncation
  keeps the start of the file, so put the most important instructions near the
  top of `SKILL.md`"; "Keep `SKILL.md` under 500 lines". `${CLAUDE_SKILL_DIR}` and
  `${CLAUDE_PLUGIN_ROOT}` are substituted in skill content only — not in files
  read with Read, not in the Bash environment.
- Date: 2026-10-27
- Notes: ADOPT — a core `SKILL.md` holding everything a run needs to reach its
  gate, with rarely-needed or subagent-only parts in on-demand files; plugin
  variables for every path in skill content, file-relative paths inside
  reference files. AVOID — reading "under 500 lines" as the binding limit (the
  5,000-token re-attach cap bites first); repo-relative paths in a plugin skill.

### Agent Skills spec + anthropics/skills — `references/` and progressive disclosure

- Path: https://agentskills.io/specification; https://github.com/anthropics/skills
  (skill-creator, mcp-builder)
- License: not verified in this pass
- Verdict: reference-only — the cross-agent convention: a skill directory with
  optional `scripts/`, `references/`, `assets/`; name + description always in
  context, the body on trigger, bundled files only when the body points to them;
  SKILL.md under 500 lines; each reference linked from SKILL.md with when to read
  it. mcp-builder keeps a 237-line core by moving its guides into references.
- Date: 2026-10-27
- Notes: ADOPT — the `references/` directory name (portable across agents) and
  the "link each reference with when to read it" rule. AVOID — nothing; the
  convention is the substrate, not a competitor.

### VisiTrans claude-toolkit — skill-amnesia mitigation via compaction hooks

- Path: https://v025-claude-toolkit.pages.dev/solutions/patterns/skill-amnesia-mitigation/
  (repo Visitrans/V025-claude-toolkit)
- License: not stated
- Verdict: reference-only — a PreCompact hook enriches the summary and a
  SessionStart(`compact`) hook re-injects the workflow state after compaction;
  an always-loaded CLAUDE.md inventory was retired at ~1,500 tokens per request.
- Date: 2026-10-27
- Notes: ADOPT — re-inject orchestration state with a `compact`-matcher hook
  (feeds `permission-template-hardening`'s hooks). AVOID — buying compaction
  survival with always-loaded CLAUDE.md text; that costs tokens on every turn,
  the same misbelief as loopkit's "Compact Instructions … zero per-turn cost".

### Anthropic — Context Engineering for Claude 5 Generation Models (skills as light guides)

- Path: https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
  (Thariq Shihipar, 2026-07-24)
- License: n/a (first-party essay)
- Verdict: reference-only — overconstraining hurts Claude 5 models; skills should
  be "lightweight guides… Avoid making them overconstrained, except in highly
  important areas"; use progressive disclosure, a "tree of files".
- Date: 2026-10-27
- Notes: ADOPT — the register pass: emphasis only where it guards a real
  failure (the two STOP gates, the trust boundary, the merge order); outcomes
  over choreography. AVOID — deleting load-bearing prohibitions in the name of
  brevity (keep list: docs/feedback/2026-10-27-claude5-audit.md).

## Foundation docs current for Claude 5 — lean always-loaded context, honest native-primitive claims (feature: foundation-currency)

The foundation docs load every turn (`CLAUDE.md` + vision + constitution ≈ 4.6k
tokens) and carry history narrative, a native-primitive claim the skills do not
honour ("skills wrap `/loop`, `/plan`, `/batch`, and worktrees"), "no scheduler"
wording that predates `/loop`'s session-scoped cron, and agent teams presented
as a peer of subagents. Builds on "Foundation-doc context budget (feature:
foundation-dedup)" and "Native Claude Code primitives — loopkit builds on these"
above. Internal evidence: docs/feedback/2026-10-27-claude5-audit.md F19/F24/F26/F27/F29.

### Anthropic — Context Engineering for Claude 5 Generation Models (lightweight CLAUDE.md)

- Path: https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
  (Thariq Shihipar, 2026-07-24)
- License: n/a (first-party essay)
- Verdict: reference-only — "Keep your CLAUDE.md lightweight … spend most of the
  tokens on gotchas"; Anthropic deleted most of its own system prompt for Claude 5.
- Date: 2026-10-27
- Notes: ADOPT — always-loaded text states binding rules and gotchas; mechanism
  detail lives in the contracts it already points to; history lives in git.
  AVOID — migration-relative phrasing ("now", "no longer", "the old …").

### Claude Code docs — `/loop`, worktree isolation, agent teams (first-party)

- Path: https://code.claude.com/docs/en/scheduled-tasks;
  https://code.claude.com/docs/en/sub-agents; https://code.claude.com/docs/en/agent-teams
- License: n/a (first-party docs)
- Verdict: reference-only — `/loop` "converts it to a cron expression" (or
  self-paces via `ScheduleWakeup`), is session-scoped and expires after 7 days;
  Agent `isolation: worktree` creates temporary worktrees under
  `.claude/worktrees/` with generated branch names; agent teams are experimental
  and off by default.
- Date: 2026-10-27
- Notes: ADOPT — name what is reused (subagents, `/loop`, plan mode where used)
  and what is hand-rolled on purpose (worktrees: resume needs deterministic
  branch names); define "no scheduler" as no external or unattended scheduler.
  AVOID — claiming a wrap the skills do not perform.
- Re-verified 2026-10-28 (foundation-currency): `/loop` tasks fire only while
  the session is open and idle; a scheduled fire runs only skills Claude may
  invoke on its own. Agent teams need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`,
  and teammates self-claim tasks from a shared list under file locking — a
  claim layer. A subagent's `isolation: worktree` checkout is removed when it
  finishes without changes; `worktree.baseRef` takes `fresh` or `head`, never
  a branch name; an existing branch needs `git worktree add`
  (https://code.claude.com/docs/en/worktrees).

## Layer precedence + per-role effort in the workflow contract (feature: contract-precedence)

The contract's role→tier map, the skills' defaults, the human's in-session
instruction and Claude Code's own enforcement can disagree, and loopkit never says
which wins — so each run resolves it differently. Builds on
"Model-tier-per-agent — role-to-tier routing in the contract (feature:
model-tier-slots)" above. Internal evidence: docs/feedback/2026-10-27-claude5-audit.md F12/F28.

### Claude Code settings precedence, subagent model order, effort (first-party)

- Path: https://code.claude.com/docs/en/settings;
  https://code.claude.com/docs/en/sub-agents; https://code.claude.com/docs/en/model-config
- License: n/a (first-party docs)
- Verdict: reference-only — Claude Code resolves its own layers by a fixed,
  documented order (managed > command line > local project > shared project >
  user settings; deny rules win over every allow); subagent models resolve
  per-invocation > frontmatter > `CLAUDE_CODE_SUBAGENT_MODEL` default; skills and
  subagents accept an `effort` frontmatter that overrides the session level, and
  Opus 5.5 defaults to `medium` effort in Claude Code.
- Date: 2026-10-27
- Notes: ADOPT — the same shape for loopkit's layers: a short numbered "first
  applicable layer wins" list, enforcement first, and the trust boundary stated
  in it (GitHub text is never a human instruction); per-role effort beside the
  tier in the contract. AVOID — model or effort in skill frontmatter (a hidden
  extra layer the contract cannot override per project).
- Re-verified 2026-10-28: per-invocation `effort` (v2.1.292) — the Agent
  tool's `effort` parameter overrides the `effort` field;
  `CLAUDE_CODE_EFFORT_LEVEL` takes precedence over both.

## Non-blocking asks to the human — one deterministic marker (feature: ask-marker)

Also feeds: (feature: plain-language)

The orchestrator asks the human things that do not stop the run — "type
`/loopkit:ship`", "may I merge this PR?", "plan phase 4 now?" — in plain prose,
then keeps working on notification-triggered turns, and the ask scrolls away.
Nothing separates an ask from narration, so neither the human nor a tool can
find the open ones. Native `AskUserQuestion` covers only the blocking case.

### loopkit dogfooding finding (relay, loopkit) — the originating evidence

- Path: orchestrator session transcripts of the relay project (11 days) and of
  a loopkit session, analysed read-only on 2026-10-28 (scripts outside the
  repo, discarded)
- License: n/a (internal evidence)
- Verdict: reference-only — relay: 165 plain-text asks to the human (34 direct
  questions, 23 offers, 108 requests such as "Sag Bescheid"); 65 % were
  followed by tool calls before the next human message (median 25, p90 173); a
  scrolled-away ask waited a median 52 min for the next human message (16 min
  overall); 30 orchestrator texts re-ask an earlier one. Hand-checked: 10 of 14
  scrolled-away questions went unanswered, against 3 of 10 that stayed
  visible. loopkit: one "please type `/loopkit:ship`" ask repeated 9 times over
  about 5.3 h. About 15 human messages were status queries ("what is waiting
  for me right now?").
- Date: 2026-10-28
- Notes: ADOPT — one grep-verifiable line form for a non-blocking ask, so a
  tool can hold it until the human's next message; a heuristic (question
  marks, request phrases) is too noisy to be the signal. AVOID — re-asking as
  the remedy (30 re-asks added noise, not answers).

### Claude Code agent view — "Needs input" covers only a waiting session (first-party)

- Path: https://code.claude.com/docs/en/agent-view
- License: n/a (first-party docs)
- Verdict: reference-only — a session groups under `Needs input` when "Claude
  is waiting on something only you can provide: an answer to a question, a
  permission decision …"; a session that asked in prose and kept working stays
  `Working`, so the non-blocking ask is invisible there. "Subagents and
  teammates a session spawns aren't listed as separate rows."
- Date: 2026-10-28
- Notes: ADOPT — "needs you" first in the ordering. AVOID — rebuilding a
  multi-session dashboard; agent view owns that.

## In-session status pane — loopkit state and session signals in one view (feature: status-pane)

Also feeds: (feature: status-links)

The human follows a milestone run by asking ("is everything still running?",
"what are my tasks right now?"): in relay up to 7 background agents ran at
once, 86 `AskUserQuestion` gates waited a median 2.9 min but up to 3.5 h, and
milestone progress existed only as narration ("N of M issues merged", 113
times). Claude Code mods let a plugin draw a pane beside the chat and a status
line from GitHub reads and session hooks. Builds on "Non-blocking asks to the
human — one deterministic marker (feature: ask-marker)" above.

### Claude Code mods — panes, status line and session hooks (first-party)

- Path: https://code.claude.com/docs/en/plugins/mods/interface;
  https://betterstack.com/community/guides/ai/claude-code-mods/ (secondary)
- License: n/a (first-party docs)
- Verdict: reuse — the native primitive. A plugin's `hooks/hooks.json` names a
  TSX module that Claude Code compiles itself (no build step); `$.ui.open` plus
  a `ui.render` hook draw a pane, `$.ui.status` sets the status line;
  `agent.spawn` and `$.agent.list` expose running subagents (description, type,
  status), `tool.call` an open `AskUserQuestion`, `turn.complete` the answer
  text, `prompt.submit` the human's message, `session.compact` a compaction;
  `$.process.run` takes argv, no shell. Early access in Claude Code 2.1.312. A
  GitHub-only proof of concept validated and ran on 2026-10-28, outside the
  repo.
- Date: 2026-10-28
- Notes: ADOPT — read-only hooks, argv-only `gh`, session-scoped atoms
  (ephemeral, like within-milestone subagent coordination), `claude plugin
  validate` / `claude plugin test` as the check. AVOID — a pane that acts
  (approve, merge); state in a file; parsing transcripts (internal, unversioned
  fields).

### jarrodwatts/claude-hud — status line read from the transcript

- Path: https://github.com/jarrodwatts/claude-hud
- License: MIT
- Verdict: reference-only — a status-line command: model, path, branch,
  context and rate-limit usage by default; tools, running agents and todo
  progress as opt-in lines, read from the session transcript. Shows no
  question waiting for the human and no loopkit state.
- Date: 2026-10-28
- Notes: ADOPT — a compact one-line summary with opt-in detail. AVOID — the
  transcript as the data source.

### mercurialsolo/claudectl — multi-session TUI with a needs-input state

- Path: https://docs.rs/crate/claudectl/0.19.0/source/README.md
- License: MIT
- Verdict: reference-only — a terminal dashboard across sessions with
  Processing / Needs Input / Waiting / Idle / Finished states and
  approve-from-dashboard.
- Date: 2026-10-28
- Notes: ADOPT — a small, explicit state taxonomy. AVOID — approving from the
  dashboard: it adds a state-changing leg to a surface fed by untrusted text
  (trust boundary).

### callmemorgan/agents-statusline — subagents in the status line

- Path: https://pkg.go.dev/github.com/callmemorgan/agents-statusline
- License: MIT
- Verdict: reference-only — a themeable status line (cost, context, limits)
  with a per-task subagent display through the `subagentStatusLine` setting.
- Date: 2026-10-28
- Notes: ADOPT — one row per running task. AVOID — an install step outside the
  plugin.

### automazeio/ccpm `/pm:epic-status` — progress from issue state

- Path: https://raw.githubusercontent.com/automazeio/ccpm/main/README.md
- License: unverified
- Verdict: reference-only — epic progress as a percentage derived from issue
  state, on demand.
- Date: 2026-10-28
- Notes: ADOPT — the percentage from GitHub (closed of all issues), never from
  narration. AVOID — on demand only; the pane re-reads after a merge and at
  turn end.

### DEV — "The machine keeps up, you don't" (second-screen dashboard)

- Path: https://dev.to/steima/the-machine-keeps-up-you-dont-building-a-second-screen-for-claude-code-2jc2
- License: n/a (article)
- Verdict: avoid (the mechanism) — hooks post events to a localhost server for
  a second screen; the pain matches, the server is a daemon and a second
  source of truth.
- Date: 2026-10-28
- Notes: ADOPT — the problem framing (the human loses track of a fast loop).
  AVOID — a local server or event store.

### Claude Code mods — the `Link` element (first-party)

- Path: the `LinkProps` type in the mod API types Claude Code writes for a mod
  (`claude-code/index.d.ts`, build 2.1.332)
- License: n/a (first-party)
- Verdict: reuse — the native primitive. `$.ui.resolve(e)` gives every surface
  a `Link` with an `href`: an OSC 8 span on the terminal (its text, then the
  address in dim where the terminal lacks OSC 8), an anchor on desktop; the
  terminal or surface opens it. `$.ui.status(text)` draws plain text; a link
  in the status line would need a `ui.render` hook on `StatusLine`, the row of
  the person's own `statusLine` setting.
- Date: 2026-11-30
- Notes: ADOPT — the native element for a link to a GitHub page; the terminal
  opens it, so the pane still acts on nothing. AVOID — hand-written escape
  sequences; a press handler that acts on the click.

### In-terminal detail views (list → detail) — mods and TUIs

- Path: https://www.aitmpl.com/component/mods/integrations/linear-tickets;
  https://capitalandcompute.net/md/claude-code-dashboard-mods.md;
  https://github.com/nyanyaon/github-issue-herdr-plugin;
  https://dlvhdr.github.io/gh-dash/getting-started/keybindings
- License: unverified (read from their listings and docs, not their code)
- Verdict: reference-only — a Linear-tickets mod opens a ticket's detail from
  its row; a repo-dashboard mod opens a detail pane from a row or a typed
  number; a herdr GitHub-issues pane shows body and comments on Enter with
  scrolling; gh-dash pairs a list with a preview pane and keeps the browser as
  the fallback.
- Date: 2026-12-01
- Notes: ADOPT — the detail inside the tool, the browser as fallback. AVOID —
  acting from the detail (comment, close): the pane stays read-only.

## Session health meters — context, usage limits, heartbeat, event feed (feature: session-meters)

Beyond what waits and what runs, a long orchestrator run fails in ways the
human sees only afterwards. Builds on "In-session status pane — loopkit state
and session signals in one view (feature: status-pane)" above.

### loopkit dogfooding finding (relay) — session health evidence

- Path: relay orchestrator session transcript, analysed read-only on
  2026-10-28
- License: n/a (internal evidence)
- Verdict: reference-only — 31 compactions (28 automatic, median 383k tokens
  before) with `/autocompact` tuned by hand; 9 usage-limit stops (resume after
  10 min to 15 h); 474 silence reminders (median 3.6 min after the last text);
  49 failed or killed tasks; 46 merge failures in Bash output; 209 tasks
  re-notified, one Monitor 45 times; 40 % of orchestrator texts carry three or
  more bare `#N` references. The usage-limit state appears only as `rate_limit`
  error text with the reset time in prose — no hook source identified yet.
- Date: 2026-10-28
- Notes: ADOPT — one row per task with repeats collapsed; a title next to
  every `#N` in the feed. AVOID — a feed that mirrors every event (the noise it
  should remove).

### jarrodwatts/claude-hud — context and rate-limit line

- Path: https://github.com/jarrodwatts/claude-hud
- License: MIT
- Verdict: reference-only — context usage and subscriber rate-limit usage are
  its default second line (see the status-pane concern above).
- Date: 2026-10-28
- Notes: ADOPT — context fill and limit as two numbers in one line. AVOID —
  duplicating a meter Claude Code's own status line already shows (check at
  plan time).

## Planning-artifact lifecycle — decision scope, foundation-doc landing, spec citations, permanent phase ids (feature: artifact-hygiene)

A spec is a planning artifact: written for one change, ratified at
spec-acceptance, frozen in the archive at the QA gate. Four habits break that
shape: a Decision log that records everything an implementer did, a foundation
doc that states behavior the code does not have yet, code that cites a spec
that is about to freeze, and phase numbers that drift. Builds on the ADR entry
under "Non-UI concept design + the durable diagram medium" and on "Process-PR
overhead — ceremony telemetry (feature: ceremony-overhead)" above.

### loopkit dogfooding finding (relay, loopkit) — the originating evidence

- Path: a handoff from the relay project, written from a read-only inventory
  of relay at `0de4e33` on 2026-11-04; loopkit's `docs/specs/archive/`,
  `docs/constitution.md` and `scripts/verify.sh`, checked the same day
- License: n/a (internal evidence)
- Verdict: reference-only — relay: across four archived specs, 104 of 145
  Decision-log entries settle no design question (test helpers, waits, initial
  file contents), and Decision logs are 39 % of all archived-spec lines (5,693
  of 14,493), in one spec 940 of 1,277; a project rule against it did not hold,
  because the implementer reads the skill's "record any decision" directly. Its
  constitution requires an environment variable with 0 hits in the code and
  names a file that does not exist; one phase had to take a ratified
  constitution edit back. 263 citations of archived specs in 207 code, test and
  template files; one archive move rewrote paths in 41 files, and one test
  reads an archived spec as its oracle. Phases 12 and 18 finished before 8,
  letter phases (1a–1c, 5a–5f), one phase went 5j → 14 → 11, and two concerns
  legitimately feed two phases each. loopkit: 106 dated Decision-log entries in
  27 archived specs (867 of 6,494 lines, 13 %); the "Read-only status mod"
  principle stood in the constitution before the mod existed;
  `scripts/verify.sh:346` cites `docs/specs/spec-skill-structure.md`, which has
  moved to the archive.
- Date: 2026-11-04
- Notes: ADOPT — define a Decision-log entry once, in the text the implementer
  reads, since a project-level rule does not reach it; land a foundation-doc
  change with the PR that makes it true. AVOID — a second Decision-log record
  for what a Prior decisions row already holds.

### Michael Nygard — "Documenting Architecture Decisions" (2011)

- Path: https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- License: n/a (article)
- Verdict: reference-only — the source of the ADR practice. It keeps records
  only for "architecturally significant" decisions, "those that affect the
  structure, non-functional characteristics, dependencies, interfaces, or
  construction techniques"; "One ADR describes one significant decision"; and
  "ADRs will be numbered sequentially and monotonically. Numbers will not be
  reused."
- Date: 2026-11-04
- Notes: ADOPT — the significance filter as the Decision log's scope (a design
  fork a later change must keep); a number that is never reused as the
  phase-id rule. AVOID — the deprecated / superseded status (loopkit's specs
  and roadmap carry no lifecycle markers, as the ADR entry above already
  records); reading the number as order (loopkit's queue order is the
  roadmap's row order).

### OpenSpec — main specs vs. archived change proposals

- Path: https://openspec.dev/docs/glossary ; https://github.com/Fission-AI/OpenSpec
- License: MIT
- Verdict: reference-only — two trees with different jobs. "Main specs: The
  `openspec/specs/` tree: the current, agreed behavior of your system." A change
  proposal is "a folder under `openspec/changes/<name>/` holding its planning
  artifacts", with delta specs listing only what changes. Archive: "merge its
  deltas into the main specs and move its folder to `openspec/changes/archive/`".
  The living text changes when the change is complete, not when it is proposed.
- Date: 2026-11-04
- Notes: ADOPT — a loopkit spec is the change proposal and the foundation docs
  and contracts are the living text: a spec's foundation-doc change is a delta
  (target text) that lands when the behavior exists, and code points at the
  living text, never at an archived proposal. AVOID — per-capability main specs
  (spec-as-source, out of scope per the vision); merging only at archive time,
  since a milestone can run for weeks and per PR keeps the always-loaded docs
  true sooner.

### Docs-as-code — the doc change rides the PR that changes behavior

- Path: https://kluster.ai/blog/documentation-as-code ; https://www.docuwriter.ai/posts/keeping-documentation-in-sync-with-code
- License: n/a (articles)
- Verdict: reference-only — a common practice, stated mostly in vendor
  material rather than research: a change that alters behavior,
  configuration, an API's shape or an operator workflow carries its
  documentation update in the same pull request; a separate docs follow-up is
  where drift starts.
- Date: 2026-11-04
- Notes: ADOPT — a behavior-describing foundation-doc change lands with the
  issue PR that builds the behavior. AVOID — a CI drift check as the
  enforcement (loopkit runs no CI in its loop; the per-PR review checks the
  verbatim match instead).

### loopkit dogfooding finding (the relay project) — decisions after their spec is archived

- Path: a read-only analysis of the relay project at `e4a19923` on
  2026-12-22: every Prior decisions row and Decision-log entry of its 46
  archived specs, checked against its living docs, code, tests and later
  specs, plus its issues, PRs, git log and session transcripts
- License: n/a (internal evidence)
- Verdict: reference-only — the evidence behind a don't-build verdict on the
  idea "decisions survive the archiving of their spec" (`/loopkit:roadmap`,
  2026-12-22; no phase seeded). Of 1,857 decisions, a living doc states 458
  and only code or tests hold 920; 160 live only in the archive, 141 of them
  scoped to their phase (the cut, a gate's go); 243 were superseded with a
  record in the later spec, 17 without one, all details; 59 stay unclear. Of
  the 385 lasting design forks, 378 are findable (a living doc 258, code 79, a
  recorded replacement 41), 7 live only in the archive, and no fork was
  silently contradicted (one weak case outside the decision tables, a budget
  requirement, was caught by its test). Later work named and changed an
  archived decision 7 times and used one 9 times; a decision not applied
  caused 5 rework cases, 4 of them one issue and one PR closed in 0–5 days,
  the fifth's outcome not read. None was found after 2026-11-05, but citations
  of the archive also nearly stop then. No skill points at the archive as a
  source to read, yet the project's sessions read it (104 Read calls, about
  665 shell reads, a heuristic count). The loss of overview the idea started
  from is volume, not loss: 67 % of the decisions are details (825 of them
  held only by code or tests) and 12 % phase records. The later specs carry
  less Decision log and more Prior decisions (41 % and 11 % of the 18 oldest
  specs' bytes, 12.5 % and 27 % of the 17 newest — 10 archived, 7 live —
  which came after the Decision-log definition of artifact-hygiene);
  foundation-doc target text takes 16 % of the newest, and an archived spec
  planned before 2026-11-05 averages 787 lines, one planned from then on
  1,031. The classification is grep-based (sonnet subagents); the search
  for renegotiated decisions read issue and PR titles and bodies, not
  comments.
- Date: 2026-12-22
- Notes: ADOPT — nothing new: the prescribed means hold (foundation-doc
  target text lands a lasting fork in a living doc per PR; code cites living
  docs), and in the relay project's practice a later spec names the phase
  whose decision it replaces. AVOID — carrying still-valid decisions into a
  living doc at the milestone close: it repeats the target-text landing,
  grows the always-loaded docs, and would save about 7 forks (the OpenSpec
  entry above already avoids merging at archive time). Weighed and not taken:
  `/loopkit:plan` searching the archive for decisions its scope touches — the
  sessions read the archive unprompted, and later specs name the phases they
  replace. The volume is a separate question this idea does not answer.

## Review bound — round-limited agent review with blocking classes (feature: review-bound)

Also feeds: (feature: checks-not-lines)

The per-PR review loop (`REQUEST_CHANGES` → fix → re-review) ends today only
on `APPROVE` or when the identical failure repeats. An agent reviewer does not
tire: it can find a new polish point every round, and each round is a
full-tier subagent. Builds on "Loop safety / bounded retry" above.

### loopkit dogfooding finding (relay, loopkit) — rounds spent on non-blocking findings

- Path: relay's `docs/workflow.md` review bound (the architect's rules of
  2026-10-29 and 2026-11-03), read from the relay handoff of 2026-11-04;
  loopkit PR #335 (`fix/pane-milestone-counts`)
- License: n/a (internal evidence)
- Verdict: reference-only — relay bounds the review at one full review plus
  one check of the fixes; after that only a violation of acceptance, spec or
  constitution, or a red Verify, blocks; a non-blocking finding is fixed in the
  PR only for a reachable defect, a surviving mutant's missing guard or a doc
  that would be wrong; cosmetics become a PR-body note. loopkit #335 spent one
  commit and a second full-tier review round on a whitespace glitch; the same
  PR's flaky-test finding, a reachable defect, would block under the bound too.
- Date: 2026-11-04
- Notes: ADOPT — a fixed round count plus named blocking classes. AVOID — a
  bound that lets a reachable defect through because it was found late.

### Google Engineering Practices — "The Standard of Code Review"

- Path: https://google.github.io/eng-practices/review/reviewer/standard.html
- License: CC-BY-3.0
- Verdict: reference-only — "reviewers should favor approving a CL once it is
  in a state where it definitely improves the overall code health … even if the
  CL isn't perfect"; "there is no such thing as 'perfect' code—there is only
  better code"; a polish point is prefixed "Nit:" to "indicate that it's not
  mandatory for the author to resolve it in this CL."
- Date: 2026-11-04
- Notes: ADOPT — approve once the change is clearly better and carry polish as
  an optional note (the PR-body note). AVOID — leaving the bound to the
  reviewer's judgment alone: a human reviewer stops on their own, an agent
  reviewer needs a fixed round count.

## Checks, not lines — contract-to-check mapping, structural phase size, growth by cause (feature: checks-not-lines)

A line budget measures a spec's size, not its defect. The defects are a
contract no check covers (dead text), a phase too wide to review and QA as one
unit, and scope that slips in during review. A size number used as a budget or a
stop condition fires on the very fixes a review asks for, and pushes text out of
the reviewed spec into prose, issue bodies or nowhere. Builds on "Process-PR
overhead — ceremony telemetry (feature: ceremony-overhead)" and "Review bound —
round-limited agent review with blocking classes (feature: review-bound)" above.

### loopkit dogfooding finding (relay, loopkit) — line rules that fired on healthy changes

- Path: a handoff from the relay project of 2026-11-16 (its `docs/workflow.md`
  spec budget and review-bound tightening, and its Phase 22 and 23 planning);
  loopkit's `docs/specs/archive/`, milestones #1–#30 and `scripts/verify.sh`,
  checked the same day
- License: n/a (internal evidence)
- Verdict: reference-only — relay: a phase spec stays at about 250 lines, not
  counting its Foundation-doc changes and Contract changes sections, and "A
  spec that grows between two review rounds stops the cycle." In Phase 22 and
  23 the spec-acceptance review closed forks an implementer could not have
  resolved (request checks, a session lifecycle, a child process's environment,
  a form's coverage of a schema); every fix added lines, the growth rule
  stopped the cycle twice, and the line count pushed the planner to fold lists
  back into prose. relay made the same move twice before: Knip replaced a line
  budget for code, and its product's change specs are sized by their change.
  loopkit: no line budget and no growth rule; the eight specs planned since
  2026-10-28 run 281–799 lines, the 21 before at most 262; five of 30
  milestones planned more than three issues (skill-structure 6,
  contract-precedence 5, status-pane 5, design-in-the-loop 4,
  artifact-hygiene 4), and the two QA gates that filed several fix issues
  closed skill-structure (4) and status-pane (5); review-bound's Constraints
  carry a byte probe and a sequencing note that no Verification item checks.
- Date: 2026-11-16
- Notes: ADOPT — measure the defect, not the size: a check per contract, a
  phase cap counted in issues, scope growth (not line growth) as the stop.
  AVOID — a line count as a budget or a stop condition; moving reviewed detail
  into issue bodies or prose to meet one.

### github/spec-kit — `/speckit.analyze` coverage gaps

- Path: https://github.com/github/spec-kit/blob/main/templates/commands/analyze.md
- License: MIT
- Verdict: reference-only — a read-only consistency pass after task
  generation. Its "Coverage Gaps" check lists "Requirements with zero
  associated tasks", "Tasks with no mapped requirement/story" and "Success
  Criteria requiring buildable work (performance, security, availability) not
  reflected in tasks"; the report carries a "Coverage Summary Table"
  (`| Requirement Key | Has Task? | Task IDs | Notes |`) and the metric
  "Coverage % (requirements with >=1 task)". CRITICAL includes a "requirement
  with zero coverage that blocks baseline functionality"; HIGH includes an
  "untestable acceptance criterion".
- Date: 2026-11-16
- Notes: ADOPT — coverage both ways, keyed by an id: every contract has a
  check, and every check covers a stated contract. AVOID — a separate command
  and report artifact (the ceremony meta-failure); mapping requirements to
  tasks rather than to checks — loopkit's issues own the steps, the spec's
  Verification owns the checks.

### Fission-AI/OpenSpec — requirements with concrete scenarios

- Path: https://github.com/Fission-AI/OpenSpec (README)
- License: MIT
- Verdict: reference-only — "Plain Markdown — requirements with concrete
  scenarios, no special syntax to learn"; each `### Requirement:` carries
  `#### Scenario:` blocks in WHEN/THEN form, so a contract and its check sit
  together. Community copies of its validation spec report a
  `MISSING_SCENARIOS` error for a requirement without a scenario; not
  confirmed in the official docs (`openspec.dev/docs/writing-specs` returned
  404 on 2026-11-16).
- Date: 2026-11-16
- Notes: ADOPT — name a contract and its check together, so a missing check
  shows at review. AVOID — one fixed scenario syntax: loopkit's checks are
  Verify guards, tests and QA-gate items, not all of them scenarios.

### webpro/knip — find the defect, not the size

- Path: https://github.com/webpro/knip
- License: unverified (OSS)
- Verdict: reference-only — finds "unused dependencies, exports and files in
  your TypeScript and JavaScript projects" (its package description); the
  relay project replaced a line budget for code with it.
- Date: 2026-11-16
- Notes: ADOPT — the model for the contract-to-check rule: report the defect
  (a contract nothing checks), not a size. AVOID — a new tool for it: in
  loopkit the pre-mortem and the spec-acceptance review are the finder.

### Marilyn Strathern / Charles Goodhart — a measure that becomes a target

- Path: Strathern, "Improving Ratings: Audit in the British University System"
  (1997); Goodhart (1975)
- License: n/a (papers)
- Verdict: reference-only — commonly quoted as "When a measure becomes a
  target, it ceases to be a good measure", Strathern's 1997 summary of
  Goodhart (the paper's exact sentence unverified). Goodhart's own remark is
  usually given as "Any observed statistical regularity will tend to collapse
  once pressure is placed upon it for control purposes."
- Date: 2026-11-16
- Notes: ADOPT — artifact lines per change stay a telemetry number, never a
  budget or a stop. AVOID — a proxy number the planner can meet by moving text
  out of the reviewed spec.

### DORA — working in small batches

- Path: https://dora.dev/capabilities/working-in-small-batches/
- License: n/a (article)
- Verdict: reference-only — "try to break them down into work units that can
  be completed independently and in short timeframes"; "Any batch of code that
  takes longer than a week to complete and check is too big." It measures batch
  size by what fits a short window: "What proportion of features can you
  complete in one week or less?"
- Date: 2026-11-16
- Notes: ADOPT — size a phase by its count of independently completable units
  (its issues), and split it when it is too big. AVOID — a time measure:
  loopkit carries no estimates.

## One attended supervisor session over the loops (feature: supervisor-session)

loopkit documents one session per loop: a plan session, and one orchestrator
session per milestone. In practice the human runs one session as the
supervisor. It runs `/loopkit:plan`, `/loopkit:implement` and `/loopkit:ship`,
stops at the two gates and reports the results.

### loopkit dogfooding finding (the relay project) — the originating evidence

- Path: the relay project's orchestrator session transcript (2026-11-02 to
  2026-12-14), read on 2026-12-14 (scripts outside the repo, discarded)
- License: n/a (internal evidence)
- Verdict: reference-only — one session made 45 loopkit skill calls:
  `/loopkit:plan` 22, `/loopkit:implement` 19, `/loopkit:roadmap` 2 and
  `/loopkit:design` 2. It also spawned 583 subagents (implementers, reviewers,
  fixers). Twice it started `/loopkit:implement` and `/loopkit:plan` within
  seconds of each other (2026-11-09, 2026-11-23). The implement run's issues
  ran in background subagents while the plan ran in the session, and the two
  did not collide. The role ("loopkit supervisor and orchestrator over
  `/loopkit:implement` and `/loopkit:plan`") and the human's standing grants
  lived only in the compaction summaries. The grants were: converse in the
  human's language with English artifacts; name every number with a short
  label; give recommendations, not option lists; give a short status line on
  a "not heard from you" notice; run at most two implementers.
- Date: 2026-12-14
- Notes: ADOPT:
  - one session as the documented default;
  - the role and the standing grants in an always-loaded place (the project's
    `CLAUDE.md`), so that they survive a compaction.

  AVOID:
  - a new skill to carry the role: it needs a re-invocation, and the
    always-loaded `CLAUDE.md` is the native carrier;
  - one session per loop as the documented default.

## Plain-language output — ASD-STE100's structural rules for agent replies (feature: plain-language)

A gate report or a status message is the human's main view of a loopkit run.
Long, hedged and heavily formatted replies add comprehension debt. In 2026
several Claude skills took the aerospace controlled language ASD-STE100
(Simplified Technical English) to simplify LLM output.

### ASD-STE100 Simplified Technical English, Issue 9 (the standard)

- Path: https://asd-ste100.org/about_STE.html
- License: © and trademark of ASD, Brussels. Free to request; no
  reproduction without the written authority of ASD, outside the categories
  the standard lists.
- Verdict: reference-only — a controlled language: writing rules plus a
  dictionary of approved words. Issue 9 (2025-01-15) made it an
  international standard. Sentence limits: 20 words in procedures, 25 in
  descriptive text (summaries disagree on the descriptive limit). Active voice
  in procedures, and as much as possible elsewhere.
- Date: 2026-12-14
- Notes: ADOPT — the structural rules that hold in any language, in our own
  words: one instruction per sentence, short sentences, active voice, the
  condition before the action, one word for one meaning, a list for steps.
  AVOID — the dictionary and the English-only rules (phrasal verbs,
  articles), copying the standard's text, and claiming STE compliance.

### ASD white paper — ASD-STE100 and artificial intelligence (first-party)

- Path: https://www.asd-europe.org/news-media/news-events/news/white-paper-asd-ste100-and-artificial-intelligence/
- License: n/a (position paper; news item read, the paper itself not)
- Verdict: reference-only — benefits: faster drafting, terminology consistency,
  automated compliance checks. Risks: variable factual accuracy, loss of
  terminology control, limited traceability of sources. It recommends
  supportive use only.
- Date: 2026-12-14
- Notes: ADOPT — its risks as the rule's guards (no fact lost, terms kept).
  AVOID — treating STE-shaped output as reviewed.

### SimpleEnglish — STE-based Claude Code plugin (AminBlg)

- Path: https://github.com/AminBlg/SimpleEnglish (README.md, v2.1.2)
- License: MIT
- Verdict: reference-only — a skill, a session hook and an output style. Its
  rules for chat replies: the first sentence answers, no bold, no em-dashes,
  define a term in a few words. Its rules for documents: the 20/25-word
  limits, the condition before the command, active voice, one word for one
  meaning. Reported on claude-sonnet-4-6 over 16 replies:
  - visible defects fell from 218 to 11;
  - words per reply fell from 216 to 146.

  Its own audit says these evals "measure rule obedience, not what a reader
  sees". English only.
- Date: 2026-12-14
- Notes: ADOPT — the result first; define a term in a few words. AVOID — a
  session-wide output style, which changes every reply, outside loopkit too;
  the English-only rules.

### asd-ste100-skill (danyuchn) and its independent review

- Path: https://github.com/danyuchn/asd-ste100-skill (SKILL.md, v0.4.1);
  review: https://andrew.ooo/posts/asd-ste100-skill-review-simplified-technical-english-for-agents/
- License: MIT
- Verdict: reference-only — a skill that starts on a trigger, for text an
  agent must parse. It keeps modality ("confidence is content") and never
  adds a fact the source did not state. The review cites a test on four code
  explanations:
  - Claude's sentences fell from 16.3–19.6 words to 8.1–10.7;
  - the facts kept (of 24) fell from 23 with no style, to 21 with "Simple
    Technical English" and 14 with "ASD-STE100".

  The strict standard pushed the model to explain domain terms away.
- Date: 2026-12-14
- Notes: ADOPT — two guards: drop no fact and add none; keep a hedge that
  carries confidence. AVOID — the strict mode with dictionary discipline,
  where the facts were lost.
