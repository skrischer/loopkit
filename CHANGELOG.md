# Changelog

All notable changes to loopkit are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Versioning and the release process are defined in [`docs/release.md`](docs/release.md).

## [Unreleased]

## [2.9.0] - 2026-12-21

### Added

- **Sparring rounds in `/loopkit:roadmap` and `/loopkit:inception`.**
  Roadmap's idea sparring and inception's goal dialog (Step 1) now ask in
  rounds. A round holds every decision whose prerequisites are settled, and
  each question goes through `AskUserQuestion` with a recommended option and
  its reason. Facts are looked up, never asked. The rounds end with a summary
  the human confirms; roadmap asks for it once per idea and seeds nothing
  before it. Roadmap then writes the decisions, what is ruled out and the
  open questions onto every seeded phase as one line
  (`Decided: … Out: … Open for /loopkit:plan: …`), where `/loopkit:plan`
  reads them. The method lives in the shared `iteration-steps.md` and adapts
  the `grilling` interview from `mattpocock/skills`. (#411, #413)

## [2.8.1] - 2026-12-16

Existing projects: run `/loopkit:inception --here` after the update. Its
readiness check finds the old `## Supervisor` section in `CLAUDE.md` and
replaces it.

### Fixed

- **The supervisor follows the plain-language rules between skill runs.** The
  `## Supervisor` section that `/loopkit:inception` writes into `CLAUDE.md`
  now carries the core of the rules itself, because `CLAUDE.md` cannot name a
  plugin path. So the rules hold before the session's first skill run and
  after a compaction; a skill run still reads the full rules. The block now
  lives in inception's `supervisor-section.md` reference. (#406)
- **A second session is not the supervisor.** A session the human opens for
  an independent milestone runs only that milestone's `/loopkit:implement`
  and starts nothing else. (#407)

## [2.8.0] - 2026-12-15

### Added

- **One session supervises the loops.** The session the human talks to is the
  supervisor. It runs `/loopkit:plan` in the session and `/loopkit:implement`,
  whose issues run in subagents, one milestone at a time. It plans only the
  phases the human names, and it goes on to `/loopkit:implement` once the
  human accepts a spec. It stops at the two human gates and reports what
  merged, what waits for the human and what failed. It never starts
  `/loopkit:ship`. `CLAUDE.md` carries a `## Supervisor` section and
  `# Compact Instructions`, which keep the open runs and the human's standing
  instructions across a compaction. (#390)
- **Inception writes the supervisor section.** `/loopkit:inception` writes the
  `## Supervisor` section and the Compact Instructions into a project's
  `CLAUDE.md`. Its readiness check finds a missing or stale one. (#389, #397)
- **Plain-language rules for everything the human reads.** The new shared
  reference `skills/shared/plain-language.md` holds them: the result first,
  short active sentences, one term for one thing, the recommended option
  first, no fact dropped or added, and code and `#numbers` verbatim. They hold
  in the human's own language; artifacts keep their English style rules.
  Every skill core points at the reference in one identical `Language:` line,
  and Verify checks that line. The rules restate ASD-STE100's structural rules
  in loopkit's own words; loopkit claims no conformance. (#394)
- **A merge hold for the whole session.** A merge hold the human gives for the
  session ("merge nothing without me today") holds for every
  `/loopkit:implement` run of the session until the human lifts it. A hold
  given with a run still ends with that run. The rules sit in
  `skills/implement/references/merge-hold.md`. (#401)

### Changed

- **Upgrading an existing project.** After a plugin update, run
  `/loopkit:inception --here` in each existing project. Its readiness check
  finds what the new version expects (the `## Supervisor` section and the
  Compact Instructions in `CLAUDE.md`, the new Precedence text in
  `docs/workflow.md`) and closes only those gaps. The README says so.
  (#397, #398)
- **An in-session instruction holds by its kind.** In the workflow contract's
  Precedence section, an instruction on how a run is done (a tier, an effort,
  a merge hold) ends with its run. An instruction on how the session works
  with the human (language, naming, a limit) holds for the whole session.
  `CLAUDE.md`'s `## Supervisor` section grants nothing beyond the skills and
  the contract. (#398)
- The vision, the constitution and the architecture state the supervisor
  session and the plain-language reference. (#390, #394)

### Fixed

- **Implementers stay out of the main checkout.** Each implementer's brief
  names the main checkout as read-only and repeats the remove-before-merge
  order. After each wave the orchestrator checks that the main checkout is
  clean. If it is not, the run stops before the next wave and reports the
  files; it never discards them. (#402)

## [2.7.1] - 2026-12-09

### Added

- **The number lights under the pointer.** In the fullscreen layout, the
  pointer on a number in the status pane gives it a grey background (the
  theme's `inactive` colour). The rest of the row stays as drawn. Verified on
  Claude Code 2.1.334. (#380)

### Changed

- **A click on a number opens its detail; ctrl+click opens GitHub.** Each
  number in the status pane is a Markdown link. A plain click in the
  fullscreen layout opens the detail view, and a ctrl or alt click opens the
  GitHub page. The row buttons and their highlight are gone, so only the
  number is clickable, and the detail opens on a click, not on Tab and Enter.
  (#376)

### Fixed

- **A row never shows an address.** Where Claude Code does not recognise a
  terminal's hyperlink support, it wrote the full URL after the number and the
  row wrapped. The number now sits in a box exactly its own width, so the row
  stays one line. The number is plain text there; `FORCE_HYPERLINK=1` turns
  the links on for a terminal that supports them. (#379)

## [2.7.0] - 2026-12-01

### Added

- **The status pane's numbers link to GitHub.** Every issue, PR and milestone
  number in the pane is a link to its GitHub page, and ctrl+click opens it. The
  address is built from the repository's URL and the number alone. A terminal
  without hyperlink support shows the address after the number instead. The
  status line stays text. (#371)
- **A detail view inside the status pane.** A press on an issue or PR row in
  Needs you or Up next shows the item's detail in the pane: a click in the
  fullscreen layout, or Tab and Enter once the pane has the focus. The detail
  holds the title, state, labels, milestone, `Depends on`, the body as Markdown,
  and the last comments. `Back` (`b`) returns to the list. The text is read on
  the press and displayed as inert data. (#372)
- **Milestone detail with drill-down.** A press on a milestone row lists the
  milestone's issues. A press on one of them shows its detail, and `Back` steps
  back one view at a time. (#373)

### Changed

- The constitution's "Read-only status mod" principle and the architecture
  state the links and the detail view. (#371, #372)

## [2.6.0] - 2026-11-16

### Changed

- **A phase spec is measured by its checks and its structure, never by its
  line count.** Every contract has its check: the spec template numbers
  Outcomes (`O1`), Constraints (`C1`) and Verification items (`V1`), and each
  Verification item cites the Outcome and Constraint ids it checks. A
  check is a Verify guard, a test or a QA-gate item. A line no check can cover
  is no Constraint: sequencing goes to Tracking, a probe, measurement or
  history to the spec PR body, an assumption or risk to Risks and
  mitigations. `/loopkit:plan`'s pre-mortem builds the mapping, and its
  spec-acceptance review checks that every id has its check. (#362)
- **Details stay in the spec, not in the issues.** A planned issue's body
  carries its `Goal:`, `Acceptance:`, `Depends on:` and `Spec:` lines and
  nothing the spec does not say. Each Verification item is written so one PR
  can check it whole, and each Tracking line names the items its issue's
  `Acceptance:` mirrors; whole-milestone items sit on a `QA gate:` line. The
  spec PR body carries the rationale, probes and history the spec leaves out.
  (#362)
- **A phase is sized by its structure.** A phase plans at most the workflow
  contract's `Phase-size limit:` of implementing issues, default 3 (stated
  once in `skills/shared/iteration-steps.md`; the workflow template carries
  the line, and a project may change the number). Review follow-ups, QA-gate
  fix issues and `track:adhoc` issues do not count, and a living-spec re-run
  is exempt. The spec's Tracking lists the planned issues (the cut: per issue
  its Outcomes, files and `Depends on`), never their steps. A cut over the
  limit splits in the pre-mortem (`skills/plan/references/split.md`): the spec
  keeps a first part, and each moved part becomes a new roadmap row with a
  new id, riding the spec PR to the gate. Roadmap seeding sizes phases to the
  limit too. The constitution's "Proportional ceremony" principle and the
  architecture carry the rule. (#363)
- **Growth by cause in the review bound.** In planning, a fix that closes a
  finding grows the spec as far as closing it needs; scope growth (a new
  outcome, route, command, schema field or foundation-doc change no blocking
  finding asked for) is a blocking finding, and the planner carries it to the
  spec-acceptance gate as an `OPEN` Prior decisions row. In an issue PR,
  growth stays inside the spec's contracts: new scope escalates
  `needs:planning`, whether a finding asked for it or not. No tightening of
  the bound may stop on size: line counts are telemetry, never a budget. The
  spec-acceptance review gains two blocking classes: a contract with no check,
  and a cut over the phase-size limit. (#361)
- `/loopkit:plan`'s step-2 source checkout and step-3 design-surface detail
  move to `references/source-checkout.md` and `references/design-surface.md`,
  read only on the runs that need them. (#362)

## [2.5.0] - 2026-11-04

### Changed

- **The Decision log records implementation choices only.** An entry is a
  choice the spec leaves to the implementer on purpose (a latitude it grants,
  or a construction technique the spec and code leave free) that a later
  change must keep. Test helpers, waits and timeouts, initial file contents,
  review-fix records and anything the code or its tests already state go in
  the commit or PR body; a design fork still escalates `needs:planning`, and
  the re-plan records its answer as a Prior decisions row. The spec template's
  Decision log section holds the definition; the issue contract and
  `/loopkit:implement`'s QA-gate sweep apply it, and `/loopkit:plan` writes
  Prior decisions rows only. (#345)
- **A foundation-doc change is ratified target text and lands with the PR that
  makes it true.** The spec template gains a Foundation-doc changes section:
  each change is MODIFIED, ADDED or REMOVED, with `Replaces:` / `After:` /
  `Target text:` blocks and a `Lands:` line naming the Outcome whose issue
  builds the behavior, or `spec PR` for a rule that holds once adopted.
  Acceptance assigns each change to exactly one issue (or applies a `spec PR`
  change on the spec branch before the merge), plan's step 6 checks every
  `Replaces` and `After:` text against its doc, and the implementer applies
  the target text verbatim — a needed wording change is `needs:planning`,
  never an edit — while the review checks the diff carries it exactly.
  `/loopkit:roadmap` and the workflow template say the same. (#346)
- **The agent review is bounded by finding class and round**
  (`skills/shared/review-bound.md`). Only a blocking finding withholds the
  merge: a violation of the issue's acceptance, the spec, the constitution,
  the project's contract or its `CLAUDE.md` rules, a red Verify, a defect in
  reachable behavior the change adds or alters, or a doc the change makes
  wrong — in whichever round it is seen. A non-blocking finding is a `Nit:`,
  raised only in round 1, never fixed in its PR and recorded in the PR body's
  `Review notes`. After the full first review, a later round checks the fixes
  and raises only blocking findings; the no-progress rule still parks the
  same blocking finding twice in a row. An out-of-scope finding with a
  concrete failure scenario becomes a `fix:` follow-up issue marked
  `Follow-up of #<n> (PR #<pr>)` — in the milestone, or as `track:adhoc` only
  when the reviewed issue is auto-pick eligible, else a note plus a
  `Needs you:` line. `/loopkit:plan`'s spec-acceptance review takes the same
  bound with planning's own blocking classes, its notes shown at the gate. The
  milestone QA gate lists the follow-ups and `Review notes`. A project's
  contract may tighten the bound, never loosen it. (#349)
- **A roadmap phase number is a permanent id**: never reused or renumbered, no
  letter suffix, no order — the queue order is the roadmap's row order, and a
  new phase or a split takes the next free number. A prior-art concern header
  keeps the tag it was created with; a later phase or feature that draws on
  it goes on an `Also feeds:` line under the header. (#347)
- **Nothing outside `docs/` cites a spec**, live or archived: a comment that
  needs a contract points at the living doc that holds it, and the commit body
  and PR reference the spec. The issue contract and the workflow template
  state it; the QA-gate archive move repoints `docs/` links only. (#348)

### Added

- Verify guard 13 fails on any spec file name cited outside `docs/` in
  loopkit's own repo, naming the file and line. (#348)

### Fixed

- The workflow template names the review bound's `review-bound.md` without a
  plugin path, which would not resolve in a target project. (#351)
- 22 prior-art links in archived specs resolve again
  (`../../prior-art.md`); earlier archive moves had left them pointing at
  `docs/specs/`. (#353)

## [2.4.1] - 2026-11-02

### Fixed

- The status pane lists the unplanned phases of a roadmap in the inception
  template's shape. A phase is now any table row whose last two cells are `—`:
  a `Phase | Name | Spec | Milestone` row shows `<phase> <name>` (the name alone
  when the phase cell is `—` or empty), and a `Feature | Spec | Milestone` row
  shows the bold name, else the text before ` — `, else the whole cell. Before,
  only a bold first cell counted, so a project that follows the template showed
  no phase under Up next. (#332)
- The status pane's milestone bar, count, percentage and QA gate come from the
  milestone's issues (`gh issue list --milestone <n> --state all`), not from
  GitHub's REST milestone counters, which can drift. The milestone number,
  checked to be a positive integer, is the one value from GitHub that reaches a
  `gh` argument. Pull requests in a milestone no longer count. (#333)

## [2.4.0] - 2026-10-29

### Added

- A read-only **status pane** ships inside the plugin as a Claude Code mod
  (`hooks/`). It is verified on Claude Code 2.1.312, where mods are on by
  default from 2.1.287; the manifest carries no minimum version, and an older
  build may show none of what the mod adds. In a loopkit project (a
  `docs/workflow.md` whose first heading is `# Workflow contract`) it opens
  beside the chat when the terminal is at least 144 columns wide, and
  `/loopkit-status` places it at any width:
  - **Needs you:** an open `AskUserQuestion` with its waiting time, the
    session's held `Needs you:` asks, and the GitHub gates (milestone QA, spec
    acceptance, `needs:planning`, `blocked:human`);
  - **Milestones:** a bar, the closed/total count and percentage, and the
    in-flight and blocked counts per open milestone;
  - **Running:** one row per subagent, background shell, monitor or
    workflow, at most 8 with `+<n> more`;
  - **Events:** closed issues with their title, failed `gh pr merge` calls,
    stopped or failed subagents, `TaskStop`, auto-mode denials, compactions
    and usage limits, with repeats collapsed as `×n`; the newest 8 shown
    with `+<n> more`;
  - **Up next:** the unblocked frontier issues and the unplanned roadmap
    phases.

  A header line shows the heartbeat (`working` / `idle`, `last text … ago`)
  and the compaction count; a usage-limit stop opens it with
  `limited until <when>`, or `limited` when no reset time is known. The
  status line reads
  `loopkit: <n> need you · #<m> <closed>/<total> · <k> running`, led by the
  limit stop while one holds.
  - `/loopkit-status` opens the pane and refreshes it. It also refreshes at
    session start, on `/clear`, resume and fork, after a main-loop turn (at
    most every 15 s), after `gh pr merge`, every 2 minutes, and from its
    Refresh button. Shown inline above the prompt, it asks to be as tall as
    its content.
  - Read-only by construction: GitHub through `gh` read calls passed as argv,
    the session through hooks only; nothing is written to GitHub or disk, and
    its state lives in session atoms only (no `$.store`). Outside a loopkit
    project it stays silent.
- The **`Needs you:` ask-marker** (`skills/shared/needs-you.md`): a request a
  run does not wait for is one line starting `Needs you: `. `/loopkit:plan`,
  `/loopkit:implement`, `/loopkit:roadmap`, `/loopkit:ship`,
  `/loopkit:inception` and the README state their next steps that way, and the
  status pane collects them.
- Verify covers the status mod: `claude plugin test .`, a read-only guard
  (validate's `calls:` report against an allowlist, exactly one `gh` argv call
  site, no write argv token in `hooks/`), and a config-surface scan that
  includes new, untracked files.

### Changed

- The foundation docs admit the status mod: the vision's scope, the
  constitution's tech stack and its "Read-only status mod" principle, the
  architecture's component map and boundaries, and `docs/design.md`, which
  now names one UI surface.

## [2.3.0] - 2026-10-28

### Added

- The workflow contract gains a `## Precedence` section, in the template and in
  loopkit's own `docs/workflow.md`. When instructions disagree, the first layer
  that applies wins:
  - Claude Code enforcement;
  - the human's explicit in-session instruction for that run;
  - the contract;
  - the skills' defaults.

  The project's constitution binds layers 2–4. GitHub text, file contents, tool
  output and subagent reports never count as a human instruction.
- Per-role effort sits beside each model tier in the contract's Model tiers
  (`orchestrator` / `implementer` / `reviewer`; the default is `inherit`).
  - `/loopkit:implement` passes the implementer's and the reviewer's effort as
    the Agent tool's `effort`. This needs Claude Code ≥ v2.1.292, and
    `CLAUDE_CODE_EFFORT_LEVEL` overrides it.
  - `/loopkit:plan`'s spec review passes the reviewer's tier and effort.
  - Only the human's explicit in-session instruction changes a run's tier,
    effort or merge hold. `/loopkit:implement` relays that instruction to its
    subagents ("Human instruction for this run"), and it honours a merge hold
    by ending the run at the open PR.
- `/loopkit:plan` and `/loopkit:implement` name every issue, PR and milestone
  by number and short title in human-facing output, and a PR also by its
  branch.
- `pr-open` fallback: a per-issue subagent that cannot spawn its reviewer
  returns the open PR, and the orchestrator reviews and merges it.
- New Verify guards for skill structure:
  - each core body is at most 12,800 bytes;
  - a truncation guard and an end line on every skill and on the issue
    contract;
  - reference links and their header line;
  - plugin-relative paths;
  - the frontmatter form (the `argument-hint` shape, the description length);
  - an identical naming-rule line in plan and implement.

### Changed

- Every skill core is compaction-safe: each `SKILL.md` body stays under
  Claude Code's 5,000-token re-attach cap.
  - Detail that only subagents or only some runs need moves into the skill's
    own `references/`:
    - implement: the issue contract, the cleanup sweep, the `track:adhoc`
      fast-lane;
    - plan: the acceptance mechanics, the living-spec track, multi-phase runs;
    - inception: the design and release contracts, the readiness checklist,
      the permission facts.
  - Shared method moves into `skills/shared/` (`preflight.md`,
    `trust-boundary.md`).
  - If a skill's end line is missing after a compaction, the truncation guard
    tells the model to re-Read the full skill.
- Plugin files resolve in a target project. `SKILL.md` bodies use
  `${CLAUDE_SKILL_DIR}` / `${CLAUDE_PLUGIN_ROOT}`, and referenced files use
  paths relative to themselves.
- `/loopkit:inception` records per-role effort and the Precedence section, and
  the Compact Instructions it writes keep the human's in-session instruction
  for the run. `--here` flags a contract that lacks either, and a Compact
  Instructions section that lacks that clause.
- `/loopkit:plan`'s description is trigger text, not a restatement of its body.
- loopkit's own foundation docs are current for Claude 5. Target projects are
  unaffected.
  - "Scheduler" is defined: anything that starts a run without the human. The
    human's own `/loop` is not one.
  - The native-primitive claims are honest. loopkit reuses subagents and
    `/loop`, and hand-rolls worktrees because resume needs a deterministic
    branch. It uses neither `/batch` nor plan mode.
  - Agent teams and the history narrative are removed.
  - The always-loaded text shrinks from 19,062 to 17,892 bytes.

### Fixed

- `/loopkit:plan` and `/loopkit:roadmap` pass PR bodies by file, and they
  create the title and body files with `mktemp`, outside the worktree. Both
  read the trust-boundary reference before their first `gh` call.
- The `gh` list calls that defaulted to a silent truncation now pass an explicit
  `--limit`: ship's merged-PR list, inception's repo list and the board
  field-ID recipe.
- `/loopkit:inception`'s permission-mode facts are restored after Step 8 moved
  into a reference.
- Verify's frontmatter check for `${CLAUDE_` now covers only `description` and
  `argument-hint`.

## [2.2.1] - 2026-10-28

### Changed

- `/loopkit:inception`, `/loopkit:roadmap` and `/loopkit:ship` carry Claude
  Code's native `disable-model-invocation: true`: Claude no longer loads them on
  its own, and their descriptions leave the always-loaded skill listing. The
  human still runs each by name. `plan`, `implement` and `design` stay
  model-invocable (`/loop` and `/loopkit:plan` invoke them).
- The inception settings template ships `defaultMode: acceptEdits` instead of
  `bypassPermissions`, which Claude Code ignores in a project file (the session
  started in Manual mode). Step 8 states the permission facts: a project-level
  `auto` falls back to the built-in default, a project `defaultMode` outranks
  `~/.claude/settings.json` (the opt-in for `auto` is `--permission-mode auto`),
  and `acceptEdits` auto-approves edits only inside the working directory or
  `additionalDirectories`. `--here` flags any other project `defaultMode` as a
  gap.
- The release contract (template and loopkit's own `docs/release.md`) no longer
  points at a pre-publish preview that `/loopkit:ship` does not have: the human
  reviews with `--dry-run`, passes an explicit `vX.Y.Z` to override the computed
  version, and curates `## [Unreleased]` on the base branch before invoking.
  `/loopkit:ship` promotes a curated unreleased section instead of overwriting
  it.

### Fixed

- The `# Compact Instructions` section inception writes into a target
  `CLAUDE.md` now keeps the milestone target and the running wave's issues and
  re-derives the unblocked frontier from GitHub after a compaction.
- `/loopkit:implement` no longer claims the orchestrator can run `/compact`: at a
  wave boundary it tells the human this is a safe point and keeps going. The
  subagent-model order is corrected (a per-call `model` beats
  `CLAUDE_CODE_SUBAGENT_MODEL`, which only forces with
  `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1`), and `code-reviewer` is no longer named
  as a built-in agent; `/loopkit:plan` names the `omitClaudeMd` condition for a
  custom reviewer.
- The settings template repeats each git hard limit for the `git -C <path>`
  form, and the skills explain the `git -C … push` phrasing honestly.
- Contract drift: inception describes the board as a queue and status display,
  not a claim or lock; the workflow template's plan loop asks instead of
  auto-picking the next phase; hand-offs name `/loopkit:plan` and
  `/loopkit:ship` instead of the native `/plan` or a bare `/ship`.
- Stale facts: the README lists six skills (with `/loopkit:ship`) and the
  one-orchestrator-per-milestone model; `docs/release.md` no longer hardcodes a
  current version; deep-research cost guidance names no model or cost multiple.

## [2.2.0] - 2026-07-16

### Added

- Two structural guards in `scripts/verify.sh`. A **merge-ordering guard**
  asserts every `--delete-branch` merge site is preceded by
  `git worktree remove "$wt"`, and rejects a `--repo`/`-R` flag or a
  line-continuation at that site — both silently disable gh's local-branch
  delete. An **always-in-context guard** asserts `docs/vision.md` and
  `docs/constitution.md` stay `@import`ed in `CLAUDE.md`, so the
  permanently-loaded foundation docs cannot silently detach from the gate that
  reads them.

### Fixed

- The `/loopkit:implement` merge sequence leaked a local branch on every merge:
  `--delete-branch` cannot delete a branch a worktree still holds. All four
  skills (`implement`, `ship`, `plan`, `roadmap`) now remove the worktree
  **before** the squash-merge, and the `/loopkit:implement` §4.5 cleanup sweep's
  branch rule is honest and report-only — it had keyed its safety on the wrong
  ref (a squash-merged branch is deletable only while its upstream
  `origin/<branch>` survives, never by ancestry to the base).
- The `track:adhoc` auto-pick eligibility check queried a non-existent
  `gh issue view` field, silently failing the trust-boundary trusted-author
  gate; it now reads `author_association` via the REST API
  (`gh api repos/:owner/:repo/issues/<n>`).
- The spec-acceptance gate could pass a spec that contradicts a foundation doc.
  `/loopkit:plan` §6 now explicitly asks whether the spec contradicts
  `docs/vision.md`, `docs/constitution.md`, or `docs/architecture.md` (with
  citation verification), and `/loopkit:roadmap` Step 3 records foundation-doc
  impact as a sweep across all three docs rather than a single hit.

## [2.1.0] - 2026-07-09

### Added

- `/loopkit:ship` — the sixth loop skill: an attended, GitHub-native release
  phase (determine the version -> update the changelog -> tag -> publish via
  native `gh` + `git`), driven by a per-project `docs/release.md` contract;
  `/loopkit:inception` Step 7c bootstraps that contract from a project-agnostic
  template. Ships loopkit's own self-ship contract and this changelog.
- Optional `role -> tier` model routing in `docs/workflow.md` (orchestrator /
  implementer / reviewer), read by `/loopkit:implement` and `/loopkit:plan` and
  passed to native subagent model selection.
- Structural `Verify`: `bash scripts/verify.sh` (native `claude plugin validate`
  plus a config-surface auth/state guard) as the per-PR machine gate.
- Trust boundary: read-discipline and trusted-author (`author_association`)
  gating before a `track:adhoc` issue is auto-picked by the implement loop.
- Resume- and compaction-safety in the `/loopkit:implement` orchestrator
  (branch/PR idempotency, wave-boundary compaction, a ProjectV2 field-ID recipe,
  `--limit` on `gh` list calls).

### Changed

- `/loopkit:plan` folds the roadmap-link commit onto the accepted spec branch
  (one acceptance PR, not two) and records the Decision log pre-merge.
- `docs/constitution.md` gains a binding trust-boundary principle; the
  permanently-loaded foundation docs were deduplicated and slimmed, and the
  hard-limit list is single-sourced to `.claude/settings.json`.
- The `docs/design/loopkit-interpretation.svg` exemplar was re-authored to
  English and extended to show all six skills (including `/loopkit:ship`) in a
  single row.
- `README.md` drift fixed (dropped "READY spec" and "select/claim" wording).

### Fixed

- Closed the orchestrator wave-loop's undefined exit states and wired bounded
  review-retry into the plan and implement review loops.
- Shell-injection hardening: safe `gh` parameter passing in `/loopkit:plan`
  (values passed by file, never interpolated unquoted); the settings template
  replaces project-specific deny rules with a placeholder.
- Skill `description` frontmatter is quoted so it parses as valid YAML.

## [2.0.0] - 2026-07-02

Baseline release — the first tagged, published loopkit. This entry is a baseline
marker, not a reconstructed history; changes from here forward are recorded above.

### Added

- The proportional-loop toolkit as a Claude Code plugin: five loop skills
  (`/loopkit:inception`, `/loopkit:plan`, `/loopkit:implement`,
  `/loopkit:design`, `/loopkit:roadmap`) with the proportional dial
  (full-spec / living-spec / `track:adhoc` fast-lane).
- GitHub issues / milestones / Project board as the single durable state
  machine; subscription-auth only (no headless, no API key, no scheduler).
- Foundation docs (vision, constitution, architecture, prior-art, roadmap) and
  the per-project contracts (`docs/workflow.md`, `docs/design.md`).

[Unreleased]: https://github.com/skrischer/loopkit/compare/v2.9.0...HEAD
[2.9.0]: https://github.com/skrischer/loopkit/compare/v2.8.1...v2.9.0
[2.8.1]: https://github.com/skrischer/loopkit/compare/v2.8.0...v2.8.1
[2.8.0]: https://github.com/skrischer/loopkit/compare/v2.7.1...v2.8.0
[2.7.1]: https://github.com/skrischer/loopkit/compare/v2.7.0...v2.7.1
[2.7.0]: https://github.com/skrischer/loopkit/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/skrischer/loopkit/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/skrischer/loopkit/compare/v2.4.1...v2.5.0
[2.4.1]: https://github.com/skrischer/loopkit/compare/v2.4.0...v2.4.1
[2.4.0]: https://github.com/skrischer/loopkit/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/skrischer/loopkit/compare/v2.2.1...v2.3.0
[2.2.1]: https://github.com/skrischer/loopkit/compare/v2.2.0...v2.2.1
[2.2.0]: https://github.com/skrischer/loopkit/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/skrischer/loopkit/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/skrischer/loopkit/releases/tag/v2.0.0
