import { read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { DetailComment, DetailKind, DetailState, DetailView, IssueDetail, MilestoneDetail, MilestoneIssue, PullDetail } from '../types'
import { clean, cleanBody, gh } from './github'

// The engine's scan follows only references written in this file, so the
// state ref is spelled here; its default lives in types/index.d.ts.
const detail = { plugin: 'loopkit', key: 'detail' } as const

export const MAX_BODY = 20_000
export const MAX_COMMENT = 4_000
export const MAX_COMMENTS = 5

// Everything below shapes untrusted GitHub text for display. Nothing here
// reaches the model, a command argument or an address.

// A Markdown link whose target is not https is stripped of its target. The
// match sits on the destination side, which every link form passes through,
// so it does not depend on how the label is written: an inline `](target)`
// loses its target (the label stays as text), a reference definition
// `[label]: target` (at a line start, in a quote or a list too) gets the inert
// target `removed`, and an autolink `<target>` becomes its text.
const INLINE_TARGET = /\]\(\s*<?((?:[^()\s>]|\([^()\s]*\))*)[^)]*\)/g
const DEFINITION = /^([ \t>*+\-\d.]*\[[^\n]*?\]:[ \t]*\n?[ \t]*)<?(\S+?)>?(?=\s|$)/gm
const AUTOLINK = /<([A-Za-z][A-Za-z0-9+.-]*:[^>\s]*)>/g

export function safeLinks(text: string): string {
  const https = (target: string): boolean => target.startsWith('https://')
  const once = (t: string): string =>
    t
      .replace(INLINE_TARGET, (all, target: string) => (https(target) ? all : ']'))
      .replace(DEFINITION, (all, lead: string, target: string) => (https(target) ? all : `${lead}removed`))
      .replace(AUTOLINK, (all, target: string) => (https(target) ? all : target))
  // A strip can join what was left into a new link (`[a](x)(y)`): repeat
  // until the text stops changing. Each pass only shortens it or ends at the
  // same text, so the loop is bounded by the length.
  let prev = text
  let next = once(prev)
  while (next !== prev) {
    prev = next
    next = once(prev)
  }

  return next
}

function shapeText(raw: unknown, max: number): string {
  const text = cleanBody(typeof raw === 'string' ? raw : '')

  return safeLinks(text.slice(0, max))
}

type RawComment = { author?: { login?: string } | null; body?: string | null; createdAt?: string | null }

export function shapeComments(raw: unknown): DetailComment[] {
  const list = Array.isArray(raw) ? (raw as RawComment[]) : []

  return list.slice(-MAX_COMMENTS).map(c => ({
    author: clean(c?.author?.login) || 'unknown',
    at: clean(c?.createdAt).slice(0, 10),
    body: shapeText(c?.body, MAX_COMMENT),
  }))
}

// The first `Depends on:` line of an issue body, as written.
function dependsLine(body: string): string | null {
  const line = body.split('\n').find(l => /^\s*Depends on:/i.test(l))

  return line === undefined ? null : clean(line).trim()
}

type RawIssueView = {
  title?: string
  state?: string
  body?: string | null
  labels?: { name?: string }[]
  milestone?: { title?: string } | null
  projectItems?: { status?: { name?: string } | null }[]
  comments?: unknown
}

type RawPullView = {
  title?: string
  state?: string
  body?: string | null
  headRefName?: string
  isDraft?: boolean
  comments?: unknown
}

export function shapeIssue(raw: RawIssueView): IssueDetail {
  const body = shapeText(raw.body, MAX_BODY)

  return {
    kind: 'issue',
    title: clean(raw.title),
    state: clean(raw.state).toLowerCase(),
    milestone: raw.milestone?.title === undefined ? null : clean(raw.milestone.title),
    status: raw.projectItems?.[0]?.status?.name === undefined ? null : clean(raw.projectItems[0]?.status?.name),
    labels: (raw.labels ?? []).map(l => clean(l.name)),
    depends: dependsLine(body),
    body,
    comments: shapeComments(raw.comments),
  }
}

export function shapePull(raw: RawPullView): PullDetail {
  return {
    kind: 'pull',
    title: clean(raw.title),
    state: clean(raw.state).toLowerCase(),
    branch: clean(raw.headRefName),
    draft: raw.isDraft === true,
    body: shapeText(raw.body, MAX_BODY),
    comments: shapeComments(raw.comments),
  }
}

const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n > 0

type RawMilestoneView = { title?: string; description?: string | null }
type RawMilestoneIssue = { number?: unknown; title?: string; state?: string }

export function shapeMilestone(raw: RawMilestoneView, issues: unknown): MilestoneDetail {
  const list = Array.isArray(issues) ? (issues as RawMilestoneIssue[]) : []
  const rows: MilestoneIssue[] = []
  for (const issue of list) {
    if (isNumber(issue?.number)) rows.push({ number: issue.number, title: clean(issue.title), state: clean(issue.state).toLowerCase() })
  }

  return { kind: 'milestone', title: clean(raw.title), description: shapeText(raw.description, MAX_BODY), issues: rows }
}

// A failed read's message: its first line, cleaned.
const firstLine = (err: unknown): string =>
  clean(err instanceof Error ? err.message : String(err)).split('\n')[0]?.trim() || 'read failed'

// Reads one item. Never throws: a failure is the view's `error`. The number
// is the only value that reaches the argv, and only when it is a positive
// safe integer.
export async function loadDetail($: EngineInterface, kind: DetailKind, n: number): Promise<DetailView> {
  if (!isNumber(n)) return { error: 'not a valid number' }
  try {
    if (kind === 'milestone') {
      const [raw, issues] = await Promise.all([
        gh($, ['api', `repos/{owner}/{repo}/milestones/${n}`]),
        gh($, ['issue', 'list', '--milestone', String(n), '--state', 'all', '--limit', '200', '--json', 'number,title,state']),
      ])

      return shapeMilestone(raw as RawMilestoneView, issues)
    }
    if (kind === 'issue') {
      const raw = await gh($, [
        'issue', 'view', String(n),
        '--json', 'number,title,state,body,labels,milestone,projectItems,comments',
      ])

      return shapeIssue(raw as RawIssueView)
    }
    const raw = await gh($, [
      'pr', 'view', String(n),
      '--json', 'number,title,state,body,headRefName,isDraft,comments',
    ])

    return shapePull(raw as RawPullView)
  } catch (err) {
    return { error: firstLine(err) }
  }
}

// A press on a row: the view is `loading` at once, the read lands later, and
// only while the stack's top entry still names this item. A press from the
// list starts a one-entry stack; `push` (a press inside a milestone view)
// adds an entry on top of the current stack.
export async function openDetail($: EngineInterface, kind: DetailKind, n: number, push = false): Promise<void> {
  if (!isNumber(n)) return
  await update($, detail, (state: DetailState | null | undefined): DetailState => {
    const entry = { kind, number: n, view: 'loading' as const }

    return { stack: push ? [...(state?.stack ?? []), entry] : [entry] }
  })
  const view = await loadDetail($, kind, n)
  await update($, detail, (state: DetailState | null | undefined): DetailState => {
    const stack = state?.stack ?? []
    const top = stack[stack.length - 1]
    if (top === undefined || top.kind !== kind || top.number !== n) return { stack }

    return { stack: [...stack.slice(0, -1), { ...top, view }] }
  })
}

// Back: pops one entry; an empty stack draws the list.
export async function closeDetail($: EngineInterface): Promise<void> {
  await update($, detail, (state: DetailState | null | undefined): DetailState => ({ stack: (state?.stack ?? []).slice(0, -1) }))
}

export async function readDetail($: EngineInterface): Promise<DetailState | null> {
  return (await read($, detail)) ?? null
}
