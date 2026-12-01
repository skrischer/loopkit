export type Item = { kind: ItemKind; ref: string; title: string; note?: string; number?: number }
export type ItemKind = 'qa' | 'spec' | 'escalated' | 'parked' | 'frontier' | 'phase'
export type MilestoneRow = {
  number: number
  title: string
  closed: number
  total: number
  percent: number
  inFlight: number
  blocked: number
  living: boolean
}
export type Snapshot = {
  repo: string
  url?: string // the repository's web URL, when it passes repoUrl
  fetchedAt: number
  error: string | null
  gates: Item[]
  milestones: MilestoneRow[]
  upNext: Item[]
  titles: Record<number, string> // open issues and open PRs
  open: number[] // open issue numbers
}
export type Ask = { text: string; firstSeen: number; lastSeen: number; count: number; callsAt: number }
export type Asking = { headers: string; since: number }
export type Task = {
  id: string
  kind: string
  description: string
  detail?: string
  firstSeen: number
  lastActivity?: number
  agentId?: string // the spawn's agent id once a Stop re-keys the row to its task id
}

export type Meters = {
  compactions: number
  limits: { kind: string; percentUsed: number; resetsAt?: string }[]
  limit?: { until?: string }
}
export type Beat = { working: boolean; since: number }
export type FeedEvent = { kind: string; text: string; at: number; count: number; number?: number }
export type DetailComment = { author: string; at: string; body: string }
export type IssueDetail = {
  kind: 'issue'
  title: string
  state: string
  milestone: string | null
  status: string | null
  labels: string[]
  depends: string | null
  body: string
  comments: DetailComment[]
}
export type PullDetail = {
  kind: 'pull'
  title: string
  state: string
  branch: string
  draft: boolean
  body: string
  comments: DetailComment[]
}
export type MilestoneIssue = { number: number; title: string; state: string }
export type MilestoneDetail = {
  kind: 'milestone'
  title: string
  description: string
  issues: MilestoneIssue[]
}
export type DetailKind = 'issue' | 'pull' | 'milestone'
export type DetailView = 'loading' | { error: string } | IssueDetail | PullDetail | MilestoneDetail
// The pane's detail view: a stack of opened items, the top one drawn. An empty
// stack, or an unset atom, draws the list.
export type DetailEntry = { kind: DetailKind; number: number; view: DetailView }
export type DetailState = { stack: DetailEntry[] }

declare module 'claude-code' {
  interface PluginState {
    loopkit: {
      snapshot: Shaped<Snapshot | null> // shape 'snapshot-2', default null
      isRefreshing: boolean // default false
      asks: Ask[] // default []
      calls: number // default 0
      asking: Asking | null // default null
      tasks: Task[] // default []
      now: number // default 0
      meters: Meters // default { compactions: 0, limits: [] }
      beat: Beat | null // default null
      lastText: number | null // default null
      events: FeedEvent[] // default []
      detail: DetailState | null // default null
    }
  }
}
