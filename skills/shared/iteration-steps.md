# Shared iteration steps

> Paths in this file are relative to this file.

> Plugin-shipped shared reference — not a skill. The generic, reusable
> methodology for the three steps both `/loopkit:inception` (one-time bootstrap)
> and `/loopkit:roadmap` (ongoing iteration) perform: the prior-art challenge,
> the architecture seed, and roadmap seeding. Each calling skill supplies its own
> gates, ordering, and framing; this file holds only the invariant method,
> authored once so no step prose is duplicated across skills. It reaches into no
> skill's internals and no skill reaches into another's — the shared artifact is
> the sanctioned handoff. Templates are plugin-shipped artifacts, not a skill's
> internals, so the template pointers below keep that rule.

## Prior-art challenge

Prior art is not just catalogued — it challenges the work. Derive the challenge
questions from the goal (or the raw idea) and answer them from the findings:

- **Existence** — does an existing tool already solve this well enough to make it
  redundant? The honest output may be "reuse X, don't build."
- **USP** — in one sharp sentence, what justifies this that prior art does not
  already cover?
- **Differentiation / non-goals** — where does this deliberately stop where others
  go on? Feeds scope and non-goals.
- **Idea harvest** — per reference: what works, what fails, did we account for the
  same concerns; what to adopt, what to avoid on purpose.

The challenge answers are not a passive document — they feed scope/non-goals and
may spawn roadmap items. Conversely, every plannable roadmap phase must be backed
by at least one prior-art concern (or an explicit `greenfield — no prior art`
note), because `/loopkit:plan` seeds specs from prior art.

When the decision the harvest surfaces is design-shaped — a flow, a state
machine, an architecture, a UI, or a concept — an exploratory visualisation
may be sketched right here to settle it (e.g. "how did others build a date-range
picker" -> sketch the variants -> pick one). This sketch is a sparring aid, not
the durable artifact: it is never committed here (no roadmap seed, no inception
bootstrap commits it). The durable, reviewed design is produced later in the
`/loopkit:plan` cycle of whichever phase covers it (referenced by the spec,
reviewed at spec-acceptance) — the sparring is a dialog, not a gate.

**Research mode — ask, never assume.** Present the choice before researching:

- **deep-research** — the deep-research skill: deep, multi-source. This is
  the expensive mode: it fans out many subagents that inherit the session model,
  so a top-tier session model multiplies the cost and can exhaust the session
  limit. Suggest switching to a cheaper session model before triggering it, not
  during.
- **websearch** — a handful of focused WebSearch/WebFetch lookups; cheap, fast,
  enough for a landscape comparison.
- **none** — offer only when `docs/prior-art.md` already exists with relevant
  entries: reuse what is there, skip fresh research.

Look for exemplary, preferably OSS projects that solve the problem or its
sub-problems. Fill `docs/prior-art.md` from the template
(`../inception/templates/prior-art.md`): per entry concern, repo
+ concrete path, license, verdict (reuse / reference-only / avoid + why), date,
and the harvest notes (adopt / avoid) in Notes. Living document — gaps are fine.
Tag each concern's `##` header with the rows it feeds, one kind per header —
`(Phase N)`, `(Phase N, M)`, `(feature: <slug>)` or `(feature: <slug>, <slug>)` —
so `/loopkit:plan` can resolve "prior art for phase N" deterministically. A header
keeps the tag it was created with; a row that later draws on the concern goes on an
`Also feeds:` line directly under the header.

### Sparring rounds

How a skill asks the human while a goal or an idea is still loose. The findings
challenge it from outside; the rounds bring out what the human wants and has not
said yet.

- **Ask in dependency order.** Each decision opens the ones that depend on it. A
  round holds every open decision whose prerequisites are settled, and no
  question that depends on another one in the same round. Work out the next
  round from the answers.
- **Ask through `AskUserQuestion`**, each question with a recommended option and
  the reason for it. A round with more questions than one call takes runs as
  several calls. A free-text answer counts like an option: it may reject the
  question or change the idea, and then the open decisions are worked out again.
- **Look up facts, ask decisions.** Never ask what the codebase, the docs or the
  findings can answer, and never answer a decision for the human.
- **Stay at the caller's level.** Ask only what changes the caller's result. A
  detail below it belongs to the phase's `/loopkit:plan` cycle.
- **Know what talk cannot settle.** How something looks or feels needs something
  to react to: sketch it as above, or leave it open.
- **End with a confirmed summary.** The rounds end when no decision at that level
  is open, or when the human ends them, in words or by dismissing a question.
  Then sum up what is decided, what is out of scope and what stays open, and ask
  the human to confirm it through `AskUserQuestion`. Until the human confirms,
  the caller builds nothing on it. A goal or an idea with nothing open needs no
  round, only the confirmation.

## Architecture seed

A component map, responsibilities and boundaries, the most important data/control
flows, and a "where does new code go" guide -> `docs/architecture.md`. Greenfield:
this is a seed, not a final design.

## Roadmap seeding

The roadmap is the content hand-off to `/loopkit:plan`: the sequenced queue of
phases the human points it at. Break the work into ordered, plannable phases,
derived from the scope and the architecture seed. From the roadmap template
(`../inception/templates/roadmap.md`) into `docs/roadmap.md`:

- A phase-overview table (Phase, Name, Spec, Milestone). Specs and milestones are
  created later by `/loopkit:plan`, so both columns start `—`.
- Then run a prior-art pass: for any phase concern not already covered in
  `docs/prior-art.md`, run the prior-art challenge (same research-mode choice) and
  add a per-concern entry, indexed by concern and tagged with the phase it feeds —
  or record an explicit `greenfield — no prior art` note for that phase. For a
  concern already in `docs/prior-art.md`, keep its header tag and write the new row
  on an `Also feeds:` line directly under the header.
- A phase number is a permanent id: never reused or renumbered, no letter suffix
  (5a, 1c), no order (the queue order is the row order). A new phase takes the
  next free number, a split takes new numbers, and a Features-table row carries a
  slug instead.
- Size each phase to the phase-size limit: a phase plans at most that many
  implementing issues (the QA gate is no issue; review follow-ups, QA-gate fix
  issues and `track:adhoc` issues do not count). The limit is the workflow
  contract's `Phase-size limit:` line, default 3 where the contract has no such
  line or does not exist yet. A too-large phase is seeded as several rows, and
  `/loopkit:plan` splits one over the limit in its pre-mortem, its third
  reader of this section. A living-spec re-run is exempt (it is no
  roadmap phase, with no spec PR and no gate); the theme's first plan keeps the
  limit.
- A one-line north star tying back to the vision.

No status markers in the roadmap — progress lives in the GitHub issues and
milestones each phase links to; specs carry no lifecycle state either, a spec is
accepted once merged on the default branch with a milestone. Living document;
`/loopkit:plan` keeps the links current.
