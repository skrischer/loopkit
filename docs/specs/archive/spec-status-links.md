# Spec: status-links

> Created: 2026-11-30

Every issue, PR and milestone number the status pane shows becomes a link to
its GitHub page, so the human opens the details with the terminal's link
gesture (ctrl+click) instead of looking the number up. A click on a number
turns the pane into that item's detail view, so the human need not leave the terminal. This spec carries no lifecycle state — acceptance is the spec merged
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
- [ ] O3. A press on the number of an issue or PR row of Needs you or Up
  next turns the status pane into that item's detail view: for an issue its title, state,
  milestone, board status, labels, `Depends on` line, body and last comments;
  for a PR its title, state, branch, draft flag, body and last comments. A
  `Back` button returns to the list. The constitution and the architecture
  state the detail view.
- [ ] O4. A press on the number of a milestone row (`milestone #<n>` in Needs
  you, `#<n>` in Milestones) shows the milestone's title, description and its issues
  (number, state, title); a press on one of those shows that issue's detail,
  and `Back` steps back one view at a time. The README states the detail view.

## Scope

### In scope

- `hooks/github.ts`: read the repository's web URL in the existing
  `gh repo view` call (`--json nameWithOwner,url`), keep it on the snapshot
  when it passes C2, and give each derived item its number. This module also
  exports the two pure helpers: the URL check (C2) and the address builder
  (C1). `hooks/pane.tsx` imports them, as it already imports `refresh`.
- `hooks/events.ts`: give the issue-closed and merge-failed events their
  number (C1).
- `hooks/pane.tsx`: draw each number of O1 as a `Markdown` reference link (C3, C4, C6).
- `types/index.d.ts`: the optional `url` and `number` fields (C5).
- The mod's tests for all of the above.
- `README.md`, Status pane section:
  - After the paragraph on the status line summary: "The status line stays
    text." (the QA verdict of C6 moved the link sentence into the detail
    sentence below).
  - In the read-only paragraph, "offers only open and refresh" becomes "offers
    only open and refresh, plus the links the terminal opens".
  - "Verified on Claude Code 2.1.312" names the version the QA gate (V8) runs
    on.
- The constitution changes below.
- `hooks/pane.tsx`: an issue or PR row of Needs you and Up next (issue 2),
  then a milestone row (issue 3), becomes a `Markdown` reference link
  (C6); the pane draws the detail view in place of the list while one is open
  (C7).
- `hooks/github.ts`: export its `gh` helper for the detail reads (C8) and
  update its two comments that say only a milestone number reaches a command.
- `hooks/detail.ts` (new): the detail reads (C8) and the pure shaping of
  their JSON into what the view draws (C9).
- `types/index.d.ts`: the `detail` session atom (C7).
- `README.md`, Status pane section (issue 3): after the status line
  sentence, "A click on a number shows its details; ctrl+click opens GitHub.
  The details are an issue's or PR's body and last comments, or a milestone's
  issues. `Back` returns."; the read-only paragraph's "plus the links the terminal
  opens" becomes "plus the links the terminal opens and the detail view".
- `docs/design.md` (issue 3): the one-UI-surface paragraph names
  `docs/design/status-detail.svg` beside `status-pane.svg`.
- Design: `docs/design/status-pane.svg` stays the list's design;
  `docs/design/status-detail.svg` is the detail view's.

### Out of scope

- The status line. `$.ui.status(text)` draws plain text, and a link there would
  need a `ui.render` hook on `StatusLine`. That site is the row of the person's
  own `statusLine` setting, which loopkit does not own.
- Everything but the number: titles, bars, figures, note lines, and the rows
  that show no GitHub number (an open question, a held ask, a running task, a
  roadmap phase, and the event kinds without a number: subagent, task, denial,
  compaction, usage limit).
- Any write from the dialog (comment, close, label, merge) and any prompt
  fill: the detail view only reads and shows.
- Following a link inside a body or comment from the mod: a plain click on it
  does nothing; ctrl+click stays the terminal's own.
- A detail for an event row other than issue-closed and merge-failed, a
  roadmap phase, an ask or a task.
- A second pane or dialog: the detail is drawn inside `loopkit-status`.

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
  The `Text` beside a reference link carries `wrap="truncate-end"` (C6); no
  address is drawn after the number.
- C5. The mod stays read-only and its state compatible:
  - It makes no `$` call beyond the Verify read-only guard's current allowlist.
  - The one `gh` change is a field added to a read.
  - `Snapshot.url`, `Item.number` and `FeedEvent.number` are optional, so the
    snapshot keeps its shape tag `snapshot-2`.
  - A value the previous version stored draws plain until the next read.
- C6. A numbered reference that has a detail is a bold `Markdown` link
  `**[<ref>](<address>)**` (C2 builds the address), and no row holds a
  `Button`:
  - Its `key` is `<section>-<kind>-<n>` (`needs-issue-12`, `next-issue-12`,
    `needs-pull-34`, `needs-milestone-7`, `milestones-milestone-7`,
    `events-issue-3`) and its `onLinkPress` opens the detail of that kind and
    number. A plain click, where the surface reports clicks, raises the press;
    a ctrl or alt click opens the address on GitHub. No address is drawn:
    the `Markdown` sits alone in a `Box` as wide as the reference
    (`width` equals its length), one row high (`height={1}`), with
    `overflow="hidden"` and `flexShrink={0}`, so an address the engine
    appends falls outside the box and is cut.
  - The `Box` has a `key` `ref-<section>-<kind>-<n>` (distinct from the
    `Markdown`'s) and `hover={{ backgroundColor: 'inactive' }}`: under the
    pointer only the number lights. `inactive` is a theme key; the surface
    applies the hover, no hook runs and nothing crosses to the mod
    (`BoxProps.hover`, Claude Code 2.1.334). No other element carries a `hover`.
  - The row's first line is a `Box` row (`flexWrap="nowrap"`) of that
    reference `Box` and a `Text` (`wrap="truncate-end"`) holding the rest of the
    line as drawn before, cut to the width the reference leaves. Only the
    reference goes into `Markdown`, never a title.
  - Rows: issue and PR rows of Needs you and Up next, milestone rows of Needs
    you and Milestones, and the issue-closed and merge-failed events. A row
    without a valid address or stored number, a reference of another form, a
    phase and every other event draw the reference as plain text, with no
    click. The list draws the same texts and row count as before; a milestone
    row keeps its bar, `closed/total` and percent.
- C7. The detail is a view of the `loopkit-status` pane, never a second pane:
  - The session atom `detail` holds `{ stack }`, each entry
    `{ kind, number, view }`, `view` being `loading`, the shaped detail or
    `{ error }`. A press from the list sets a one-entry stack; a press inside a
    milestone view pushes an entry; `Back` pops one, and an empty stack (or an
    unset atom, as after a reload or `/clear`) draws the list.
  - A read's result is written only while the stack's top entry still names
    the same kind and number, so a late answer never overwrites a newer press.
  - The view draws a header line (the reference as its `Link`, then the title),
    the fields of O3 or O4, and a `plain` `Button` `Back` with `hotkey` `b`. In
    a milestone view each issue row is a `Markdown` link keyed
    `detail-issue-<n>` that pushes its detail, as in C6. Its body scrolls with the pane keys.
  - No `$` call beyond the Verify allowlist: no `$.ui.open`, `$.ui.close` or
    `$.ui.focus` for the view.
- C8. The detail reads run only on a press, through the `gh` helper exported
  from `hooks/github.ts` (the one `$.process.run` the Verify guard allows),
  with a validated positive safe integer as the only GitHub-derived argument:
  - issue: `gh issue view <n> --json number,title,state,body,labels,milestone,projectItems,comments`;
  - PR: `gh pr view <n> --json number,title,state,body,headRefName,isDraft,comments`;
  - milestone: `gh api repos/{owner}/{repo}/milestones/<n>` and
    `gh issue list --milestone <n> --state all --limit 200 --json number,title,state`.
  A failed read draws its first error line in the view. No timer re-reads a
  detail; a new press reads again. No string literal in `hooks/` matches the
  Verify write-token grep.
- C9. Detail text is inert:
  - titles, labels, branch, body and comment text are cleaned of control
    characters (bodies and comments keep their newlines);
  - a body is cut to 20,000 characters, each comment to 4,000; only the last 5
    comments show, oldest first, each under its author and date;
  - a Markdown link whose target does not start with `https://` is rewritten
    to its text before drawing;
  - bodies and comments are drawn as `Markdown` with a `key` and an
    `onLinkPress` that does nothing;
  - no detail text reaches the model, a command argument or an address.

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

### docs/constitution.md — Architecture principles, "Read-only status mod": MODIFIED (the detail view)

Lands: Outcome 3

Written against the pending target text of the change above.

Replaces:

```text
  offers no action but open and refresh. A number it shows may link to its
  issue, PR or milestone page on GitHub, built from the repository's URL and
  the number alone; the terminal opens the link, never the mod. Its state is
```

Target text:

```text
  offers no action but open and refresh. A number it shows may link to its
  issue, PR or milestone page on GitHub, built from the repository's URL and
  the number alone; the terminal opens the link, never the mod. A press on an
  issue, PR or milestone row reads that item with `gh` and shows it in the
  pane; the view writes nothing and follows no link in what it shows. Its state is
```

### docs/architecture.md — Component map, the `hooks/` + `types/` row: MODIFIED

Lands: Outcome 3

Replaces:

```text
| `hooks/` + `types/` | The status mod: a TypeScript module Claude Code runs (`hooks/hooks.json`) with its state contract (`types/`); inputs GitHub (`gh`) and session events (turn, tool and agent events, plus the meter events: `session.measure`, compaction, stop failure, permission denial), outputs a pane and a status-line entry |
```

Target text:

```text
| `hooks/` + `types/` | The status mod: a TypeScript module Claude Code runs (`hooks/hooks.json`) with its state contract (`types/`); inputs GitHub (`gh`) and session events (turn, tool and agent events, plus the meter events: `session.measure`, compaction, stop failure, permission denial), outputs a pane (the list, or the detail view a press on a row opens) and a status-line entry |
```

### docs/architecture.md — Key flows, flow 8: MODIFIED

Lands: Outcome 3

Replaces:

```text
   running and up next -> pane + status line; re-read after a turn, after a
   merge and every 2 minutes.
```

Target text:

```text
   running and up next -> pane + status line; re-read after a turn, after a
   merge and every 2 minutes. A press on an issue, PR or milestone row reads
   that item (`gh`) into the pane's detail view; `Back` returns to the list.
```

## Prior art

- [In-session status pane — loopkit state and session signals in one view (feature: status-pane)](../../prior-art.md#in-session-status-pane--loopkit-state-and-session-signals-in-one-view-feature-status-pane)
  — the first-party mod API: the `Link` element this spec reuses. Its AVOID
  ("a pane that acts") is kept: a link opens a page and changes nothing.
- [State-machine trust boundary — untrusted GitHub text as instruction/shell (feature: trust-boundary)](../../prior-art.md#state-machine-trust-boundary--untrusted-github-text-as-instructionshell-feature-trust-boundary)
  — why no GitHub or session text becomes part of an address (C1), and why
  detail text stays inert (C9).
- The status-pane concern's new entry "In-terminal detail views (list → detail)"
  — the Linear-tickets mod, a repo-dashboard mod, the herdr GitHub-issues pane
  and gh-dash all open the detail in the tool, with the browser as fallback.
  The Link entry's AVOID ("a press handler that acts on the click") holds: the
  press only reads and draws.

## Human prerequisites

none

## Prior decisions

| Decision | Rationale | Date |
|---|---|---|
| Track: full-spec (re-planned to three issues, below) | The change amends the constitution's "Read-only status mod" principle ("offers no action but open and refresh"), and a foundation-doc edit belongs to planning; the code fits one PR | 2026-11-30 |
| Re-plan: the detail dialog joins this spec and milestone #32 as issues 2 and 3; #367 stays issue 1, unchanged | The human asked on 2026-12-01 to read details without leaving the terminal. The dialog and the links change the same rows in `hooks/pane.tsx` and the same constitution sentence, so one milestone avoids rebuilding the rows twice; three issues meet the phase-size limit | 2026-12-01 |
| A row is a `Link` plus a `plain` `Button`, not one element (superseded by the QA verdict below) | A `Button` holds only strings and `Text`, never a `Link` (2.1.333 `ButtonProps`); so the number keeps ctrl+click to GitHub and the rest of the row takes the press | 2026-12-01 |
| The reference is a `Markdown` link with `onLinkPress`; the row's `Button` and the visible address go | The human's verdict at the milestone-QA gate: a plain click on a number opens the detail, ctrl+click opens GitHub, no URL is shown and no Button highlight covers the rest of the row. `Markdown` (2.1.333 `MarkdownProps`) raises a plain click as a press and opens a ctrl or alt click, which is that behaviour in one element | 2026-12-01 |
| The detail is a view inside `loopkit-status`, not a second pane | `$.ui.open`'s `focus` is a request the surface refuses while a pane holds the keys (2.1.333 `PaneOpenArgs`), and a press always comes from the focused status pane: a second pane would open without the keys, Esc would not close it and its buttons would be out of reach. The status pane already holds the focus ring and scrolls; only one pane shows at a time anyway | 2026-12-01 |
| Click needs the fullscreen layout (supersedes "the keyboard reaches the rows") | The terminal reports clicks only in the fullscreen layout. The row `Button` was the keyboard target and is gone; whether a `Markdown` link takes Tab and Enter is not established, so the detail is promised for a click only | 2026-12-01 |
| Bodies render as `Markdown` with a no-op `onLinkPress` | An issue body is Markdown; the engine's renderer draws it as a reply. A plain click on a link in untrusted text must not act, so the press does nothing; ctrl+click remains the person's own choice | 2026-12-01 |
| The native `Link` element, never a hand-written escape | `$.ui.resolve(e)` gives `Link` on every surface: an OSC 8 span on the terminal (its text then the address in dim where unsupported), an anchor on desktop (Claude Code 2.1.332 mod types) | 2026-11-30 |
| The base is the `url` field of `gh repo view`, never `https://github.com/` plus `nameWithOwner` | The same read already runs; a GitHub Enterprise host keeps its own address | 2026-11-30 |
| The page follows the kind: `qa` and a milestone row → `milestone`; `spec` and `merge-failed` → `pull`; `escalated`, `parked`, `frontier` and `issue-closed` → `issues`; `phase` and every other event kind → no link | Each kind already names what its number is; the GitHub paths are `/milestone/<n>`, `/pull/<n>`, `/issues/<n>` | 2026-11-30 |
| Numbers are stored, never parsed from display text: `Item.number` (every kind but `phase`), `FeedEvent.number` (`issue-closed`, `merge-failed`), `Snapshot.url` | The text is cut and titled for display; a number taken from it could be a title's. Optional fields keep the stored shape (C5); a deliberate exception to session-meters' "a new field needs a new shape", since a missing field draws plain (V6) | 2026-11-30 |
| Only the number is the link, not the row (C3) | The human's choice at the spec-acceptance gate, as asked: the number is what is clicked. A row-wide link was not chosen | 2026-11-30 |
| No address line below a row; the engine keeps its hyperlink verdict to itself; without OSC 8 a press does not land | The human's verdict at the milestone QA gate (2026-12-02): the mod cannot learn whether Claude Code judges the terminal link-capable, and where it judges not, a plain click raises no press either, so an address line would be offered for nothing. The reference `Box` (C6) cuts the appended address instead | 2026-12-02 |
| A `Box` hover with the `inactive` theme key lights the number | The human's verdict at the milestone QA gate (2026-12-02): the pointer on a number lights only the number. A `Markdown` is a leaf and takes no `hover`, so the reference `Box` (C6) carries it; `inactive` is a theme key, so the colour follows the person's theme | 2026-12-02 |
| No new design artifact for the links; `docs/design/status-detail.svg` for the dialog | The links leave the drawn texts and rows unchanged (C4), so `docs/design/status-pane.svg` stays the list's design. The dialog is a new view, so its layout is drawn as a mock per `docs/design.md` | 2026-12-01 |

## Tracking

- Milestone: [status-links](https://github.com/skrischer/loopkit/milestone/32), `Depends on milestone: none`.
- Planned issues: created from this spec once it is merged, exactly these.
  1. feat(status): link the pane's numbers to their GitHub pages — O1,
     O2; `hooks/github.ts`, `hooks/events.ts`, `hooks/pane.tsx`,
     `types/index.d.ts`, the mod's tests, `README.md`, `docs/constitution.md`;
     Depends on: none. Acceptance: V1, V2, V3, V4, V5, V6, V7.
     (Created as #367.)
  2. feat(status): a detail view for issue and PR rows — O3;
     `hooks/github.ts`, `hooks/pane.tsx`, `hooks/detail.ts`,
     `types/index.d.ts`, the mod's tests, `docs/constitution.md`,
     `docs/architecture.md`; design `docs/design/status-detail.svg`;
     Depends on: #367. Acceptance: V1, V9, V10, V11, V12, V16.
  3. feat(status): milestone detail with drill-down, docs — O4;
     `hooks/detail.ts`, `hooks/pane.tsx`, the mod's tests, `README.md`,
     `docs/design.md`; Depends on: issue 2. Acceptance: V1, V13, V14.
- QA gate: V8, V15.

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
  - each reference of O1 is a `Markdown` link whose text is the reference and
    whose address follows the kind's page;
  - titles, notes, phases, asks, tasks and an event of another kind hold no
    `Markdown`;
  - a row or event cut through its reference holds none;
  - a merge-failed event from a command with `-R` or `--repo` holds none.

  (O1, C1, C3)
- [ ] V5. A pane test: the drawn texts and `paneRows` are the same for a
  snapshot with and without a URL, and the `Text` beside every reference link
  has `wrap="truncate-end"` (C4)
- [ ] V6. A pane test seeding a snapshot stored without `url`, and items and
  events without `number`: the pane draws as before, with no `Markdown` link (C2, C5)
- [ ] V7. The first constitution change landed verbatim with the issue PR, and the
  README carries the In-scope sentences and version line (O2)
- [ ] V8. The QA gate. Load the merged mod: start a session with
  `claude --plugin-dir <loopkit checkout>`, or update the plugin after a
  release. In a terminal with hyperlink support, ctrl+click each of these and
  check that it opens its page in the browser:
  - a milestone number;
  - an issue number in Up next;
  - a `PR #<n>`, when one is open.

  In a terminal Claude Code draws without OSC 8 (for example with
  `FORCE_HYPERLINK=0`; tmux from 3.4 counts as link-capable), the rows keep their count and draw no address
  after a number: `#32 status-links ███  4/4  100%`. The number is plain text
  there and a click on it does nothing (O1, C4, C6)

- [ ] V9. A pane test: each reference with a detail (issue, PR and milestone
  rows, issue-closed and merge-failed events) is a `Markdown` keyed
  `<section>-<kind>-<n>` whose text is the bold link, the only child of a
  `Box` (`width` the reference's length, `height` 1, `overflow="hidden"`,
  `flexShrink` 0, `key` `ref-<section>-<kind>-<n>`), beside a `Text` cut to
  the width left. The `Box`'s `hover` is not visible to the 2.1.334 test
  view, so V15 checks it live; pressing its link opens the right detail; no row `Button`
  remains (only `Refresh` and `Back`); a row without an address or number,
  phases and other events draw plain text; the milestone row keeps its bar and
  figures, and `paneRows` is unchanged (C6)
- [ ] V10. A test pressing an issue row and a PR row: the pane draws the
  detail view with the O3 fields and a `Back` button, exactly the C8 argv runs
  once per press, no `$.ui.open` runs, `Back` returns to the list, an unset
  `detail` draws the list, and a late answer for an earlier press does not
  overwrite the current view (O3, C7, C8)
- [ ] V11. A test of the shaping in `hooks/detail.ts`: control characters are
  stripped (newlines kept in bodies and comments), a body is cut at 20,000 and
  a comment at 4,000 characters, only the last 5 comments show, oldest first,
  a link target not starting with `https://` becomes its text, and a body is a
  `Markdown` with a `key` whose link press calls nothing (C9)
- [ ] V12. A test of a failed read: the view draws the first error line, and a
  number that is not a positive safe integer runs no command (C7, C8)
- [ ] V13. A test pressing a milestone row in Needs you and in Milestones: the
  two C8 milestone reads run, the view draws title, description and its issue
  rows (`Markdown` links keyed `detail-issue-<n>`); pressing one shows its
  detail, and `Back` returns to the milestone, then to the list (O4, C6, C7,
  C8)
- [ ] V14. The README carries the detail sentence and the reworded read-only
  paragraph, and `docs/design.md` names `status-detail.svg` (O4)
- [ ] V15. The QA gate. In the fullscreen layout: a click on an Up next row
  shows its issue's detail, the body reads as Markdown and scrolls with the
  pane keys, `Back` returns; a click on a Milestones row lists its issues and
  one of them opens, `Back` twice returns to the list. Check
  that the reference sits inline in its row, with the rest of the row cut to the
  width left, and that ctrl+click on a number opens GitHub. In the fullscreen layout, the
  pointer on a number lights only the number. The detail needs a
  click in the fullscreen layout; a `Markdown` link's keyboard reach is not
  established (O3, O4)
- [ ] V16. The second constitution change and both architecture changes landed
  verbatim with issue 2's PR (O3)

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| The terminal (or tmux) has no OSC 8 support, or Claude Code judges so | The engine appends the address to the `Markdown`; the reference `Box` cuts it (C6), so the row draws as with hyperlinks and the row count holds (C4). The number is plain, unclickable text there. V8 checks it |
| A forged repository URL turns a link into a lure | The address takes only a URL that passes C2's pattern, plus a stored integer; any other value draws the row plain |
| An untrusted body draws misleading content (a fake link, a `file:` link, a huge text) | C9: control characters stripped, length cut, non-`https` link targets drawn as text, link presses do nothing; the text reaches neither the model nor a command |
| A milestone with many issues makes a long dialog | The list reads at most 200 issues; the pane scrolls with its keys |
| An engine whose `$.ui.resolve` has no `Markdown` or `Link` | The README names the version the QA gate verified, as it does for the mod today |

## Decision log

Implementation choices only, added pre-merge on the issue branch.

- #369: a non-`https` autolink (`<target>`) is rewritten to its target text beside the inline `[text](target)` form (C9); the detail's `Back` sits after the comments, as in the design, with `b` reaching it from anywhere in the view.
- #370: a milestone's own press and the Needs you `qa` row share one kind `milestone`; the milestone view draws its description as the `detail-body` `Markdown` and its issue count as `closed/total` in the fields line; a press inside it pushes an `issue` entry (`openDetail` with `push`), so `Back` pops to the milestone, then to the list.
- #377: the reference `Box` carries no `key`; the `Markdown` keeps it, so a key lookup still finds the link. #378 then gave the `Box` its own key, `ref-<section>-<kind>-<n>`, for the hover scope; the `Markdown` keeps `<section>-<kind>-<n>`.
