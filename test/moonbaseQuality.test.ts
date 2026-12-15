import { describe, expect, it } from 'vitest'
import { moonbaseQuality, qualityFindings } from '../server/utils/moonbaseQuality'
import type { MoonbaseIndex, MoonbaseModule, QualityItem } from '../shared/types/moonbase-index'
import { qualityReason } from '../app/utils/qualityKinds'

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
  ...extra
})

const index = (modules: MoonbaseModule[], generatedAt: string | null = '2026-11-29T00:00:00.000Z'): MoonbaseIndex =>
  ({ version: 1, generatedAt, repositories: [], aliases: {}, modules })

describe('qualityFindings', () => {
  it('reports dependencies on modules that are not in the moonbase', () => {
    const found = qualityFindings(index([
      module('gimp', { depends: [{ module: 'webkitgtk3', missing: true }, { module: 'gtk+-3' }], dependents: [{ module: 'a' }, { module: 'b' }] })
    ]))
    expect(found).toEqual([{ kind: 'missing-dependency', module: 'gimp', repo: 'other', reach: 2, missing: ['webkitgtk3'] }])
  })

  it('reports missing optional dependencies apart from required ones', () => {
    const found = qualityFindings(index([
      module('gimp', { depends: [{ module: 'webkitgtk3', missing: true, optional: { description: 'for help', default: null } }] }),
      module('asterisk', { depends: [
        { module: 'mysql', missing: true, optional: { description: 'for mysql', default: null } },
        { module: 'pjsip', missing: true },
        { module: 'pjsip', missing: true }
      ] })
    ]))
    expect(found).toEqual([
      { kind: 'missing-optional', module: 'gimp', repo: 'other', reach: 0, missing: ['webkitgtk3'] },
      { kind: 'missing-dependency', module: 'asterisk', repo: 'other', reach: 0, missing: ['pjsip'] },
      { kind: 'missing-optional', module: 'asterisk', repo: 'other', reach: 0, missing: ['mysql'] }
    ])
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

  it('keeps missing optional extras out of Fix next but lists them in their group', () => {
    const optional = { description: 'extra', default: null }
    const quality = moonbaseQuality(index([
      module('big', { depends: [{ module: 'gone', missing: true, optional }], dependents: [{ module: 'x' }, { module: 'y' }, { module: 'z' }] }),
      module('small', { depends: [{ module: 'gone', missing: true }] })
    ]))
    expect(quality.next.map(item => `${item.kind}:${item.module}`)).toEqual(['missing-dependency:small'])
    expect(quality.groups.find(group => group.kind === 'missing-optional')?.count).toBe(1)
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
})

describe('qualityReason', () => {
  const item = (extra: Partial<QualityItem>): QualityItem => ({ kind: 'missing-dependency', module: 'm', repo: 'other', reach: 0, ...extra })

  it('says which required modules are missing, singular or plural', () => {
    expect(qualityReason(item({ missing: ['webkit'] }))).toBe('Needs webkit, which isn\'t in the moonbase')
    expect(qualityReason(item({ missing: ['mysql', 'imap'], reach: 2 }))).toBe('Needs mysql, imap, which aren\'t in the moonbase · 2 modules depend on it')
  })

  it('words missing optional extras as an option', () => {
    expect(qualityReason(item({ kind: 'missing-optional', missing: ['elinks'] }))).toBe('Offers elinks as an option, which isn\'t in the moonbase')
  })
})
