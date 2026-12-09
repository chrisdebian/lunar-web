import { describe, expect, it } from 'vitest'
import { moonbaseQuality, qualityFindings } from '../server/utils/moonbaseQuality'
import type { MoonbaseIndex, MoonbaseModule } from '../shared/types/moonbase-index'

const module = (name: string, extra: Partial<MoonbaseModule> = {}): MoonbaseModule => ({
  name,
  version: '1.0',
  repo: 'other',
  path: `misc/${name}`,
  section: 'misc',
  short: null,
  description: null,
  website: null,
  source: `https://example.org/${name}-1.0.tar.gz`,
  entered: '2020-01-01',
  updated: '2026-01-01',
  depends: [],
  dependents: [],
  bringsAlong: 0,
  questions: [],
  lastChange: null,
  history: [],
  maintained: true,
  ...extra
})

const index = (modules: MoonbaseModule[], generatedAt: string | null = '2026-11-29T00:00:00.000Z'): MoonbaseIndex =>
  ({ version: 1, generatedAt, repositories: [], aliases: {}, modules })

describe('qualityFindings', () => {
  it('lists live modules with no maintainer, but not crater ones', () => {
    const found = qualityFindings(index([
      module('lonely', { maintained: undefined, dependents: [{ module: 'a' }] }),
      module('gone', { maintained: undefined, crater: true })
    ]))
    expect(found).toEqual([{ kind: 'unassigned', module: 'lonely', repo: 'other', reach: 1 }])
  })

  it('reports dependencies on modules that are not in the moonbase', () => {
    const found = qualityFindings(index([
      module('gimp', { depends: [{ module: 'webkitgtk3', missing: true }, { module: 'gtk+-3' }], dependents: [{ module: 'a' }, { module: 'b' }] })
    ]))
    expect(found).toEqual([{ kind: 'missing-dependency', module: 'gimp', repo: 'other', reach: 2, missing: ['webkitgtk3'] }])
  })

  it('counts only live modules that require a crater module', () => {
    const found = qualityFindings(index([
      module('gtk2', { crater: true, dependents: [{ module: 'app' }, { module: 'app' }, { module: 'old', optional: true }, { module: 'craterapp' }] }),
      module('app'),
      module('old'),
      module('craterapp', { crater: true })
    ]))
    expect(found).toEqual([{ kind: 'crater-needed', module: 'gtk2', repo: 'other', reach: 1 }])
  })

  it('leaves out crater modules nothing live needs, and https sources', () => {
    expect(qualityFindings(index([module('gone', { crater: true }), module('fine')]))).toEqual([])
  })

  it('reports plain http sources', () => {
    const found = qualityFindings(index([module('perl', { source: 'http://www.cpan.org/perl.tar.gz', repo: 'core' })]))
    expect(found).toEqual([{ kind: 'http-source', module: 'perl', repo: 'core', reach: 0 }])
  })
})

describe('moonbaseQuality', () => {
  it('ranks each kind by reach, then core first, then by name', () => {
    const quality = moonbaseQuality(index([
      module('b', { source: 'http://x/b', dependents: [{ module: 'z' }] }),
      module('a', { source: 'http://x/a', dependents: [{ module: 'z' }] }),
      module('c', { source: 'http://x/c', repo: 'core', dependents: [{ module: 'z' }] }),
      module('d', { source: 'http://x/d', dependents: [{ module: 'y' }, { module: 'z' }] })
    ]))
    expect(quality.next.map(item => item.module)).toEqual(['d', 'c', 'a', 'b'])
    expect(quality.groups.find(group => group.kind === 'http-source')?.count).toBe(4)
  })

  it('takes the furthest-reaching job of each kind in turn', () => {
    const quality = moonbaseQuality(index([
      ...['a', 'b', 'c'].map(name => module(name, { source: `http://x/${name}`, dependents: [{ module: 'z' }, { module: 'y' }] })),
      module('gtk2', { crater: true, dependents: [{ module: 'z' }] }),
      module('z'),
      module('y')
    ]))
    expect(quality.next.map(item => `${item.kind}:${item.module}`)).toEqual([
      'crater-needed:gtk2', 'http-source:a', 'http-source:b', 'http-source:c'
    ])
  })

  it('counts version bumps in the last 30 days and the people behind them', () => {
    const bump = (date: string, author: string) => ({ commit: 'x', date, author, version: '2' })
    const quality = moonbaseQuality(index([
      module('a', { history: [bump('2026-11-28T00:00:00Z', 'Ann'), bump('2026-10-01T00:00:00Z', 'Bob')] }),
      module('b', { history: [bump('2026-11-20T00:00:00Z', 'Ann'), bump('2026-11-01T00:00:00Z', 'Cy')] })
    ]))
    expect(quality.recentBumps).toEqual({ count: 3, people: 2, days: 30 })
  })

  it('copes with the empty index', () => {
    const quality = moonbaseQuality(index([], null))
    expect(quality).toMatchObject({ total: 0, next: [], recentBumps: { count: 0, people: 0 } })
  })

  it('keeps unassigned modules out of Fix next, but counts them in their own group', () => {
    const quality = moonbaseQuality(index([
      module('lonely', { maintained: undefined, dependents: [{ module: 'a' }, { module: 'b' }] }),
      module('plain', { source: 'http://example.org/plain.tar.gz' })
    ]))
    expect(quality.next.map(item => item.kind)).toEqual(['http-source'])
    expect(quality.groups.find(group => group.kind === 'unassigned')).toEqual({
      kind: 'unassigned', count: 1, items: [{ kind: 'unassigned', module: 'lonely', repo: 'other', reach: 2 }]
    })
  })
})
