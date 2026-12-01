import { atom, read } from 'claude-code'
import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import type { Ask, Asking, Beat, DetailComment, DetailEntry, DetailKind, FeedEvent, Item, Meters, MilestoneRow, Snapshot, Task } from '../types'
import { closeDetail, openDetail } from './detail'
import { pageUrl, refresh } from './github'
import type { Page } from './github'
import { headerLine } from './meters'

// The engine's scan follows only references written in this file, so the
// state refs are spelled here; their defaults live in types/index.d.ts.
// Same shape tag as hooks/status.ts: a write without it reads back as the default.
const snapshot = atom({ plugin: 'loopkit', key: 'snapshot' } as const, null as Snapshot | null, { shape: 'snapshot-2' })
const isRefreshing = { plugin: 'loopkit', key: 'isRefreshing' } as const
const asks = { plugin: 'loopkit', key: 'asks' } as const
const asking = { plugin: 'loopkit', key: 'asking' } as const
const tasks = { plugin: 'loopkit', key: 'tasks' } as const
const calls = { plugin: 'loopkit', key: 'calls' } as const
const now = { plugin: 'loopkit', key: 'now' } as const
const meters = { plugin: 'loopkit', key: 'meters' } as const
const beat = { plugin: 'loopkit', key: 'beat' } as const
const lastText = { plugin: 'loopkit', key: 'lastText' } as const
const events = { plugin: 'loopkit', key: 'events' } as const
const detail = { plugin: 'loopkit', key: 'detail' } as const

const MIN_WIDTH = 30
const BAR_CELLS = 10
const MAX_TASKS = 8
const MAX_FRONTIER = 6
const MAX_PHASES = 3
const MAX_EVENTS = 8
const ASK_PREFIX = 'Needs you: '

// <1m, <n>m or <h>h <m>m. A negative span (clock skew) reads as zero.
export function ageText(ms: number): string {
  const minutes = Math.floor(Math.max(0, ms) / 60_000)
  if (minutes < 1) return '<1m'
  if (minutes < 60) return `${minutes}m`

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

// Cuts text to a width with an ellipsis.
export function cut(text: string, width: number): string {
  if (width <= 0) return ''
  if (text.length <= width) return text

  return `${text.slice(0, Math.max(0, width - 1))}…`
}

export function bar(closed: number, total: number): { filled: string; empty: string } {
  const cells = total > 0 ? Math.round((BAR_CELLS * closed) / total) : 0
  const filled = Math.min(BAR_CELLS, Math.max(0, cells))

  return { filled: '█'.repeat(filled), empty: '░'.repeat(BAR_CELLS - filled) }
}

function clock(ms: number): string {
  const d = new Date(ms)
  const two = (n: number): string => String(n).padStart(2, '0')

  return `${two(d.getHours())}:${two(d.getMinutes())}`
}

export function taskNote(task: Task, at: number): string {
  let note = task.kind
  if (task.detail) note += ` · ${task.detail}`
  note += ` · ${ageText(at - task.firstSeen)}`
  if (task.kind === 'subagent' && task.lastActivity !== undefined) note += ` · active ${ageText(at - task.lastActivity)}`

  return note
}

export function askNote(ask: Ask, at: number, callCount: number): string {
  let note = `${ageText(at - ask.firstSeen)} ago · ${Math.max(0, callCount - ask.callsAt)} calls since`
  if (ask.count > 1) note += ` · seen ${ask.count}×`

  return note
}

export function milestoneNote(m: MilestoneRow): string {
  return m.living ? `living-spec · ${m.closed} closed` : `${m.inFlight} in flight · ${m.blocked} blocked`
}

const CLOSED = /^(#\d+ )(.*)( closed)$/
const MERGE_FAILED = /^(PR #\d+ )(.*?)( merge failed(?:: .*)?)$/

// Cuts an event's text to a width. An issue-closed or merge-failed row cuts
// its title and keeps what follows it; any other row is cut at the end.
export function cutEvent(kind: string, text: string, width: number): string {
  if (text.length <= width) return text
  const hit = kind === 'issue-closed' ? CLOSED.exec(text) : kind === 'merge-failed' ? MERGE_FAILED.exec(text) : null
  if (hit === null) return cut(text, width)
  const [, lead = '', title = '', tail = ''] = hit
  const room = width - lead.length - tail.length

  return room >= 2 ? lead + cut(title, room) + tail : cut(text, width)
}

// The GitHub page a numbered item or event links to, by its kind.
const PAGE: Record<string, Page> = {
  qa: 'milestone',
  spec: 'pull',
  escalated: 'issues',
  parked: 'issues',
  frontier: 'issues',
  'issue-closed': 'issues',
  'merge-failed': 'pull',
}

// The detail kind a row's press opens, by its item kind.
const DETAIL: Record<string, DetailKind> = {
  qa: 'milestone',
  spec: 'pull',
  escalated: 'issue',
  parked: 'issue',
  frontier: 'issue',
}

export function pageOf(kind: string): Page | undefined {
  return PAGE[kind]
}

// The reference an event's text leads with, when the event links.
export function eventRef(kind: string, n: number): string {
  return kind === 'merge-failed' ? `PR #${n}` : `#${n}`
}

type Press = { key: string; onPress: () => void }

export type PaneState = {
  snap: Snapshot | null
  held: readonly Ask[]
  question: Asking | null
  running: readonly Task[]
  events: readonly FeedEvent[]
  header: boolean // headerLine gave a line
}

const refLines = (item: Item): number => (item.note ? 2 : 1)

function needsLines(s: PaneState): number {
  const gates = s.snap?.gates ?? []
  const count = (s.question ? 1 : 0) + s.held.length + gates.length
  if (count === 0) return 2

  return 1 + (s.question ? 2 : 0) + 2 * s.held.length + gates.reduce((n, item) => n + refLines(item), 0)
}

function runningLines(s: PaneState): number {
  if (s.running.length === 0) return 2

  return 1 + 2 * Math.min(s.running.length, MAX_TASKS) + (s.running.length > MAX_TASKS ? 1 : 0)
}

// The line count renderPane draws for these atoms (a gap is one line).
export function paneRows(s: PaneState): number {
  const snap = s.snap
  if (snap === null) return 2 + (s.question || s.held.length > 0 ? needsLines(s) : 0) + (s.running.length > 0 ? runningLines(s) : 0) + 1
  const frontier = snap.upNext.filter(item => item.kind !== 'phase')
  const phases = snap.upNext.filter(item => item.kind === 'phase')
  const nextShown = [...frontier.slice(0, MAX_FRONTIER), ...phases.slice(0, MAX_PHASES)]
  const nextLines =
    1 + (nextShown.length === 0 ? 1 : nextShown.reduce((n, item) => n + refLines(item), 0)) + (snap.upNext.length > nextShown.length ? 1 : 0)
  const eventLines = 1 + (s.events.length === 0 ? 1 : Math.min(s.events.length, MAX_EVENTS) + (s.events.length > MAX_EVENTS ? 1 : 0))
  const milestoneLines = 1 + (snap.milestones.length === 0 ? 1 : 2 * snap.milestones.length)
  // loopkit, meta, [header], [error], six gaps and the Refresh button.
  const top = 2 + (s.header ? 1 : 0) + (snap.error ? 1 : 0)

  return top + needsLines(s) + milestoneLines + runningLines(s) + eventLines + nextLines + 6 + 1
}

// paneRows for the atoms as they stand now, for $.ui.open's `rows`. Before
// the first snapshot the content is not known yet: undefined keeps the
// engine's default height rather than a strip that stays small.
export async function openRows($: EngineInterface): Promise<number | undefined> {
  const at = await $.clock.now()
  const [snap, held, question, running, feed, m, b, text] = await Promise.all([
    read($, snapshot),
    read($, asks),
    read($, asking),
    read($, tasks),
    read($, events),
    read($, meters),
    read($, beat),
    read($, lastText),
  ])

  if (snap === null || snap === undefined) return undefined

  return paneRows({
    snap,
    held: held ?? [],
    question: question ?? null,
    running: running ?? [],
    events: feed ?? [],
    header: headerLine(m ?? { compactions: 0, limits: [] }, b ?? null, text ?? null, at) !== null,
  })
}

export async function renderPane($: EngineInterface, e: RenderInput): Promise<RenderElement> {
  const { Box, Text, Button, Link, Markdown } = $.ui.resolve(e)
  await read($, now)
  const at = await $.clock.now()
  // An unset atom reads undefined: the defaults live in types/index.d.ts.
  const [snapRead, refreshingRead, heldRead, questionRead, runningRead, callsRead, metersRead, beatRead, textRead, eventsRead, detailRead] = await Promise.all([
    read($, snapshot),
    read($, isRefreshing),
    read($, asks),
    read($, asking),
    read($, tasks),
    read($, calls),
    read($, meters),
    read($, beat),
    read($, lastText),
    read($, events),
    read($, detail),
  ])
  const snap: Snapshot | null = snapRead ?? null
  const refreshing = refreshingRead ?? false
  const held: Ask[] = heldRead ?? []
  const question: Asking | null = questionRead ?? null
  const running: Task[] = runningRead ?? []
  const callCount: number = callsRead ?? 0
  const meterRead: Meters = metersRead ?? { compactions: 0, limits: [] }
  const feed: FeedEvent[] = eventsRead ?? []
  const header = headerLine(meterRead, (beatRead ?? null) as Beat | null, textRead ?? null, at)
  const width = Math.max(MIN_WIDTH, e.props.bodyColumns)

  // One blank line: the design's gap after the header, between sections and before Refresh.
  const gap = <Text>{' '}</Text>
  const note = (text: string) => <Text dimColor>{'  ' + cut(text, width - 2)}</Text>
  const title = (mark: string, markColor: 'warning' | 'suggestion' | undefined, text: string) => (
    <Text>
      <Text bold={mark !== '●'} color={markColor}>
        {mark}
      </Text>
      {' ' + cut(text, width - mark.length - 1)}
    </Text>
  )
  // A reference drawn whole, as a link when it has an address.
  const linkOr = (shown: string, ref: string, href: string | undefined) =>
    href !== undefined && shown === ref ? <Link href={href}>{ref}</Link> : shown
  const refRow = (ref: string, text: string, noteText: string | undefined, href?: string, press?: Press) => {
    const shown = cut(ref, width)
    const linked = href !== undefined && shown === ref
    const rest = text ? ' ' + cut(text, Math.max(0, width - ref.length - 1)) : ''

    return (
      <Box flexDirection="column">
        {press !== undefined && shown === ref ? (
          <Box flexDirection="row" flexWrap="nowrap">
            <Text wrap={linked ? 'truncate-end' : undefined}>
              <Text bold>{linkOr(shown, ref, href)}</Text>
            </Text>
            <Button plain key={press.key} onPress={press.onPress}>
              {rest || ' '}
            </Button>
          </Box>
        ) : (
          <Text wrap={linked ? 'truncate-end' : undefined}>
            <Text bold>{linkOr(shown, ref, href)}</Text>
            {rest}
          </Text>
        )}
        {noteText ? note(noteText) : null}
      </Box>
    )
  }
  const numberPress = (section: string, kind: DetailKind, n: number | undefined, push: boolean): Press | undefined => {
    if (n === undefined || !Number.isSafeInteger(n) || n <= 0) return undefined

    return { key: `${section}-${kind}-${n}`, onPress: () => void openDetail($, kind, n, push).catch(() => undefined) }
  }
  // The press of a row of an issue, PR or milestone: its detail view, keyed by section, kind and number.
  const itemPress = (section: string, item: Item): Press | undefined => {
    const kind = DETAIL[item.kind]

    return kind === undefined ? undefined : numberPress(section, kind, item.number, false)
  }
  const itemHref = (item: Item): string | undefined => {
    const page = pageOf(item.kind)

    return page === undefined ? undefined : pageUrl(snap?.url, page, item.number)
  }
  const heading = (label: string, count: number, color?: 'warning' | 'suggestion' | 'success') => (
    <Text bold color={color}>{`${label} (${count})`}</Text>
  )
  const more = (n: number) => (n > 0 ? <Text dimColor>{`+${n} more`}</Text> : null)

  // Header: the repo line, then the dim header line with its limit part in the warning colour.
  const headerText = header === null ? '' : cut(header.text, width)
  const warnLength = header?.parts[0]?.warn ? Math.min(header.parts[0].text.length, headerText.length) : 0
  const headerRow =
    header === null ? null : (
      <Text>
        <Text color="warning">{headerText.slice(0, warnLength)}</Text>
        <Text dimColor>{headerText.slice(warnLength)}</Text>
      </Text>
    )
  const errorLine = snap?.error ? <Text color="error">{cut(snap.error, width)}</Text> : null
  const meta = snap
    ? `${snap.repo || 'GitHub'} · updated ${clock(snap.fetchedAt)}${refreshing ? ' · refreshing…' : ''}`
    : ''

  // Needs you: open question, held asks (newest first), then the GitHub gates.
  const gates: Item[] = snap?.gates ?? []
  const heldRows = [...held].sort((a, b) => b.lastSeen - a.lastSeen)
  const needsCount = (question ? 1 : 0) + heldRows.length + gates.length

  const needs = (
    <Box flexDirection="column">
      {heading('Needs you', needsCount, 'warning')}
      {needsCount === 0 ? <Text dimColor>Nothing needs you.</Text> : null}
      {question ? (
        <Box flexDirection="column">
          {title('?', 'warning', question.headers)}
          {note(`question open · waiting ${ageText(at - question.since)}`)}
        </Box>
      ) : null}
      {heldRows.map(ask => (
        <Box flexDirection="column">
          {title('›', 'warning', ask.text.startsWith(ASK_PREFIX) ? ask.text.slice(ASK_PREFIX.length) : ask.text)}
          {note(askNote(ask, at, callCount))}
        </Box>
      ))}
      {gates.map(item => refRow(item.ref, item.title, item.note, itemHref(item), itemPress('needs', item)))}
    </Box>
  )

  // The detail view of the pressed item, drawn in place of the list.
  const stack = detailRead?.stack ?? []
  const top: DetailEntry | undefined = stack[stack.length - 1]
  if (top !== undefined) {
    const back = (
      <Button plain key="detail-back" hotkey="b" onPress={() => void closeDetail($).catch(() => undefined)}>
        Back
      </Button>
    )
    const ref = top.kind === 'pull' ? `PR #${top.number}` : top.kind === 'milestone' ? `milestone #${top.number}` : `#${top.number}`
    const href = pageUrl(snap?.url, top.kind === 'pull' ? 'pull' : top.kind === 'milestone' ? 'milestone' : 'issues', top.number)
    const view = top.view
    const loaded = typeof view === 'object' && 'kind' in view ? view : null
    const heading = (
      <Text wrap="truncate-end">
        <Text bold>{href === undefined ? ref : <Link href={href}>{ref}</Link>}</Text>
        {loaded ? ' ' + cut(loaded.title, Math.max(0, width - ref.length - 1)) : ''}
      </Text>
    )
    const fields = loaded === null ? null : loaded.kind === 'milestone' ? (
      <Text dimColor>{cut(`milestone · ${loaded.issues.filter(i => i.state === 'closed').length}/${loaded.issues.length} closed`, width)}</Text>
    ) : loaded.kind === 'issue' ? (
      <Text dimColor>
        {cut(
          [
            'issue',
            loaded.state,
            loaded.milestone ?? 'no milestone',
            loaded.status ?? 'no status',
            `labels: ${loaded.labels.length > 0 ? loaded.labels.join(', ') : 'none'}`,
          ].join(' · '),
          width,
        )}
      </Text>
    ) : (
      <Text dimColor>{cut(['pull request', loaded.state, loaded.branch, loaded.draft ? 'draft' : 'ready'].join(' · '), width)}</Text>
    )
    const noLink = () => undefined
    const commentRow = (c: DetailComment, i: number) => (
      <Box flexDirection="column">
        <Text dimColor>{cut(`${c.author} · ${c.at}`, width)}</Text>
        <Markdown key={`detail-comment-${i}`} text={c.body} onLinkPress={noLink} />
      </Box>
    )

    if (loaded?.kind === 'milestone') {
      return (
        <Box flexDirection="column">
          {heading}
          {fields}
          {gap}
          <Markdown key="detail-body" text={loaded.description || '_No description._'} onLinkPress={noLink} />
          {gap}
          <Text bold>{`Issues (${loaded.issues.length})`}</Text>
          {loaded.issues.length === 0 ? <Text dimColor>No issues.</Text> : null}
          {loaded.issues.map(issue => {
            const issueRef = `#${issue.number}`
            const issueHref = pageUrl(snap?.url, 'issues', issue.number)
            const press = numberPress('detail', 'issue', issue.number, true)
            const rest = ' ' + cut(`${issue.state} · ${issue.title}`, Math.max(0, width - issueRef.length - 1))

            return (
              <Box flexDirection="row" flexWrap="nowrap">
                <Text wrap={issueHref !== undefined ? 'truncate-end' : undefined}>
                  <Text bold>{linkOr(issueRef, issueRef, issueHref)}</Text>
                </Text>
                {press !== undefined ? (
                  <Button plain key={press.key} onPress={press.onPress}>
                    {rest}
                  </Button>
                ) : (
                  <Text>{rest}</Text>
                )}
              </Box>
            )
          })}
          {gap}
          {back}
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        {heading}
        {view === 'loading' ? <Text dimColor>Reading GitHub…</Text> : null}
        {typeof view === 'object' && 'error' in view ? <Text color="error">{cut(view.error, width)}</Text> : null}
        {fields}
        {loaded?.kind === 'issue' && loaded.depends !== null ? <Text>{cut(loaded.depends, width)}</Text> : null}
        {loaded !== null ? gap : null}
        {loaded !== null ? <Markdown key="detail-body" text={loaded.body || '_No description._'} onLinkPress={noLink} /> : null}
        {loaded !== null ? gap : null}
        {loaded !== null ? <Text bold>{`Comments (${loaded.comments.length})`}</Text> : null}
        {loaded !== null && loaded.comments.length === 0 ? <Text dimColor>No comments.</Text> : null}
        {loaded !== null ? loaded.comments.map(commentRow) : null}
        {gap}
        {back}
      </Box>
    )
  }

  if (snap === null) {
    return (
      <Box flexDirection="column">
        <Text bold>loopkit</Text>
        <Text dimColor>{refreshing ? 'Reading GitHub…' : 'No status yet: run /loopkit-status.'}</Text>
        {question || heldRows.length > 0 ? needs : null}
        {running.length > 0 ? <Box flexDirection="column">{runningSection()}</Box> : null}
        <Button onPress={() => void refresh($).catch(() => undefined)}>Refresh</Button>
      </Box>
    )
  }

  function runningSection() {
    const shown = running.slice(0, MAX_TASKS)

    return (
      <Box flexDirection="column">
        {heading('Running', running.length, 'suggestion')}
        {running.length === 0 ? <Text dimColor>Nothing running.</Text> : null}
        {shown.map(task => (
          <Box flexDirection="column">
            {title('●', 'suggestion', task.description)}
            {note(taskNote(task, at))}
          </Box>
        ))}
        {more(running.length - shown.length)}
      </Box>
    )
  }

  function eventsSection() {
    const shown = feed.slice(0, MAX_EVENTS)

    return (
      <Box flexDirection="column">
        {heading('Events', feed.length)}
        {feed.length === 0 ? <Text dimColor>No events yet.</Text> : null}
        {shown.map(event => {
          const times = event.count > 1 ? ` ×${event.count}` : ''
          const stamp = clock(event.at)
          const shown = cutEvent(event.kind, event.text, Math.max(1, width - stamp.length - 1 - times.length))
          const page = pageOf(event.kind)
          const href = page === undefined || event.number === undefined ? undefined : pageUrl(snap?.url, page, event.number)
          const lead = event.number === undefined ? '' : eventRef(event.kind, event.number)
          const linked =
            href !== undefined && shown.startsWith(lead) && (shown.length === lead.length || shown[lead.length] === ' ')

          return (
            <Text wrap={linked ? 'truncate-end' : undefined}>
              <Text dimColor>{stamp}</Text>
              {' '}
              {linked ? <Link href={href}>{lead}</Link> : null}
              {linked ? shown.slice(lead.length) : shown}
              {times ? <Text color="warning">{times}</Text> : null}
            </Text>
          )
        })}
        {more(feed.length - shown.length)}
      </Box>
    )
  }

  const frontier = snap.upNext.filter(item => item.kind !== 'phase')
  const phases = snap.upNext.filter(item => item.kind === 'phase')
  const nextShown = [...frontier.slice(0, MAX_FRONTIER), ...phases.slice(0, MAX_PHASES)]
  const hidden = snap.upNext.length - nextShown.length

  return (
    <Box flexDirection="column">
      <Text bold>loopkit</Text>
      <Text dimColor>{cut(meta, width)}</Text>
      {headerRow}
      {errorLine}
      {gap}
      {needs}
      {gap}
      <Box flexDirection="column">
        {heading('Milestones', snap.milestones.length)}
        {snap.milestones.length === 0 ? <Text dimColor>No open milestone.</Text> : null}
        {snap.milestones.map(m => {
          const cells = bar(m.closed, m.total)
          const href = pageUrl(snap.url, 'milestone', m.number)
          const press = numberPress('milestones', 'milestone', m.number, false)
          const rest = [
            ` ${cut(m.title, Math.max(4, width - 31))} `,
            <Text color="success">{cells.filled}</Text>,
            <Text dimColor>{cells.empty}</Text>,
            `  ${m.closed}/${m.total}  ${m.percent}%`,
          ]

          return (
            <Box flexDirection="column">
              {press !== undefined ? (
                <Box flexDirection="row" flexWrap="nowrap">
                  <Text wrap={href !== undefined ? 'truncate-end' : undefined}>
                    <Text bold>{href !== undefined ? <Link href={href}>{`#${m.number}`}</Link> : `#${m.number}`}</Text>
                  </Text>
                  <Button plain key={press.key} onPress={press.onPress}>
                    {rest}
                  </Button>
                </Box>
              ) : (
                <Text wrap={href !== undefined ? 'truncate-end' : undefined}>
                  <Text bold>{href !== undefined ? <Link href={href}>{`#${m.number}`}</Link> : `#${m.number}`}</Text>
                  {rest}
                </Text>
              )}
              {note(milestoneNote(m))}
            </Box>
          )
        })}
      </Box>
      {gap}
      {runningSection()}
      {gap}
      {eventsSection()}
      {gap}
      <Box flexDirection="column">
        {heading('Up next', snap.upNext.length, 'success')}
        {nextShown.length === 0 ? <Text dimColor>Nothing unblocked.</Text> : null}
        {nextShown.map(item =>
          item.kind === 'phase' ? refRow(item.title, '', item.note) : refRow(item.ref, item.title, item.note, itemHref(item), itemPress('next', item)),
        )}
        {more(hidden)}
      </Box>
      {gap}
      <Button onPress={() => void refresh($).catch(() => undefined)}>Refresh</Button>
    </Box>
  )
}
