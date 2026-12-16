# The `## Supervisor` section (Step 9)

> Paths in this file are relative to this file.

Step 9 writes this block into the project's `CLAUDE.md`, after the Autonomy
grant, exactly. `CLAUDE.md` gets no path substitution, so the block names no
plugin path and carries the core of the plain-language rules itself.

```text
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
```

End of the Supervisor section.
