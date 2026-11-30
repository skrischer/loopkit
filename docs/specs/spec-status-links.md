# Spec: status-links

> Created: 2026-11-30

Every issue, PR and milestone number the status pane shows becomes a link to
its GitHub page, so the human opens the details with the terminal's link
gesture (ctrl+click) instead of looking the number up. This spec carries no lifecycle state — acceptance is the spec merged
on the default branch with a milestone and issues, and all progress (in
progress, done, blocked) lives in the GitHub issues and milestone. A completed
spec is moved to `docs/specs/archive/`.

## Outcome

- [ ] O1. In the status pane, each number below is a link to its GitHub page,
  and ctrl+click on it in a terminal with hyperlink support opens that page:
  - Needs you: `milestone #<n>` (milestone QA) opens the milestone, `PR #<n>`
    (spec acceptance) the pull request, `#<n>` (`needs:planning`,
    `blocked:human`) the issue;
  - Milestones: `#<n>` opens the milestone;
  - Events: the `#<n>` of an issue-closed row opens the issue, the `PR #<n>` of
    a merge-failed row the pull request;
  - Up next: `#<n>` opens the issue.
- [ ] O2. The constitution's "Read-only status mod" principle and the README's
  Status pane section state the links.

## Scope

### In scope

- `hooks/github.ts`: read the repository's web URL in the existing
  `gh repo view` call (`--json nameWithOwner,url`), keep it on the snapshot
  when it passes C2, and give each derived item its number. This module also
  exports the two pure helpers: the URL check (C2) and the address builder
  (C1). `hooks/pane.tsx` imports them, as it already imports `refresh`.
- `hooks/events.ts`: give the issue-closed and merge-failed events their
  number (C1).
- `hooks/pane.tsx`: draw each number of O1 as a `Link` (C3, C4).
- `types/index.d.ts`: the optional `url` and `number` fields (C5).
- The mod's tests for all of the above.
- `README.md`, Status pane section:
  - After the paragraph on the status line summary: "Every issue, PR and
    milestone number in the pane is a link to its GitHub page: ctrl+click
    opens it. A terminal without hyperlink support shows the address after the
    number instead, which cuts the rest of the row at the pane's edge. The
    status line stays text."
  - In the read-only paragraph, "offers only open and refresh" becomes "offers
    only open and refresh, plus the links the terminal opens".
  - "Verified on Claude Code 2.1.312" names the version the QA gate (V8) runs
    on.
- The constitution change below.
- Design reference: `docs/design/status-pane.svg` stays the pane's design,
  unchanged (see Prior decisions).

### Out of scope

- The status line. `$.ui.status(text)` draws plain text, and a link there would
  need a `ui.render` hook on `StatusLine`. That site is the row of the person's
  own `statusLine` setting, which loopkit does not own.
- Everything but the number: titles, bars, figures, note lines, and the rows
  that show no GitHub number (an open question, a held ask, a running task, a
  roadmap phase, and the event kinds without a number: subagent, task, denial,
  compaction, usage limit).
- Any action a click triggers inside Claude Code (`ui.press`, a prompt fill):
  the terminal opens the address, the mod does nothing.

## Constraints

- C1. An address is the repository URL, a page and the stored number, nothing
  else: `<url>/issues/<n>`, `<url>/pull/<n>` or `<url>/milestone/<n>`. The
  number is the item's or event's stored number, a positive safe integer. No
  title, body, branch, label, roadmap or session text becomes part of an
  address. A `gh pr merge` command that names another repository (`-R` or
  `--repo`) stores no number, so its event draws plain.
- C2. The repository URL is used only when it matches
  `https://<host>/<owner>/<repo>`:
  - a host of letters, digits, dots and hyphens, with an optional `:<port>`;
  - an owner and a repo of letters, digits, `.`, `_` and `-`, neither of them
    `.` or `..`;
  - nothing after the repo.

  Otherwise — and for a snapshot without a URL — the row is drawn plain,
  exactly as today.
- C3. Only the reference is the link: the bold `#<n>`, `PR #<n>` or
  `milestone #<n>` of a row, and the leading `#<n>` or `PR #<n>` of an event.
  A reference the width cut leaves incomplete is drawn plain.
- C4. The element tree draws the same texts and the same row count as before.
  The outermost `Text` of a row that holds a `Link` carries
  `wrap="truncate-end"`. On a terminal without OSC 8, the engine's fallback
  address (after the reference, dim) then cuts the rest of the row at the
  pane's edge and adds no row.
- C5. The mod stays read-only and its state compatible:
  - It makes no `$` call beyond the Verify read-only guard's current allowlist.
  - The one `gh` change is a field added to a read.
  - `Snapshot.url`, `Item.number` and `FeedEvent.number` are optional, so the
    snapshot keeps its shape tag `snapshot-2`.
  - A value the previous version stored draws plain until the next read.

## Foundation-doc changes

### docs/constitution.md — Architecture principles, "Read-only status mod": MODIFIED

Lands: Outcome 1

Replaces:

```text
- **Read-only status mod.** The mod reads GitHub only through `gh` read
  commands passed as argv, and the session only through its hooks. It writes
  nothing to GitHub or disk, starts no turn, tool call, subagent or skill, and
  offers no action but open and refresh. Its state is session atoms, never
  `$.store` or a file; its timer only re-reads, so it is no scheduler. GitHub
  text is displayed as inert data. Outside a loopkit project it stays silent.
  (grep-verifiable.)
```

Target text:

```text
- **Read-only status mod.** The mod reads GitHub only through `gh` read
  commands passed as argv, and the session only through its hooks. It writes
  nothing to GitHub or disk, starts no turn, tool call, subagent or skill, and
  offers no action but open and refresh. A number it shows may link to its
  issue, PR or milestone page on GitHub, built from the repository's URL and
  the number alone; the terminal opens the link, never the mod. Its state is
  session atoms, never `$.store` or a file; its timer only re-reads, so it is
  no scheduler. GitHub text is displayed as inert data. Outside a loopkit
  project it stays silent. (grep-verifiable.)
```

## Prior art

- [In-session status pane — loopkit state and session signals in one view (feature: status-pane)](../prior-art.md#in-session-status-pane--loopkit-state-and-session-signals-in-one-view-feature-status-pane)
  — the first-party mod API: the `Link` element this spec reuses. Its AVOID
  ("a pane that acts") is kept: a link opens a page and changes nothing.
- [State-machine trust boundary — untrusted GitHub text as instruction/shell (feature: trust-boundary)](../prior-art.md#state-machine-trust-boundary--untrusted-github-text-as-instructionshell-feature-trust-boundary)
  — why no GitHub or session text becomes part of an address (C1).

## Human prerequisites

none

## Prior decisions

| Decision | Rationale | Date |
|---|---|---|
| Track: full-spec, one issue | The change amends the constitution's "Read-only status mod" principle ("offers no action but open and refresh"), and a foundation-doc edit belongs to planning; the code fits one PR | 2026-11-30 |
| The native `Link` element, never a hand-written escape | `$.ui.resolve(e)` gives `Link` on every surface: an OSC 8 span on the terminal (its text then the address in dim where unsupported), an anchor on desktop (Claude Code 2.1.332 mod types) | 2026-11-30 |
| The base is the `url` field of `gh repo view`, never `https://github.com/` plus `nameWithOwner` | The same read already runs; a GitHub Enterprise host keeps its own address | 2026-11-30 |
| The page follows the kind: `qa` and a milestone row → `milestone`; `spec` and `merge-failed` → `pull`; `escalated`, `parked`, `frontier` and `issue-closed` → `issues`; `phase` and every other event kind → no link | Each kind already names what its number is; the GitHub paths are `/milestone/<n>`, `/pull/<n>`, `/issues/<n>` | 2026-11-30 |
| Numbers are stored, never parsed from display text: `Item.number` (every kind but `phase`), `FeedEvent.number` (`issue-closed`, `merge-failed`), `Snapshot.url` | The text is cut and titled for display; a number taken from it could be a title's. Optional fields keep the stored shape (C5); a deliberate exception to session-meters' "a new field needs a new shape", since a missing field draws plain (V6) | 2026-11-30 |
| Only the number is the link, not the row (C3) | The human's choice at the spec-acceptance gate, as asked: the number is what is clicked. The mod cannot ask whether the terminal draws OSC 8; where it does not, the address after the number cuts the rest of a linked row (title, bar, figures, event verb). A row-wide link would have kept the row whole; the human chose the number | 2026-11-30 |
| No new design artifact | The element tree draws the same texts and rows (C4); `docs/design/status-pane.svg` stays the design, and `docs/design.md` draws a diagram only when it clarifies a decision. The fallback cut on a terminal without OSC 8 is the engine's, recorded in Risks | 2026-11-30 |

## Tracking

- Milestone: [status-links](https://github.com/skrischer/loopkit/milestone/32), `Depends on milestone: none`.
- Planned issues: created from this spec once it is merged, exactly these.
  1. feat(status): link the pane's numbers to their GitHub pages — O1,
     O2; `hooks/github.ts`, `hooks/events.ts`, `hooks/pane.tsx`,
     `types/index.d.ts`, the mod's tests, `README.md`, `docs/constitution.md`;
     Depends on: none. Acceptance: V1, V2, V3, V4, V5, V6, V7.
- QA gate: V8.

Each issue references this spec path in its body.

## Verification

- [ ] V1. Verify passes, its read-only guard with the call allowlist unchanged
  (O1, C5)
- [ ] V2. A test of the helpers in `hooks/github.ts`. The URL
  `https://github.com/o/r` with issue, pull and milestone 12 gives
  `https://github.com/o/r/issues/12`, `/pull/12` and `/milestone/12`. Each of
  these gives no address:
  - an `http:` or `javascript:` URL;
  - a URL with a path past the repo, a space or a control character;
  - a missing owner or repo, or an owner or repo of `.` or `..`;
  - a number that is 0, negative, fractional or past the safe range.

  (C1, C2)
- [ ] V3. A refresh test:
  - `gh repo view` is called with `--json nameWithOwner,url`;
  - a valid URL is kept on the snapshot and an invalid one is not;
  - a failed read keeps the previous snapshot's URL;
  - derived items carry their numbers, and a phase none.

  (C2, C5)
- [ ] V4. A pane test with a URL, one item of each kind, a milestone row and
  both linked event kinds:
  - each reference of O1 is a `Link` whose text is the reference and whose
    address follows the kind's page;
  - titles, notes, phases, asks, tasks and an event of another kind hold no
    `Link`;
  - a row or event cut through its reference holds none;
  - a merge-failed event from a command with `-R` or `--repo` holds none.

  (O1, C1, C3)
- [ ] V5. A pane test: the drawn texts and `paneRows` are the same for a
  snapshot with and without a URL, and the outermost `Text` of every row that
  holds a `Link` has `wrap="truncate-end"` (C4)
- [ ] V6. A pane test seeding a snapshot stored without `url`, and items and
  events without `number`: the pane draws as before, with no `Link` (C2, C5)
- [ ] V7. The constitution change landed verbatim with the issue PR, and the
  README carries the In-scope sentences and version line (O2)
- [ ] V8. The QA gate. Load the merged mod: start a session with
  `claude --plugin-dir <loopkit checkout>`, or update the plugin after a
  release. In a terminal with hyperlink support, ctrl+click each of these and
  check that it opens its page in the browser:
  - a milestone number;
  - an issue number in Up next;
  - a `PR #<n>`, when one is open.

  In a terminal Claude Code draws without OSC 8 (for example inside tmux), the
  rows keep their count, and the address after a number cuts the rest of its
  row (O1, C4)

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| The terminal (or tmux) has no OSC 8 support, or Claude Code judges so | The engine draws the address after the number, dim, and the rest of the row is cut at the pane's edge: the number and the address stay readable, the row count holds (C4). The human accepted this at the gate over a row-wide link. V8 checks it |
| A forged repository URL turns a link into a lure | The address takes only a URL that passes C2's pattern, plus a stored integer; any other value draws the row plain |
| An engine whose `$.ui.resolve` has no `Link` | The README names the version the QA gate verified, as it does for the mod today |

## Decision log

Implementation choices only, added pre-merge on the issue branch.
