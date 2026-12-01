import { expect, test } from 'claude-code/testing'

import { loadDetail, safeLinks, shapeComments, shapeIssue, shapeMilestone, shapePull } from './detail'

test('control characters are stripped; bodies and comments keep their newlines', () => {
  const issue = shapeIssue({ title: 'a\u001b[31mb\nc', body: 'x\u0000y\nz\r\u009f', labels: [{ name: 'l\u0007' }] })
  expect(issue.title).toBe('a[31mbc')
  expect(issue.body).toBe('xy\nz')
  expect(issue.labels).toEqual(['l'])
  const [c] = shapeComments([{ author: { login: 'bo\u0007b' }, body: 'q\u001b\nr', createdAt: '2026-12-01T10:00:00Z' }])
  expect(c).toEqual({ author: 'bob', at: '2026-12-01', body: 'q\nr' })
  expect(shapePull({ headRefName: 'f\u0000eat/x' }).branch).toBe('feat/x')
})

test('a body is cut at 20,000 and a comment at 4,000 characters', () => {
  expect(shapeIssue({ body: 'a'.repeat(30_000) }).body).toHaveLength(20_000)
  expect(shapePull({ body: 'a'.repeat(20_000) }).body).toHaveLength(20_000)
  const [c] = shapeComments([{ body: 'b'.repeat(9_000) }])
  expect(c?.body).toHaveLength(4_000)
})

test('only the last 5 comments show, oldest first', () => {
  const list = Array.from({ length: 8 }, (_, i) => ({ author: { login: `u${i}` }, body: `c${i}`, createdAt: '2026-12-01T00:00:00Z' }))
  expect(shapeComments(list).map(c => c.body)).toEqual(['c3', 'c4', 'c5', 'c6', 'c7'])
})

test('a link target that does not start with https:// is stripped', () => {
  expect(safeLinks('[a](javascript:x) [b](http://h) [c](file:///etc) [d](https://ok.dev/x)')).toBe('[a] [b] [c] [d](https://ok.dev/x)')
  expect(safeLinks('<file:///x> <https://ok.dev>')).toBe('file:///x <https://ok.dev>')
  expect(safeLinks('[a(1)](file:///x(y))')).toBe('[a(1)]')
  for (const body of [
    '[a [b] c](file:///etc/passwd)',
    '[a \\] b](file:///etc/passwd)',
    '[a `]` b](file:///etc/passwd)',
    '[x][r]\n\n[r]: file:///etc/passwd',
    '[x][r]\n\n> [r]: file:///etc/passwd',
    '[x][r]\n\n- [r]: http://h',
    '[x][r]\n\n  [r \\] q]: <file:///etc/passwd> "t"',
    '[x][r]\n\n[r]:\n  file:///etc/passwd',
    '[a](javascript:x)(file:///y)',
    '[a](javascript:x)(<file:///y>)',
    '[a](javascript:x)(javascript:y)(file:///z)',
  ]) {
    expect(safeLinks(body)).not.toMatch(/file:|http:/)
  }
  expect(safeLinks('[s]: https://ok.dev "t"')).toBe('[s]: https://ok.dev "t"')
})

test('a number that is not a positive safe integer runs no command', async ($, on) => {
  const ran: string[][] = []
  on('process.run', (_$, e) => {
    ran.push([...e.argv])

    return { value: { exitCode: 0, stdout: '{}', stderr: '' } }
  })
  for (const n of [0, -1, 1.5, Number.NaN, 2 ** 53, Number.POSITIVE_INFINITY]) {
    expect(await loadDetail($, 'issue', n)).toEqual({ error: 'not a valid number' })
  }
  expect(ran).toEqual([])
})

test('a milestone is shaped inert: control characters stripped, https-only links, bad issue numbers dropped', () => {
  const m = shapeMilestone(
    { title: 'a\u0007b', description: 'x\u0000y [a](javascript:x)\nz' },
    [{ number: 4, title: 't\u001b', state: 'OPEN' }, { number: -1, title: 'no' }, { number: 'x', title: 'no' }, null],
  )
  expect(m).toEqual({ kind: 'milestone', title: 'ab', description: 'xy [a]\nz', issues: [{ number: 4, title: 't', state: 'open' }] })
})
