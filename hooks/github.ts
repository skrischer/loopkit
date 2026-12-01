import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Item, MilestoneRow, Snapshot } from '../types'
import { closedEvents, recordEvent } from './events'
import { publishStatus } from './status'

// The engine's scan follows only references written in this file, so the
// state refs are spelled here; their defaults live in types/index.d.ts.
// Same shape tag as hooks/status.ts: a write without it reads back as the default.
const snapshot = atom({ plugin: 'loopkit', key: 'snapshot' } as const, null as Snapshot | null, { shape: 'snapshot-2' })
const isRefreshing = { plugin: 'loopkit', key: 'isRefreshing' } as const

// The GitHub shapes the view reads. Titles, bodies and branch names are
// untrusted text: they are displayed or matched, never executed or passed on.
export type RawIssue = {
  number: number
  title: string
  body?: string | null
  labels: { name: string }[]
  milestone?: { number: number; title: string } | null
  projectItems?: { status?: { name: string } | null }[]
}
export type RawIssueState = { state: string }
export type RawPr = { number: number; title: string; headRefName: string; isDraft?: boolean }
export type RawMilestone = {
  number: number
  title: string
  open_issues: number
  closed_issues: number
  description?: string | null
}
export type DeriveInput = {
  issues: RawIssue[]
  prs: RawPr[]
  milestones: RawMilestone[]
  roadmap: string | null
}
// Titles of the open issues and PRs (cleaned), and the open issue numbers.
export function titlesOf(issues: RawIssue[], prs: RawPr[]): Pick<Snapshot, 'titles' | 'open'> {
  const titles: Record<number, string> = {}
  for (const pr of prs) titles[pr.number] = clean(pr.title)
  for (const issue of issues) titles[issue.number] = clean(issue.title)

  return { titles, open: issues.map(issue => issue.number) }
}

export type Derived = Pick<Snapshot, 'gates' | 'milestones' | 'upNext'>

// The repository's web URL: https, a host, an owner and a repo, nothing more.
const REPO_URL = /^https:\/\/[A-Za-z0-9.-]+(?::\d+)?\/([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/

// The URL when it has that shape, else undefined. Read from GitHub: inert
// data that only ever becomes the base of a link.
export function repoUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined
  const hit = REPO_URL.exec(raw)
  if (hit === null) return undefined
  const dots = (part: string | undefined) => part === '.' || part === '..'

  return dots(hit[1]) || dots(hit[2]) ? undefined : raw
}

export type Page = 'issues' | 'pull' | 'milestone'

// A GitHub page's address: the repository URL, a page and a stored number,
// nothing else; undefined when either part is not valid.
export function pageUrl(url: string | undefined, page: Page, n: number | undefined): string | undefined {
  if (repoUrl(url) === undefined || n === undefined || !Number.isSafeInteger(n) || n <= 0) return undefined

  return `${url}/${page}/${n}`
}

// Control characters: C0 and C1 (with DEL). Bodies keep their newlines.
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/g
const CONTROL_KEEP_NEWLINE = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g

export const clean = (text: string | null | undefined): string => (text ?? '').replace(CONTROL, '')
export const cleanBody = (text: string | null | undefined): string => (text ?? '').replace(CONTROL_KEEP_NEWLINE, '')

const isLiving = (description: string | null | undefined): boolean =>
  /^\s*Track:\s*living-spec\b/im.test(cleanBody(description))

// Every #<n> on a "Depends on:" line. "Depends on milestone:" does not match.
function dependencies(body: string): number[] {
  const refs: number[] = []
  for (const line of body.split('\n')) {
    if (!/^\s*Depends on:/i.test(line)) continue
    for (const hit of line.matchAll(/#(\d+)/g)) refs.push(Number(hit[1]))
  }

  return refs
}

// The label of a phase row, its Spec and Milestone cells still attached.
// Four or more cells are `Phase | Name | ...`, three are `Feature | ...`.
function phaseLabel(cells: string[]): string {
  const [first, second] = cells
  const label = cells.length > 3
    ? first && first !== '—' ? `${first} ${second}` : second
    : (/^\*\*(.+?)\*\*/.exec(first)?.[1] ?? first.split(' — ')[0])

  return label.replaceAll('**', '').trim()
}

// A phase is a table row whose Spec and Milestone cells are both `—`.
function unplannedPhases(roadmap: string | null): string[] {
  const names: string[] = []
  for (const raw of (roadmap ?? '').split('\n')) {
    const parts = clean(raw).trim().split(/(?<!\\)\|/).map(cell => cell.trim())
    const cells = parts.slice(1, -1)
    if (parts[0] || parts[parts.length - 1] || cells.length < 3) continue
    if (cells[cells.length - 1] !== '—' || cells[cells.length - 2] !== '—') continue
    const label = phaseLabel(cells)
    if (label) names.push(label)
  }

  return names
}

export function derive(input: DeriveInput): Derived {
  const openIssues = new Set(input.issues.map(i => i.number))
  const qa: { n: number; item: Item }[] = []
  const spec: { n: number; item: Item }[] = []
  const escalated: { n: number; item: Item }[] = []
  const parked: { n: number; item: Item }[] = []
  const frontier: Item[] = []
  const inFlight = new Map<number, number>()
  const blocked = new Map<number, number>()
  const bump = (map: Map<number, number>, key: number | undefined) => {
    if (key !== undefined) map.set(key, (map.get(key) ?? 0) + 1)
  }

  for (const ms of input.milestones) {
    if (!isLiving(ms.description) && ms.open_issues === 0 && ms.closed_issues > 0) {
      qa.push({
        n: ms.number,
        item: { kind: 'qa', ref: `milestone #${ms.number}`, title: clean(ms.title), note: 'milestone QA', number: ms.number },
      })
    }
  }

  for (const pr of input.prs) {
    const branch = clean(pr.headRefName)
    const title = clean(pr.title)
    if (branch.startsWith('docs/') && title.startsWith('docs(spec)') && !title.includes('archive')) {
      spec.push({
        n: pr.number,
        item: { kind: 'spec', ref: `PR #${pr.number}`, title, note: `spec acceptance · ${branch}`, number: pr.number },
      })
    }
  }

  for (const issue of input.issues) {
    const labels = issue.labels.map(l => l.name)
    const status = issue.projectItems?.[0]?.status?.name ?? null
    const msNumber = issue.milestone?.number
    const where = issue.milestone
      ? clean(issue.milestone.title)
      : labels.includes('track:adhoc')
        ? 'track:adhoc'
        : 'no milestone'
    const title = clean(issue.title)

    if (labels.includes('blocked:human')) {
      parked.push({
        n: issue.number,
        item: { kind: 'parked', ref: `#${issue.number}`, title, note: `blocked:human · ${where}`, number: issue.number },
      })
      bump(blocked, msNumber)
    } else if (labels.includes('needs:planning')) {
      escalated.push({
        n: issue.number,
        item: {
          kind: 'escalated',
          ref: `#${issue.number}`,
          title,
          note: 'needs:planning · re-run /loopkit:plan',
          number: issue.number,
        },
      })
      bump(blocked, msNumber)
    } else if (status === 'In Progress') {
      bump(inFlight, msNumber)
    } else if (status === 'Done') {
      continue
    } else if (dependencies(cleanBody(issue.body)).some(n => openIssues.has(n))) {
      bump(blocked, msNumber)
    } else {
      frontier.push({ kind: 'frontier', ref: `#${issue.number}`, title, note: where, number: issue.number })
    }
  }

  const byNumber = (a: { n: number }, b: { n: number }) => a.n - b.n
  const gates = [qa, spec, escalated, parked].flatMap(group => group.sort(byNumber).map(g => g.item))

  const milestones: MilestoneRow[] = input.milestones
    .filter(ms => ms.open_issues + ms.closed_issues > 0)
    .sort((a, b) => a.number - b.number)
    .map(ms => {
      const total = ms.open_issues + ms.closed_issues

      return {
        number: ms.number,
        title: clean(ms.title),
        closed: ms.closed_issues,
        total,
        percent: Math.round((100 * ms.closed_issues) / total),
        inFlight: inFlight.get(ms.number) ?? 0,
        blocked: blocked.get(ms.number) ?? 0,
        living: isLiving(ms.description),
      }
    })

  const phases: Item[] = unplannedPhases(input.roadmap).map(name => ({
    kind: 'phase',
    ref: name,
    title: name,
    note: 'roadmap · /loopkit:plan',
  }))

  return { gates, milestones, upNext: [...frontier, ...phases] }
}

// A milestone's counts from its issues: GitHub's REST counters can drift, and
// the bar, the percentage and the QA gate all read them.
export function withIssueCounts(ms: RawMilestone, issues: RawIssueState[]): RawMilestone {
  const open = issues.filter(issue => issue.state === 'OPEN').length

  return { ...ms, open_issues: open, closed_issues: issues.length - open }
}

// The module's only process call site. argv, no shell: of everything read from
// GitHub, only a validated number (a milestone's, or an item the human pressed)
// reaches a command.
export async function gh($: EngineInterface, args: string[]): Promise<unknown> {
  const { exitCode, stdout, stderr } = await $.process.run(['gh', ...args])
  if (exitCode !== 0) throw new Error(stderr.trim().split('\n')[0] || `gh ${args[0]} failed`)

  return JSON.parse(stdout)
}

// The refresh's one exception to "nothing from GitHub becomes an argument":
// the milestone number, a validated integer in an argv (the detail reads in
// hooks/detail.ts take the number of the row the human pressed the same way).
// A milestone without such a number keeps its REST counters.
async function countedMilestone($: EngineInterface, ms: RawMilestone): Promise<RawMilestone> {
  if (!Number.isInteger(ms.number) || ms.number <= 0) return ms
  const issues = await gh($, [
    'issue', 'list', '--milestone', String(ms.number), '--state', 'all', '--limit', '1000',
    '--json', 'state',
  ]) as RawIssueState[]

  return withIssueCounts(ms, issues)
}

async function readOrNull($: EngineInterface, path: string): Promise<string | null> {
  try {
    return await $.fs.read(path)
  } catch {
    return null
  }
}

let lastRefreshAt = 0
export const getLastRefresh = (): number => lastRefreshAt

export async function refresh($: EngineInterface): Promise<void> {
  if (await read($, isRefreshing)) return
  lastRefreshAt = await $.clock.now()
  await update($, isRefreshing, () => true)
  try {
    let next: Snapshot
    try {
      const [repo, issues, prs, restMilestones, roadmap] = await Promise.all([
        gh($, ['repo', 'view', '--json', 'nameWithOwner,url']) as Promise<{ nameWithOwner: string; url?: string }>,
        gh($, [
          'issue', 'list', '--state', 'open', '--limit', '200',
          '--json', 'number,title,body,labels,milestone,projectItems',
        ]) as Promise<RawIssue[]>,
        gh($, [
          'pr', 'list', '--state', 'open', '--limit', '50',
          '--json', 'number,title,headRefName,isDraft',
        ]) as Promise<RawPr[]>,
        gh($, ['api', 'repos/{owner}/{repo}/milestones?state=open&per_page=100']) as Promise<RawMilestone[]>,
        readOrNull($, 'docs/roadmap.md'),
      ])
      const milestones = await Promise.all(restMilestones.map(ms => countedMilestone($, ms)))
      next = {
        repo: clean(repo.nameWithOwner),
        url: repoUrl(repo.url),
        fetchedAt: lastRefreshAt,
        error: null,
        ...derive({ issues, prs, milestones, roadmap }),
        ...titlesOf(issues, prs),
      }
    } catch (err) {
      const prev = await read($, snapshot)
      next = {
        repo: prev?.repo ?? '',
        url: prev?.url,
        fetchedAt: prev?.fetchedAt ?? lastRefreshAt,
        error: clean(err instanceof Error ? err.message : String(err)),
        gates: prev?.gates ?? [],
        milestones: prev?.milestones ?? [],
        upNext: prev?.upNext ?? [],
        titles: prev?.titles ?? {},
        open: prev?.open ?? [],
      }
    }
    const before = await read($, snapshot)
    await update($, snapshot, () => next)
    // A successful read only: a failed one keeps the previous lists.
    if (next.error === null) {
      try {
        for (const event of closedEvents(before, next)) await recordEvent($, event)
      } catch {
        // a mod fault stays out of the session
      }
    }
  } finally {
    await update($, isRefreshing, () => false)
    await publishStatus($)
  }
}
