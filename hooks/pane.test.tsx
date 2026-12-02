import { describe, expect, mock, test } from 'claude-code/testing'

import type { Snapshot } from '../types'
import { ageText, bar, cut, cutEvent, paneRows } from './pane'
import { statusLine } from './status'

const PANE = {
  plugin: 'loopkit',
  component: 'Pane',
  requestId: 'loopkit-status',
  surface: 'terminal',
  props: {
    title: 'loopkit',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const snap = (over: Partial<Snapshot> = {}): Snapshot => ({
  repo: 'o/r',
  fetchedAt: 0,
  error: null,
  gates: [],
  milestones: [],
  upNext: [],
  titles: {},
  open: [],
  ...over,
})

const row = (n: number, over: Partial<Snapshot['milestones'][number]> = {}) => ({
  number: n,
  title: `m${n}`,
  closed: 1,
  total: 2,
  percent: 50,
  inFlight: 0,
  blocked: 0,
  living: false,
  ...over,
})

describe('helpers', () => {
  test('age format', () => {
    expect(ageText(0)).toBe('<1m')
    expect(ageText(59_999)).toBe('<1m')
    expect(ageText(60_000)).toBe('1m')
    expect(ageText(59 * 60_000)).toBe('59m')
    expect(ageText(61 * 60_000)).toBe('1h 1m')
    expect(ageText(-5_000)).toBe('<1m')
  })

  test('cut and bar', () => {
    expect(cut('abcdef', 4)).toBe('abc…')
    expect(cut('abc', 4)).toBe('abc')
    expect(bar(1, 2)).toEqual({ filled: '█████', empty: '░░░░░' })
    expect(bar(0, 0)).toEqual({ filled: '', empty: '░░░░░░░░░░' })
    expect(bar(3, 3).empty).toBe('')
  })
})

describe('statusLine', () => {
  test('before the first snapshot', () => {
    expect(statusLine(null, null, [], [])).toBe('reading GitHub…')
  })

  test('the error case', () => {
    expect(statusLine(snap({ error: 'gh failed' }), null, [], [])).toBe('gh failed')
  })

  test('the empty case', () => {
    expect(statusLine(snap(), null, [], [])).toBe('0 need you · 0 running')
  })

  test('the milestone with work in flight wins, else the first', () => {
    const flight = snap({ milestones: [row(3), row(4, { inFlight: 2, closed: 4, total: 8 })] })
    expect(statusLine(flight, null, [], [])).toBe('0 need you · #4 4/8 · 0 running')
    const calm = snap({ milestones: [row(3), row(4)] })
    expect(statusLine(calm, null, [], [])).toBe('0 need you · #3 1/2 · 0 running')
  })

  test('counts question, asks, gates and tasks', () => {
    const s = snap({ gates: [{ kind: 'qa', ref: '#1', title: 't' }] })
    const ask = { text: 'Needs you: x', firstSeen: 0, lastSeen: 0, count: 1, callsAt: 0 }
    const task = { id: 'a', kind: 'shell', description: 'd', firstSeen: 0 }
    expect(statusLine(s, { headers: 'h', since: 0 }, [ask], [task])).toBe('3 need you · 1 running')
  })
})

describe('statusLine with a limit stop', () => {
  const at = new Date(2026, 9, 29, 12, 0).getTime()
  const today = new Date(2026, 9, 29, 19, 0).toISOString()
  const friday = new Date(2026, 9, 30, 19, 0).toISOString()

  test('the part opens the text in all three forms', () => {
    expect(statusLine(snap(), null, [], [], { until: today }, at)).toBe('limited until 19:00 · 0 need you · 0 running')
    expect(statusLine(null, null, [], [], {}, at)).toBe('limited · reading GitHub…')
    expect(statusLine(snap({ error: 'boom' }), null, [], [], { until: friday }, at)).toBe('limited until Fri 19:00 · boom')
  })

  test('no stop, or a past one, leaves the text as it was', () => {
    expect(statusLine(snap(), null, [], [])).toBe('0 need you · 0 running')
    expect(statusLine(snap(), null, [], [], { until: today }, Date.parse(today) + 1)).toBe('0 need you · 0 running')
  })
})

describe('cutEvent', () => {
  test('a short row is whole; a long closed or merge-failed row cuts its title and keeps the tail', () => {
    expect(cutEvent('issue-closed', '#5 short closed', 40)).toBe('#5 short closed')
    expect(cutEvent('issue-closed', '#302 pane, refresh triggers and the inline height closed', 30)).toBe('#302 pane, refresh tri… closed')
    expect(cutEvent('merge-failed', 'PR #307 README section for the pane merge failed: not mergeable', 40)).toBe(
      'PR #307 REA… merge failed: not mergeable',
    )
  })

  test('any other row, or no room for a title, is cut at the end', () => {
    expect(cutEvent('denied', 'denied Bash: [Data Exfiltration] posts to a host', 20)).toBe('denied Bash: [Data …')
    expect(cutEvent('issue-closed', '#5 closed and some more words that are long', 20)).toBe('#5 closed and some …')
    expect(cutEvent('merge-failed', 'PR #5 merge failed: a very long reason indeed', 20).length).toBe(20)
  })
})

describe('paneRows', () => {
  const state = { snap: snap(), held: [], question: null, running: [], events: [], header: false }

  test('the empty snapshot: header, six gaps, five sections and the button', () => {
    // loopkit, meta, 6 gaps, Needs you 2, Milestones 2, Running 2, Events 2, Up next 2, Refresh 1
    expect(paneRows(state)).toBe(2 + 6 + 2 + 2 + 2 + 2 + 2 + 1)
    expect(paneRows(state)).toBe(19)
    expect(paneRows({ ...state, header: true })).toBe(paneRows(state) + 1)
  })

  test('rows grow with the content and the caps', () => {
    const event = { kind: 'denied', text: 't', at: 0, count: 1 }
    const base = paneRows(state)
    expect(paneRows({ ...state, events: [event] })).toBe(base) // one row replaces the empty state
    expect(paneRows({ ...state, events: Array(12).fill(event) })).toBe(base + 8) // 8 rows and +n more
    expect(paneRows({ ...state, snap: snap({ error: 'x' }) })).toBe(base + 1)
    const task = { id: 'a', kind: 'shell', description: 'd', firstSeen: 0 }
    expect(paneRows({ ...state, running: Array(10).fill(task) })).toBe(base + (1 + 16 + 1) - 2)
  })

  test('before the first snapshot', () => {
    expect(paneRows({ ...state, snap: null })).toBe(3)
  })
})

type Host = Parameters<Parameters<typeof test>[1]>[1]

// Boots the mod in a loopkit project with stubbed gh answers; returns the
// recorded argv and the mock clock.
function boot(on: Host, gh: Record<string, unknown>, workflow = '# Workflow contract\n', roadmap: string | null = null, hang = false, gate: Promise<void> | null = null) {
  const ran: string[][] = []
  const status: (string | undefined)[] = []
  on('ui.status', (_$, e) => {
    status.push(e.text)

    return { value: undefined }
  })
  const clock = mock.clock(on, { now: Date.UTC(2026, 9, 29, 12, 0) })
  on('session.start', (_$, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'loopkit-status' } }))
  const opened: (number | undefined)[] = []
  on('ui.open', (_$, e) => {
    opened.push(e.rows)

    return { value: { isPlaced: true } }
  })
  on('fs.read', (_$, e) => {
    if (e.path.endsWith('docs/workflow.md')) return { value: workflow }
    if (e.path.endsWith('docs/roadmap.md') && roadmap !== null) return { value: roadmap }
    throw new Error('ENOENT')
  })
  on('process.run', async (_$, e) => {
    ran.push([...e.argv])
    if (hang) await new Promise(() => undefined)
    if (gate !== null && e.argv[1] === 'issue' && e.argv[2] === 'view' && e.argv[3] === '6') await gate
    const key = e.argv[1] === 'api' ? 'api' : `${e.argv[1]} ${e.argv[2]}`.trim()
    const milestone = e.argv.indexOf('--milestone')
    const out = milestone > 0
      ? (gh.counts as Record<string, unknown> | undefined)?.[e.argv[milestone + 1] ?? '']
      : (`${e.argv[1]} ${e.argv[2]}` in gh ? gh[`${e.argv[1]} ${e.argv[2]}`] : gh[e.argv[1] === 'api' ? 'api' : (e.argv[1] ?? '')])
    if (out === undefined) return { value: { exitCode: 1, stderr: `no stub for ${key}\n`, stdout: '' } }

    return { value: { exitCode: 0, stdout: JSON.stringify(out), stderr: '' } }
  })

  return { ran, clock, status, opened }
}

const states = (open: number, closed: number) => [
  ...Array(open).fill({ state: 'OPEN' }),
  ...Array(closed).fill({ state: 'CLOSED' }),
]

const ghOk = {
  repo: { nameWithOwner: 'o/r' },
  issue: [
    { number: 5, title: 'Needs a decision', body: '', labels: [{ name: 'blocked:human' }], milestone: { number: 7, title: 'alpha' }, projectItems: [] },
    { number: 6, title: 'Build it', body: '', labels: [], milestone: { number: 7, title: 'alpha' }, projectItems: [{ status: { name: 'Todo' } }] },
  ],
  pr: [],
  api: [{ number: 7, title: 'alpha', open_issues: 2, closed_issues: 2 }],
  counts: { 7: states(2, 2) },
}
// One refresh of ghOk: repo, issues, PRs, milestones, and one count per milestone.
const READS = 5

const start = { cwd: '/work', surface: 'terminal', isInteractive: true } as const
const texts = async (ui: Awaited<ReturnType<Host['ui']['mount']>>) => {
  const out: string[] = []
  for (const hit of (await ui.findAll({ type: 'Text' })) ?? []) out.push(hit.text ?? '')

  return out
}

const buttonTexts = async (ui: Awaited<ReturnType<Host['ui']['mount']>>) =>
  ((await ui.findAll({ type: 'Button' })) ?? []).map(hit => hit.text ?? '')

describe('the pane', () => {
  test('before the first snapshot, while the first read is out', async ($, on) => {
    const { clock } = boot(on, {}, '# Workflow contract\n', null, true)
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).toContain('Reading GitHub…')
    expect(await ui.find({ type: 'Button', text: /Refresh/ })).toBeTruthy()
    await ui.unmount()
  })

  test('a held open-question marker is cleared on session.start', async ($, on) => {
    const { clock } = boot(on, ghOk)
    // The question stays open until the test answers it: a call left pending
    // past the test is cut off at the file's end and fails it.
    let answer = () => {}
    on('tool.call', { tool: 'AskUserQuestion' }, async () =>
      new Promise(resolve => { answer = () => resolve({ result: {} }) }) as never)
    await $.session.start(start)
    await clock.settle()
    const asked = $.tool.call({ tool: 'AskUserQuestion', questions: [{ header: 'Pick one', question: 'Which?', options: [], multiSelect: false }] })
    await clock.settle()
    let ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).toContain('Pick one')
    await ui.unmount()
    await $.session.start(start)
    await clock.settle()
    ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).not.toContain('Pick one')
    await ui.unmount()
    answer()
    await asked
  })

  test('a render before session.start finishes redraws once the session is active', async ($, on) => {
    const { clock } = boot(on, ghOk)
    // The engine's own drawing, beneath the mod: nothing, outside an active project.
    on('ui.render', () => ({ type: 'Text', children: [''] }))
    const ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).not.toContain('Needs you')
    await $.session.start(start)
    await clock.settle()
    expect((await texts(ui)).join('\n')).toContain('Needs you (1)')
    await ui.unmount()
  })

  test('empty states', async ($, on) => {
    const { clock } = boot(on, { repo: { nameWithOwner: 'o/r' }, issue: [], pr: [], api: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    const all = (await texts(ui)).join('\n')
    for (const line of ['Nothing needs you.', 'No open milestone.', 'Nothing running.', 'Nothing unblocked.']) expect(all).toContain(line)
    await ui.unmount()
  })

  test('sections, rows, empty states and the Refresh button after a refresh', async ($, on) => {
    const { clock } = boot(on, ghOk)
    await $.session.start(start)
    await clock.settle()
    await $.command.run({ command: 'loopkit-status', args: '', origin: { kind: 'composer' } })
    const ui = await $.ui.mount(PANE)
    const all = [...(await texts(ui)), ...(await buttonTexts(ui))].join('\n')
    expect(all).toContain('Needs you (1)')
    expect(all).toContain('#5')
    expect(all).toContain('Milestones (1)')
    expect(all).toContain('50%')
    expect(all).toContain('Running (0)')
    expect(all).toContain('Nothing running.')
    expect(all).toContain('Up next (1)')
    expect(all).toContain('o/r')
    expect(await ui.find({ type: 'Button', text: /Refresh/ })).toBeTruthy()
    await ui.unmount()
  })

  test('a blank line separates the header, the sections and the Refresh button', async ($, on) => {
    const { clock } = boot(on, ghOk)
    await $.session.start(start)
    await clock.settle()
    await $.command.run({ command: 'loopkit-status', args: '', origin: { kind: 'composer' } })
    const ui = await $.ui.mount(PANE)
    const all = await texts(ui)
    const at = (needle: string) => all.findIndex(t => t.includes(needle))
    // After the header, then between the five sections.
    for (const section of ['Needs you (', 'Milestones (', 'Running (', 'Events (', 'Up next (']) expect(all[at(section) - 1]).toBe(' ')
    // Before the Refresh button: six gaps in all.
    expect(all.filter(t => t === ' ')).toHaveLength(6)
    await ui.unmount()
  })

  test('a read error shows in the header and keeps the status line', async ($, on) => {
    const { status, clock } = boot(on, { ...ghOk, repo: undefined })
    await $.session.start(start)
    await clock.settle()
    await $.command.run({ command: 'loopkit-status', args: '', origin: { kind: 'composer' } })
    expect(status.at(-1)).toBe('no stub for repo view')
    const ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).toContain('no stub for repo')
    await ui.unmount()
  })
})

describe('the wiring', () => {
  const run = { command: 'loopkit-status', args: '', origin: { kind: 'composer' } } as const

  test('refresh reads gh as argv, read-only, and the command replies', async ($, on) => {
    const { ran, clock } = boot(on, ghOk)
    await $.session.start(start)
    await clock.settle()
    expect(ran.length).toBe(READS)
    expect(ran.every(argv => argv[0] === 'gh')).toBe(true)
    const res = await $.command.run(run)
    expect(JSON.stringify(res)).toContain('opened and refreshed')
    expect(ran.length).toBe(2 * READS)
  })

  test('milestone counts and the QA gate come from the issues; only a valid number is read', async ($, on) => {
    const api = [
      { number: 7, title: 'drifted', open_issues: 4, closed_issues: 0 },
      { number: 9, title: 'done', open_issues: 1, closed_issues: 2 },
      { number: 0, title: 'zero', open_issues: 2, closed_issues: 3 },
      { number: 1.5, title: 'fraction', open_issues: 2, closed_issues: 3 },
      { number: '8', title: 'text', open_issues: 2, closed_issues: 3 },
    ]
    const { ran, clock } = boot(on, { ...ghOk, api, counts: { 7: states(10, 0), 9: states(0, 3) } })
    await $.session.start(start)
    await clock.settle()
    expect(ran.filter(argv => argv.includes('--milestone'))).toEqual(
      ['7', '9'].map(n => ['gh', 'issue', 'list', '--milestone', n, '--state', 'all', '--limit', '1000', '--json', 'state']),
    )
    const ui = await $.ui.mount(PANE)
    const all = [...(await texts(ui)), ...(await buttonTexts(ui))].join('\n')
    expect(all).toContain('0/10')
    expect(all).not.toContain('0/4')
    expect(all).toContain('milestone #9')
    expect(all).toContain('3/5') // the REST counters of the three without a valid number
    await ui.unmount()
  })

  test('a failed count read goes down the read-error path and keeps the rows', async ($, on) => {
    const gh: Record<string, unknown> = { ...ghOk }
    const { status, clock } = boot(on, gh)
    await $.session.start(start)
    await clock.settle()
    gh.counts = {}
    await $.command.run(run)
    expect(status.at(-1)).toBe('no stub for issue list')
    const ui = await $.ui.mount(PANE)
    const all = [...(await texts(ui)), ...(await buttonTexts(ui))].join('\n')
    expect(all).toContain('no stub for issue')
    expect(all).toContain('50%')
    await ui.unmount()
  })

  test('a gh pr merge in Bash refreshes; other commands do not', async ($, on) => {
    const { ran, clock } = boot(on, ghOk)
    on('tool.call', () => ({ result: {} }))
    await $.session.start(start)
    await clock.settle()
    const base = ran.length
    await $.tool.call({ tool: 'Bash', command: 'ls' })
    await clock.settle()
    expect(ran.length).toBe(base)
    await $.tool.call({ tool: 'Bash', command: 'gh pr merge 5 --squash' })
    await clock.settle()
    expect(ran.length).toBe(base + READS)
  })

  test('a main-loop turn end refreshes at most every 15 s; a subagent turn never', async ($, on) => {
    const { ran, clock } = boot(on, ghOk)
    on('turn.complete', () => ({ text: '' }))
    const done = { answer: '', durationMs: 1, isAborted: false, reason: 'answer', turnId: 't' } as const
    await $.session.start(start)
    await clock.settle()
    const base = ran.length
    await $.turn.complete(done)
    await clock.settle()
    expect(ran.length).toBe(base)
    await clock.advance(16_000)
    await $.turn.complete({ ...done, agentId: 'a1' })
    await clock.settle()
    expect(ran.length).toBe(base)
    await $.turn.complete(done)
    await clock.settle()
    expect(ran.length).toBe(base + READS)
  })

  test('the timer re-reads on every second tick', async ($, on) => {
    const { ran, clock } = boot(on, ghOk)
    await $.session.start(start)
    await clock.settle()
    const base = ran.length
    await clock.advance(60_000)
    expect(ran.length).toBe(base)
    await clock.advance(60_000)
    expect(ran.length).toBe(base + READS)
  })

  test('/clear re-reads', async ($, on) => {
    const { ran, clock } = boot(on, ghOk)
    on('classic.SessionStart', () => ({}))
    await $.session.start(start)
    await clock.settle()
    const base = ran.length
    await $.classic.SessionStart({ source: 'clear' })
    await clock.settle()
    expect(ran.length).toBe(base + READS)
  })

  test('caps: Running 8 rows, Up next 6 frontier issues and 3 phases, each with +n more', async ($, on) => {
    const many = Array.from({ length: 9 }, (_, i) => ({
      number: 100 + i,
      title: `todo ${i}`,
      body: '',
      labels: [],
      milestone: { number: 7, title: 'alpha' },
      projectItems: [{ status: { name: 'Todo' } }],
    }))
    const roadmap = ['A', 'B', 'C', 'D', 'E'].map(n => `| **Phase ${n}** | x | — | — |`).join('\n')
    const { clock } = boot(on, { ...ghOk, issue: many }, '# Workflow contract\n', roadmap)
    on('classic.Stop', () => ({}))
    await $.session.start(start)
    await clock.settle()
    await $.classic.Stop({
      stop_hook_active: false,
      background_tasks: Array.from({ length: 10 }, (_, i) => ({ id: `t${i}`, type: 'shell', description: `job ${i}`, command: 'sleep 1' })),
    } as never)
    const ui = await $.ui.mount(PANE)
    const all = (await texts(ui)).join('\n')
    expect(all).toContain('Running (10)')
    expect(all).toContain('job 7')
    expect(all).not.toContain('job 8')
    expect(all).toContain('+2 more')
    expect(all).toContain('Up next (14)')
    expect(all).toContain('Phase C')
    expect(all).not.toContain('Phase D')
    expect(all).toContain('+5 more')
    expect(all).toContain('+2 more')
    await ui.unmount()
  })
})

describe('session meters in the pane', () => {
  const merge = { tool: 'Bash', command: 'gh pr merge 6 --squash' } as const
  const long = 'A very long issue title that cannot fit the pane width at all'

  // The hook stubs beneath the mod, and the opened rows.
  function stubs(on: Host): void {
    on('turn.start', () => ({ turnId: 't' }) as never)
    on('turn.complete', () => ({ text: '' }))
    on('classic.PostCompact', () => ({}))
    on('classic.StopFailure', () => ({}))
    on('classic.PermissionDenied', () => ({}))
    on('session.measure', (_$, e) => ({ changed: e.changed }))
    on('tool.call', () => ({ isError: true, result: undefined, text: 'Exit code 1\nnot mergeable' }) as never)

  }

  test('no header line before any reading', async ($, on) => {
    const { clock } = boot(on, ghOk)
    stubs(on)
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    const all = (await texts(ui)).join('\n')
    expect(all).not.toMatch(/idle|working|compacted|limited/)
    expect(all).not.toMatch(/ctx|5h|7d/)
    await ui.unmount()
  })

  test('the header line: heartbeat, last text and compactions, without a limit stop', async ($, on) => {
    const { clock } = boot(on, ghOk)
    stubs(on)
    await $.session.start(start)
    await clock.settle()
    await $.turn.start({ text: 'go', turnId: 't1' } as never)
    let ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).toContain('working <1m')
    await ui.unmount()
    await clock.advance(4 * 60_000)
    await $.turn.complete({ turnId: 't1', answer: 'done', reason: 'complete' } as never)
    await $.classic.PostCompact({ trigger: 'auto', compact_summary: 's' } as never)
    ui = await $.ui.mount(PANE)
    const all = await texts(ui)
    expect(all.some(t => t === 'idle <1m · last text <1m ago · 1 compacted')).toBe(true)
    expect(all.join('\n')).not.toContain('limited')
    await ui.unmount()
  })

  test('a limit stop opens the header line', async ($, on) => {
    const { clock } = boot(on, ghOk)
    stubs(on)
    await $.session.start(start)
    await clock.settle()
    await $.turn.complete({ turnId: 't1', answer: '', reason: 'complete' } as never)
    const reset = new Date(Date.UTC(2026, 9, 29, 12, 0) + 6 * 3_600_000).toISOString()
    await $.session.measure({ rateLimits: [{ kind: 'five_hour', percentUsed: 100, resetsAt: reset }], changed: [] } as never)
    await $.classic.StopFailure({ error: 'rate_limit' } as never)
    const ui = await $.ui.mount(PANE)
    const all = await texts(ui)
    expect(all.some(t => t.startsWith('limited until ') && t.includes(' · idle <1m'))).toBe(true)
    expect(all.join('\n')).not.toMatch(/ctx|5h|7d/)
    await ui.unmount()
  })

  test('Events: the empty state, then rows with the time, a ×n count and the cap', async ($, on) => {
    const { clock } = boot(on, ghOk)
    stubs(on)
    await $.session.start(start)
    await clock.settle()
    let ui = await $.ui.mount(PANE)
    let all = await texts(ui)
    expect(all).toContain('Events (0)')
    expect(all).toContain('No events yet.')
    await ui.unmount()
    for (let i = 0; i < 10; i++) await $.classic.PermissionDenied({ tool_name: 'Bash', reason: `reason ${i}` } as never)
    await $.classic.PermissionDenied({ tool_name: 'Bash', reason: 'reason 9' } as never)
    ui = await $.ui.mount(PANE)
    all = await texts(ui)
    expect(all).toContain('Events (10)')
    expect(all).not.toContain('No events yet.')
    const rows = all.filter(t => /^\d\d:\d\d denied Bash: reason/.test(t))
    expect(rows.length).toBe(8)
    expect(rows.some(t => t.includes('denied Bash: reason 9 ×2'))).toBe(true)
    expect(rows.some(t => t.includes('reason 0'))).toBe(false)
    expect(all).toContain('+2 more')
    // Between Running and Up next.
    const at = (needle: string) => all.findIndex(t => t.includes(needle))
    expect(at('Running (')).toBeLessThan(at('Events ('))
    expect(at('Events (')).toBeLessThan(at('Up next ('))
    await ui.unmount()
  })

  test('a failed merge cuts the title and keeps the tail; a closed issue shows its title', async ($, on) => {
    const gh = { ...ghOk, issue: [{ ...ghOk.issue[1]!, title: long }, { ...ghOk.issue[0]!, number: 9, title: 'Gone soon', labels: [] }] }
    const { clock } = boot(on, gh)
    stubs(on)
    await $.session.start(start)
    await clock.settle()
    await $.tool.call(merge)
    await clock.settle()
    gh.issue = [gh.issue[0]!]
    await $.command.run({ command: 'loopkit-status', args: '', origin: { kind: 'composer' } })
    const ui = await $.ui.mount(PANE)
    const all = await texts(ui)
    const failed = all.find(t => /PR #6 .*merge failed/.test(t))
    expect(failed).toMatch(/^\d\d:\d\d PR #6 A very long.*… merge failed: not mergeable$/)
    expect(failed!.length).toBeLessThanOrEqual(60)
    expect(all.some(t => /^\d\d:\d\d #9 Gone soon closed$/.test(t))).toBe(true)
    await ui.unmount()
  })

  test('both opens pass the content height as rows', async ($, on) => {
    const { clock, opened } = boot(on, ghOk)
    stubs(on)
    await $.session.start(start)
    await clock.settle()
    expect(opened).toHaveLength(1)
    // The first snapshot is not in yet: the engine's default height applies.
    expect(opened[0]).toBeUndefined()
    await $.command.run({ command: 'loopkit-status', args: '', origin: { kind: 'composer' } })
    expect(opened).toHaveLength(2)
    // The second open sees the refreshed snapshot: its rows match paneRows for it.
    const second = opened[1]!
    expect(second).toBeGreaterThan(0)
    await $.command.run({ command: 'loopkit-status', args: '', origin: { kind: 'composer' } })
    expect(opened[2]).toBe(second)
  })
})

describe('links in the pane', () => {
  const URL = 'https://github.com/o/r'
  const run = { command: 'loopkit-status', args: '', origin: { kind: 'composer' } } as const
  // Every gate kind, a milestone row, a frontier issue and a phase.
  const ghAll = (url: string | undefined) => ({
    repo: url === undefined ? { nameWithOwner: 'o/r' } : { nameWithOwner: 'o/r', url },
    issue: [
      { number: 5, title: 'Needs a decision', body: '', labels: [{ name: 'blocked:human' }], milestone: { number: 7, title: 'alpha' }, projectItems: [] },
      { number: 8, title: 'A fork', body: '', labels: [{ name: 'needs:planning' }], milestone: { number: 7, title: 'alpha' }, projectItems: [] },
      { number: 6, title: 'Build it', body: '', labels: [], milestone: { number: 7, title: 'alpha' }, projectItems: [{ status: { name: 'Todo' } }] },
    ],
    pr: [{ number: 11, title: 'docs(spec): beta', headRefName: 'docs/beta', isDraft: false }],
    api: [
      { number: 7, title: 'alpha', open_issues: 3, closed_issues: 1 },
      { number: 9, title: 'done', open_issues: 0, closed_issues: 2 },
    ],
    counts: { 7: states(3, 1), 9: states(0, 2) },
  })
  // The reference Markdown links of the list: [shown reference, address].
  const refs = async (ui: Awaited<ReturnType<Host['ui']['mount']>>) =>
    ((await ui.findAll({ type: 'Markdown' })) ?? []).map(hit => /^\*\*\[(.*)\]\((.*)\)\*\*$/.exec(String(hit.props.text)) ?? [])
  const links = async (ui: Awaited<ReturnType<Host['ui']['mount']>>) => (await refs(ui)).map(m => [m[1], m[2]])
  const failedMerge = (on: Host) =>
    on('tool.call', () => ({ isError: true, result: undefined, text: 'Exit code 1\nnot mergeable' }) as never)

  test('refresh reads the URL with the repository name', async ($, on) => {
    const { ran, clock } = boot(on, ghAll(URL))
    await $.session.start(start)
    await clock.settle()
    expect(ran).toContainEqual(['gh', 'repo', 'view', '--json', 'nameWithOwner,url'])
  })

  // Seeded state: what the mod reads back, whatever a refresh wrote.
  const URLS = { url: URL }
  const full = (over: Partial<Snapshot> = {}): Snapshot =>
    snap({
      ...URLS,
      gates: [
        { kind: 'qa', ref: 'milestone #9', title: 'done', note: 'milestone QA', number: 9 },
        { kind: 'spec', ref: 'PR #11', title: 'docs(spec): beta', note: 'spec acceptance · docs/beta', number: 11 },
        { kind: 'escalated', ref: '#8', title: 'A fork', note: 'needs:planning', number: 8 },
        { kind: 'parked', ref: '#5', title: 'Needs a decision', note: 'blocked:human · alpha', number: 5 },
      ],
      milestones: [row(7)],
      upNext: [
        { kind: 'frontier', ref: '#6', title: 'Build it', note: 'alpha', number: 6 },
        { kind: 'phase', ref: 'later', title: 'later', note: 'roadmap · /loopkit:plan' },
      ],
      ...over,
    })
  const FEED = [
    { kind: 'issue-closed', text: '#3 Three closed', at: 0, count: 1, number: 3 },
    { kind: 'merge-failed', text: 'PR #12 Twelve merge failed', at: 0, count: 1, number: 12 },
    { kind: 'merge-failed', text: 'PR #13 elsewhere merge failed', at: 0, count: 1 },
    { kind: 'denied', text: 'denied Bash: #4 no', at: 0, count: 1 },
    // Cut through its reference at the pane's narrowest width.
    { kind: 'merge-failed', text: 'PR #9007199254740991 merge failed', at: 0, count: 12, number: 9007199254740991 },
  ]
  const ASKS = [{ text: 'Needs you: check #2', firstSeen: 0, lastSeen: 0, count: 1, callsAt: 0 }]
  const TASKS = [{ id: 't', kind: 'subagent', description: 'Implement #6', firstSeen: 0 }]
  function seed(on: Host, values: Record<string, unknown>): void {
    on('state.get', (_$, e, next) => {
      const key = (e as { key?: string }).key ?? ''
      if (!(key in values)) return next(e)
      const value = key === 'snapshot' ? { shape: 'snapshot-2', value: values[key] } : values[key]

      return { value: { value, version: 1 } } as never
    })
  }
  const narrow = { ...PANE, props: { ...PANE.props, bodyColumns: 30 } }

  test('each number links to its page; titles, notes, phases, asks, tasks and other events do not', async ($, on) => {
    const { clock } = boot(on, ghOk)
    seed(on, { snapshot: full(), events: FEED, asks: ASKS, tasks: TASKS })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(narrow)
    const got = await links(ui)
    expect(got).toEqual([
      ['milestone #9', `${URL}/milestone/9`],
      ['PR #11', `${URL}/pull/11`],
      ['#8', `${URL}/issues/8`],
      ['#5', `${URL}/issues/5`],
      ['#7', `${URL}/milestone/7`],
      ['#3', `${URL}/issues/3`],
      ['PR #12', `${URL}/pull/12`],
      ['#6', `${URL}/issues/6`],
    ])
    await ui.unmount()
  })

  test('the drawn texts and rows are the same with and without a URL; each linked row truncates', async ($, on) => {
    const draw = async (snapshot: Snapshot) => {
      const host = { snapshot, events: FEED.slice(0, 2), asks: [], tasks: [] }
      return host
    }
    const { clock } = boot(on, ghOk)
    let current: Record<string, unknown> = await draw(full())
    on('state.get', (_$, e, next) => {
      const key = (e as { key?: string }).key ?? ''
      if (!(key in current)) return next(e)
      const value = key === 'snapshot' ? { shape: 'snapshot-2', value: current[key] } : current[key]

      return { value: { value, version: 1 } } as never
    })
    await $.session.start(start)
    await clock.settle()
    let ui = await $.ui.mount(PANE)
    const linked = (await links(ui)).length
    const withUrl = (await texts(ui)).length
    const cut = ((await ui.findAll({ type: 'Text' })) ?? []).filter(hit => hit.props.wrap === 'truncate-end')
    expect(linked).toBe(8)
    expect(cut).toHaveLength(linked)
    expect(await buttonTexts(ui)).toEqual(['Refresh'])
    await ui.unmount()
    current = await draw(full({ url: undefined }))
    ui = await $.ui.mount(PANE)
    // The references come back as Text in place of the links.
    const plain = (await texts(ui)).join('\n')
    for (const ref of ['milestone #9', 'PR #11', '#8', '#5', '#7', '#3', 'PR #12', '#6']) expect(plain).toContain(ref)
    expect((await texts(ui)).length).toBeGreaterThanOrEqual(withUrl)
    expect(await links(ui)).toEqual([])
    expect(((await ui.findAll({ type: 'Text' })) ?? []).filter(hit => hit.props.wrap === 'truncate-end')).toEqual([])
    await ui.unmount()
    const state = (s: Snapshot) => ({ snap: s, held: [], question: null, running: [], events: FEED.slice(0, 2), header: false })
    expect(paneRows(state(full()))).toBe(paneRows(state(full({ url: undefined }))))
  })

  const strip = <T extends object>(rows: T[]): T[] =>
    rows.map(r => Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'number')) as T)

  test('a snapshot stored without url draws as before, with no Link', async ($, on) => {
    const { clock } = boot(on, ghOk)
    seed(on, { snapshot: full({ url: undefined }), events: strip(FEED.slice(0, 2)), asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    const all = (await texts(ui)).join('\n')
    expect(all).toContain('#5 Needs a decision')
    expect(all).toContain('#3 Three closed')
    expect(await links(ui)).toEqual([])
    await ui.unmount()
  })

  test('items and events stored without number draw plain beside a valid URL', async ($, on) => {
    const { clock } = boot(on, ghOk)
    const bare = { ...full(), gates: strip(full().gates), upNext: strip(full().upNext) }
    seed(on, { snapshot: bare, events: strip(FEED.slice(0, 2)), asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).toContain('#5 Needs a decision')
    // Only the milestone row, whose number is its own, links.
    expect(await links(ui)).toEqual([['#7', `${URL}/milestone/7`]])
    await ui.unmount()
  })

  test('an invalid URL is not kept; a failed read keeps the previous one', async ($, on) => {
    const gh: Record<string, unknown> = ghAll('http://github.com/o/r')
    const { clock } = boot(on, gh)
    await $.session.start(start)
    await clock.settle()
    let ui = await $.ui.mount(PANE)
    expect(await links(ui)).toEqual([])
    await ui.unmount()
    gh.repo = { nameWithOwner: 'o/r', url: URL }
    await $.command.run(run)
    gh.repo = undefined
    await $.command.run(run)
    ui = await $.ui.mount(PANE)
    expect((await texts(ui)).join('\n')).toContain('no stub for repo')
    expect((await links(ui)).length).toBeGreaterThan(0)
    await ui.unmount()
  })
})

describe('the detail view', () => {
  const URL = 'https://github.com/o/r'
  const items = snap({
    url: URL,
    gates: [
      { kind: 'qa', ref: 'milestone #9', title: 'done', note: 'milestone QA', number: 9 },
      { kind: 'spec', ref: 'PR #11', title: 'docs(spec): beta', note: 'spec acceptance · docs/beta', number: 11 },
      { kind: 'escalated', ref: '#8', title: 'A fork', note: 'needs:planning', number: 8 },
      { kind: 'parked', ref: '#5', title: 'Needs a decision', note: 'blocked:human · alpha', number: 5 },
    ],
    milestones: [row(7)],
    upNext: [
      { kind: 'frontier', ref: '#6', title: 'Build it', note: 'alpha', number: 6 },
      { kind: 'frontier', ref: '#7', title: 'No number here' },
      { kind: 'phase', ref: 'later', title: 'later', note: 'roadmap · /loopkit:plan' },
    ],
  })
  const FEED = [{ kind: 'issue-closed', text: '#3 Three closed', at: 0, count: 1, number: 3 }]
  const issueView = {
    number: 6,
    title: 'Build it',
    state: 'OPEN',
    body: 'Goal text\nDepends on: #3\n[bad](javascript:alert(1)) [ok](https://example.com)',
    labels: [{ name: 'feat' }, { name: 'ui' }],
    milestone: { title: 'alpha' },
    projectItems: [{ status: { name: 'Todo' } }],
    comments: [{ author: { login: 'bob' }, body: 'looks good', createdAt: '2026-12-01T10:00:00Z' }],
  }
  const pullView = {
    number: 11,
    title: 'docs(spec): beta',
    state: 'OPEN',
    body: 'Spec body',
    headRefName: 'docs/beta',
    isDraft: true,
    comments: [],
  }
  function seed(on: Host, values: Record<string, unknown>): void {
    on('state.get', (_$, e, next) => {
      const key = (e as { key?: string }).key ?? ''
      if (!(key in values)) return next(e)
      const value = key === 'snapshot' ? { shape: 'snapshot-2', value: values[key] } : values[key]

      return { value: { value, version: 1 } } as never
    })
  }
  const gh = { ...ghOk, 'issue view': issueView, 'pr view': pullView }
  const reads = (ran: string[][]) => ran.filter(a => a[1] !== 'repo' && a[2] === 'view')
  // A plain click on a reference link: the press the engine raises on its Markdown.
  const PAGES = { issue: 'issues', pull: 'pull', milestone: 'milestone' } as const
  const click = (ui: Awaited<ReturnType<Host['ui']['mount']>>, key: string) => {
    const [, kind, n] = key.split('-') as [string, keyof typeof PAGES, string]

    return ui.press({ key, link: { href: `${URL}/${PAGES[kind]}/${n}` } as never })
  }
  const drawn = async (ui: Awaited<ReturnType<Host['ui']['mount']>>) => (await texts(ui)).join('\n')

  test('issue, PR and milestone references are a Markdown link; no row Button remains', async ($, on) => {
    const { clock, ran } = boot(on, gh)
    seed(on, { snapshot: items, events: FEED, asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    expect(await buttonTexts(ui)).toEqual(['Refresh'])
    const md = (await ui.findAll({ type: 'Markdown' })) ?? []
    expect(md.map(m => [m.props.key, m.props.text])).toEqual([
      ['needs-milestone-9', `**[milestone #9](${URL}/milestone/9)**`],
      ['needs-pull-11', `**[PR #11](${URL}/pull/11)**`],
      ['needs-issue-8', `**[#8](${URL}/issues/8)**`],
      ['needs-issue-5', `**[#5](${URL}/issues/5)**`],
      ['milestones-milestone-7', `**[#7](${URL}/milestone/7)**`],
      ['events-issue-3', `**[#3](${URL}/issues/3)**`],
      ['next-issue-6', `**[#6](${URL}/issues/6)**`],
    ])
    const boxes = ((await ui.findAll({ type: 'Box' })) ?? []).filter(b => b.props.flexWrap === 'nowrap')
    expect(boxes).toHaveLength(7)
    for (const box of boxes) {
      const kinds = box.children.map(c => (typeof c === 'object' ? (c as { type?: string }).type : c))
      expect(kinds.filter(k => k === 'Box')).toHaveLength(1)
      expect(kinds.filter(k => k === 'Markdown')).toHaveLength(0)
      expect(kinds.at(-1)).toBe('Text')
      const refBox = box.children.find(c => typeof c === 'object' && (c as { type?: string }).type === 'Box') as never as { props: Record<string, unknown>; children: { type?: string; props: { text: string } }[] }
      expect(refBox.children.map(c => c.type)).toEqual(['Markdown'])
      const label = /^\*\*\[(.*)\]\(.*\)\*\*$/.exec(refBox.children[0]!.props.text)?.[1] ?? ''
      expect(refBox.props).toMatchObject({ width: label.length, height: 1, overflow: 'hidden', flexShrink: 0 })
      // The test view does not carry a `hover` (the surface applies it); the key makes the Box its scope.
      expect(refBox.props.key).toBe(`ref-${String((refBox.children[0] as { props: { key?: string } }).props.key)}`)
    }
    // The milestone row keeps its bar, figures and percent as plain Text.
    const all = (await texts(ui)).join('\n')
    expect(all).toContain('█')
    expect(all).toContain('1/2  50%')
    // The row without a number and the phase draw plain; a press runs no read until clicked.
    expect(all).toContain('#7 No number here')
    expect(all).toContain('later')
    expect(reads(ran)).toEqual([])
    await ui.unmount()
  })

  test('a press shows the issue detail, runs the gh view argv once and opens no pane; Back returns', async ($, on) => {
    const { clock, ran, opened } = boot(on, gh)
    seed(on, { snapshot: items, events: [], asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const before = opened.length
    const ui = await $.ui.mount(PANE)
    await click(ui, 'next-issue-6')
    await clock.settle()
    expect(reads(ran)).toEqual([
      ['gh', 'issue', 'view', '6', '--json', 'number,title,state,body,labels,milestone,projectItems,comments'],
    ])
    const all = await drawn(ui)
    expect(all).toContain('Build it')
    expect(all).toContain('issue · open · alpha · Todo · labels: feat, ui')
    expect(all).toContain('Depends on: #3')
    expect(all).not.toContain('Needs you')
    const md = (await ui.findAll({ type: 'Markdown' })) ?? []
    expect(md.map(m => m.props.key)).toEqual(['detail-body', 'detail-comment-0'])
    expect(md[0]?.props.text).not.toContain('javascript')
    expect(md[0]?.props.text).toContain('[bad] [ok](https://example.com)')
    expect(md[1]?.props.text).toBe('looks good')
    const argvs = ran.length
    const shownBefore = await drawn(ui)
    await ui.press({ key: 'detail-body', link: { href: 'https://example.com' } as never })
    await clock.settle()
    expect(ran.length).toBe(argvs)
    expect(opened.length).toBe(before)
    expect(await drawn(ui)).toBe(shownBefore)
    expect(all).toContain('bob · 2026-12-01')
    expect(opened.length).toBe(before)
    const back = await ui.find({ type: 'Button', text: /Back/ })
    expect(back?.props.hotkey).toBe('b')
    expect(back?.props.plain).toBe(true)
    await ui.press({ key: 'detail-back' })
    await clock.settle()
    expect(await drawn(ui)).toContain('Needs you (4)')
    expect(reads(ran)).toHaveLength(1)
    await ui.unmount()
  })

  test('a click on an event reference opens its detail', async ($, on) => {
    const { clock, ran } = boot(on, gh)
    seed(on, { snapshot: items, events: [...FEED, { kind: 'merge-failed', text: 'PR #11 docs merge failed', at: 0, count: 1, number: 11 }], asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    await click(ui, 'events-pull-11')
    await clock.settle()
    expect(reads(ran)).toEqual([['gh', 'pr', 'view', '11', '--json', 'number,title,state,body,headRefName,isDraft,comments']])
    await ui.unmount()
  })

  test('a press on a PR row shows the PR detail', async ($, on) => {
    const { clock, ran } = boot(on, gh)
    seed(on, { snapshot: items, events: [], asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    await click(ui, 'needs-pull-11')
    await clock.settle()
    expect(reads(ran)).toEqual([['gh', 'pr', 'view', '11', '--json', 'number,title,state,body,headRefName,isDraft,comments']])
    const all = await drawn(ui)
    expect(all).toContain('PR #11 docs(spec): beta')
    expect(all).toContain('pull request · open · docs/beta · draft')
    await ui.unmount()
  })

  test('an unset detail draws the list; a late answer never overwrites a newer press', async ($, on) => {
    let release = () => {}
    const held = new Promise<void>(resolve => { release = resolve })
    const { clock } = boot(on, gh, '# Workflow contract\n', null, false, held)
    seed(on, { snapshot: items, events: [], asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    expect(await drawn(ui)).toContain('Needs you (4)')
    await click(ui, 'next-issue-6')
    await clock.settle()
    await ui.press({ key: 'detail-back' })
    await clock.settle()
    await click(ui, 'needs-pull-11')
    await clock.settle()
    release()
    await clock.settle()
    const all = await drawn(ui)
    expect(all).toContain('PR #11 docs(spec): beta')
    expect(all).not.toContain('Goal text')
    await ui.unmount()
  })

  test('a failed read draws its first error line', async ($, on) => {
    const { clock } = boot(on, { ...ghOk, 'issue view': undefined })
    seed(on, { snapshot: items, events: [], asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const ui = await $.ui.mount(PANE)
    await click(ui, 'next-issue-6')
    await clock.settle()
    const all = await drawn(ui)
    expect(all).toContain('no stub for issue view')
    expect(await ui.find({ type: 'Button', text: /Back/ })).toBeTruthy()
    await ui.unmount()
  })

  test('a press on a milestone row shows its issues; each drills down and Back steps back', async ($, on) => {
    const milestone = { title: 'alpha', description: 'The alpha theme\n[bad](file:///x)' }
    const list = [
      { number: 6, title: 'Build it', state: 'OPEN' },
      { number: 3, title: 'Done thing', state: 'CLOSED' },
    ]
    const withMilestone = {
      ...gh,
      'api repos/{owner}/{repo}/milestones/7': milestone,
      'api repos/{owner}/{repo}/milestones/9': { title: 'beta', description: null },
      counts: { '7': list, '9': list },
    }
    const { clock, ran, opened } = boot(on, withMilestone)
    seed(on, { snapshot: items, events: [], asks: [], tasks: [] })
    await $.session.start(start)
    await clock.settle()
    const before = opened.length
    for (const [key, num] of [['needs-milestone-9', 9], ['milestones-milestone-7', 7]] as const) {
      const mounted = await $.ui.mount(PANE)
      expect(await drawn(mounted)).toContain('Needs you (4)')
      ran.length = 0
      await click(mounted, key)
      await clock.settle()
      expect(ran).toEqual([
        ['gh', 'api', `repos/{owner}/{repo}/milestones/${num}`],
        ['gh', 'issue', 'list', '--milestone', String(num), '--state', 'all', '--limit', '200', '--json', 'number,title,state'],
      ])
      const all = [...(await texts(mounted)), ...(await buttonTexts(mounted))].join('\n')
      expect(all).toContain(`milestone #${num}`)
      expect(all).toContain(num === 7 ? 'alpha' : 'beta')
      expect(all).toContain('Issues (2)')
      const rows = (await mounted.findAll({ type: 'Button' })) ?? []
      expect(rows.map(b => b.props.key)).toEqual(['detail-back'])
      const md = (await mounted.findAll({ type: 'Markdown' })) ?? []
      expect(md.map(m => m.props.key)).toEqual(['detail-body', 'detail-issue-6', 'detail-issue-3'])
      expect(md.map(m => m.props.text).join('')).toContain(num === 7 ? 'The alpha theme\n[bad]' : 'No description')
      await click(mounted, 'detail-issue-6')
      await clock.settle()
      expect(await drawn(mounted)).toContain('Build it')
      expect(ran.at(-1)).toEqual(['gh', 'issue', 'view', '6', '--json', 'number,title,state,body,labels,milestone,projectItems,comments'])
      await mounted.press({ key: 'detail-back' })
      await clock.settle()
      expect(await drawn(mounted)).toContain('Issues (2)')
      await mounted.press({ key: 'detail-back' })
      await clock.settle()
      expect(await drawn(mounted)).toContain('Needs you (4)')
      await mounted.unmount()
    }
    expect(opened.length).toBe(before)
  })
})
