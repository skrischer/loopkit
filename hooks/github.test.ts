import { expect, test } from 'claude-code/testing'

import { derive, pageUrl, repoUrl, withIssueCounts } from './github'
import type { DeriveInput, RawIssue, RawMilestone } from './github'

const issue = (n: number, over: Partial<RawIssue> = {}): RawIssue => ({
  number: n,
  title: `issue ${n}`,
  body: '',
  labels: [],
  milestone: { number: 7, title: 'alpha' },
  projectItems: [{ status: { name: 'Todo' } }],
  ...over,
})

const input = (over: Partial<DeriveInput> = {}): DeriveInput => ({
  issues: [],
  prs: [],
  milestones: [],
  roadmap: null,
  ...over,
})

test('every issue class lands in exactly one place, in order', async () => {
  const d = derive(
    input({
      issues: [
        issue(1, { labels: [{ name: 'blocked:human' }, { name: 'needs:planning' }] }),
        issue(2, { labels: [{ name: 'needs:planning' }], projectItems: [{ status: { name: 'In Progress' } }] }),
        issue(3, { projectItems: [{ status: { name: 'In Progress' } }], body: 'Depends on: #9' }),
        issue(4, { projectItems: [{ status: { name: 'Done' } }] }),
        issue(5, { body: 'Depends on: #99' }),
        issue(6, { milestone: null, labels: [{ name: 'track:adhoc' }] }),
        issue(7, { milestone: null }),
        issue(9),
      ],
      milestones: [{ number: 7, title: 'alpha', open_issues: 8, closed_issues: 0, description: '' }],
    }),
  )

  expect(d.gates.map(g => [g.kind, g.ref, g.note])).toEqual([
    ['escalated', '#2', 'needs:planning · re-run /loopkit:plan'],
    ['parked', '#1', 'blocked:human · alpha'],
  ])
  expect(d.upNext.map(i => [i.ref, i.note])).toEqual([
    ['#5', 'alpha'],
    ['#6', 'track:adhoc'],
    ['#7', 'no milestone'],
    ['#9', 'alpha'],
  ])
  expect(d.milestones).toEqual([
    { number: 7, title: 'alpha', closed: 0, total: 8, percent: 0, inFlight: 1, blocked: 2, living: false },
  ])
})

test('a dependency on an open issue blocks, and counts in its milestone', async () => {
  const d = derive(
    input({
      issues: [issue(1), issue(2, { body: 'Goal: x\nDepends on: #1, #99' })],
      milestones: [{ number: 7, title: 'alpha', open_issues: 2, closed_issues: 0, description: '' }],
    }),
  )

  expect(d.upNext.map(i => i.ref)).toEqual(['#1'])
  expect(d.milestones[0].blocked).toBe(1)
})

test('a Depends on milestone line is not an issue dependency', async () => {
  const d = derive(
    input({ issues: [issue(1), issue(2, { body: 'Depends on milestone: #1' })] }),
  )

  expect(d.upNext.map(i => i.ref)).toEqual(['#1', '#2'])
})

test('milestone QA gate, never for a living-spec milestone', async () => {
  const d = derive(
    input({
      milestones: [
        { number: 8, title: 'delta', open_issues: 0, closed_issues: 3, description: 'Design: x' },
        { number: 9, title: 'theme', open_issues: 0, closed_issues: 2, description: 'Intro\nTrack: living-spec' },
        { number: 10, title: 'empty', open_issues: 0, closed_issues: 0, description: '' },
        { number: 11, title: 'busy', open_issues: 1, closed_issues: 3, description: '' },
      ],
    }),
  )

  expect(d.gates).toEqual([{ kind: 'qa', ref: 'milestone #8', title: 'delta', note: 'milestone QA', number: 8 }])
  expect(d.milestones.map(m => [m.number, m.living])).toEqual([
    [8, false],
    [9, true],
    [11, false],
  ])
})

test('issue counts replace a drifted REST counter, and the QA gate follows them', async () => {
  const ms = (open_issues: number, closed_issues: number): RawMilestone =>
    ({ number: 7, title: 'alpha', open_issues, closed_issues, description: 'd' })
  const states = (open: number, closed: number) => [
    ...Array(open).fill({ state: 'OPEN' }),
    ...Array(closed).fill({ state: 'CLOSED' }),
  ]
  const gates = (milestone: RawMilestone) => derive(input({ milestones: [milestone] })).gates.map(g => g.ref)

  expect(withIssueCounts(ms(4, 0), states(10, 0))).toEqual(ms(10, 0))
  expect(withIssueCounts(ms(4, 0), states(3, 7))).toEqual(ms(3, 7))
  expect(withIssueCounts(ms(4, 2), [])).toEqual(ms(0, 0))
  expect(gates(ms(1, 2))).toEqual([])
  expect(gates(withIssueCounts(ms(1, 2), states(0, 3)))).toEqual(['milestone #7'])
  expect(gates(ms(0, 3))).toEqual(['milestone #7'])
  expect(gates(withIssueCounts(ms(0, 3), states(1, 3)))).toEqual([])
})

test('spec acceptance PRs: docs/ branch, docs(spec) title, no archive', async () => {
  const pr = (number: number, title: string, headRefName: string) => ({ number, title, headRefName, isDraft: false })
  const d = derive(
    input({
      prs: [
        pr(10, 'docs(spec): beta', 'docs/beta'),
        pr(11, 'feat: thing', 'feat/thing'),
        pr(12, 'docs(spec): archive gamma after milestone QA', 'docs/archive-gamma'),
        pr(13, 'docs(spec): off branch', 'feat/off'),
        pr(9, 'docs(spec): alpha', 'docs/alpha'),
      ],
    }),
  )

  expect(d.gates.map(g => [g.kind, g.ref, g.note])).toEqual([
    ['spec', 'PR #9', 'spec acceptance · docs/alpha'],
    ['spec', 'PR #10', 'spec acceptance · docs/beta'],
  ])
})

test('gate order: qa, spec, escalated, parked, each by number', async () => {
  const d = derive(
    input({
      issues: [
        issue(20, { labels: [{ name: 'blocked:human' }] }),
        issue(3, { labels: [{ name: 'blocked:human' }] }),
        issue(30, { labels: [{ name: 'needs:planning' }] }),
        issue(4, { labels: [{ name: 'needs:planning' }] }),
      ],
      prs: [{ number: 5, title: 'docs(spec): x', headRefName: 'docs/x', isDraft: false }],
      milestones: [{ number: 2, title: 'm', open_issues: 0, closed_issues: 1, description: '' }],
    }),
  )

  expect(d.gates.map(g => g.ref)).toEqual(['milestone #2', 'PR #5', '#4', '#30', '#3', '#20'])
})

test('percent rounds to the nearest whole number', async () => {
  const d = derive(
    input({
      milestones: [
        { number: 2, title: 'b', open_issues: 2, closed_issues: 1, description: '' },
        { number: 1, title: 'a', open_issues: 1, closed_issues: 2, description: '' },
        { number: 3, title: 'c', open_issues: 7, closed_issues: 1, description: '' },
      ],
    }),
  )

  expect(d.milestones.map(m => [m.number, m.percent])).toEqual([
    [1, 67],
    [2, 33],
    [3, 13],
  ])
})

test('unplanned phases follow the frontier, in roadmap order', async () => {
  const d = derive(
    input({
      issues: [issue(1)],
      roadmap: [
        '| **gamma** — a phase | — | — |',
        '| **beta** — planned | [spec](x) | [#8](y) |',
        '| **alpha** — another | — | — |',
        'not a | table | — | — | row',
      ].join('\n'),
    }),
  )

  expect(d.upNext.map(i => [i.kind, i.ref, i.title, i.note])).toEqual([
    ['frontier', '#1', 'issue 1', 'alpha'],
    ['phase', 'gamma', 'gamma', 'roadmap · /loopkit:plan'],
    ['phase', 'alpha', 'alpha', 'roadmap · /loopkit:plan'],
  ])
})

const phasesOf = (...roadmap: string[]): string[] =>
  derive(input({ roadmap: roadmap.join('\n') })).upNext.map(i => i.ref)

test('the inception template shape lists its unplanned phases, in order', async () => {
  expect(
    phasesOf(
      '| Phase | Name | Spec | Milestone |',
      '| ----- | ---- | ---- | --------- |',
      '| 1 | First plannable phase | — | — |',
      '| 2 | Planned phase | [spec](x) | [#8](y) |',
      '| 3 | **Third** phase | — | — |',
      '| — | Board variants | — | — |',
      '|  | No number | — | — |',
    ),
  ).toEqual(['1 First plannable phase', '3 Third phase', 'Board variants', 'No number'])
})

test('a three-column row: bold name, else before the dash, else the cell', async () => {
  expect(
    phasesOf(
      '| Feature | Spec | Milestone |',
      '| --- | --- | --- |',
      '| **bold** *(NEW)* — a phase | — | — |',
      '| plain — another | — | — |',
      '| whole cell | — | — |',
      '| planned — x | [spec](x) | — |',
    ),
  ).toEqual(['bold', 'plain', 'whole cell'])
})

test('an escaped pipe stays inside its cell', async () => {
  expect(phasesOf('| a \\| b | — | — |', '| a \\| — | — |')).toEqual(['a \\| b'])
})

test('a row without a label is no phase', async () => {
  expect(phasesOf('|  | — | — |', '| — |  | — | — |')).toEqual([])
})

test('control characters are stripped from titles, bodies and branches', async () => {
  const d = derive(
    input({
      issues: [
        issue(1, { title: 'a\u001b[31mb\u0085c\u0007', milestone: { number: 7, title: 'm\u009bs' } }),
        issue(2, { body: 'Depends on:\u0000 #1\u001b' }),
      ],
      prs: [{ number: 5, title: 'docs(spec): x\u001b[0m', headRefName: 'docs/x\u0007y', isDraft: false }],
    }),
  )

  expect(d.upNext[0]).toEqual({ kind: 'frontier', ref: '#1', title: 'a[31mbc', note: 'ms', number: 1 })
  expect(d.upNext.map(i => i.ref)).toEqual(['#1'])
  expect(d.gates[0].title).toBe('docs(spec): x[0m')
  expect(d.gates[0].note).toBe('spec acceptance · docs/xy')
})

// refresh() is not tested here: the host refuses $.state calls a module graph
// does not reach, and register.tsx wires hooks/github.ts only in issue D.

test('repoUrl takes an https repository URL only', () => {
  expect(repoUrl('https://github.com/o/r')).toBe('https://github.com/o/r')
  expect(repoUrl('https://ghe.example.com:8443/team-a/repo.name_x')).toBe('https://ghe.example.com:8443/team-a/repo.name_x')
  for (const bad of [
    'http://github.com/o/r',
    'javascript:alert(1)',
    'https://github.com/o/r/issues',
    'https://github.com/o/r ',
    'https://github.com/o/r\u001b',
    'https://github.com/o r/x',
    'https://github.com/o',
    'https://github.com//r',
    'https://github.com/./r',
    'https://github.com/o/..',
    undefined,
    42,
  ]) expect(repoUrl(bad)).toBeUndefined()
})

test('pageUrl builds an address from the URL, the page and a positive safe integer', () => {
  const url = 'https://github.com/o/r'
  expect(pageUrl(url, 'issues', 12)).toBe('https://github.com/o/r/issues/12')
  expect(pageUrl(url, 'pull', 12)).toBe('https://github.com/o/r/pull/12')
  expect(pageUrl(url, 'milestone', 12)).toBe('https://github.com/o/r/milestone/12')
  for (const n of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN, undefined]) expect(pageUrl(url, 'issues', n)).toBeUndefined()
  expect(pageUrl('http://github.com/o/r', 'issues', 12)).toBeUndefined()
  expect(pageUrl(undefined, 'issues', 12)).toBeUndefined()
})

test('derived items carry their numbers; a phase carries none', () => {
  const d = derive(
    input({
      issues: [
        issue(1),
        issue(2, { labels: [{ name: 'blocked:human' }] }),
        issue(3, { labels: [{ name: 'needs:planning' }] }),
      ],
      prs: [{ number: 5, title: 'docs(spec): x', headRefName: 'docs/x', isDraft: false }],
      milestones: [{ number: 8, title: 'done', open_issues: 0, closed_issues: 2 }],
      roadmap: '| Feature | Spec | Milestone |\n|---|---|---|\n| **later** — x | — | — |',
    }),
  )
  expect(d.gates.map(g => [g.kind, g.number])).toEqual([
    ['qa', 8],
    ['spec', 5],
    ['escalated', 3],
    ['parked', 2],
  ])
  expect(d.upNext.map(i => [i.kind, i.number])).toEqual([
    ['frontier', 1],
    ['phase', undefined],
  ])
})
