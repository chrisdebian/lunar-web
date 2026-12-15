/*
 * The /quality page: what the moonbase needs, ranked by how many modules a fix would reach.
 * Only problems the module index shows for certain.
 */

import type { MoonbaseIndex, MoonbaseQuality, QualityItem, QualityKind } from '#shared/types/moonbase-index'

const NEXT = 10
const PER_GROUP = 50
const RECENT_DAYS = 30
const DAY_MS = 86_400_000
const KINDS: QualityKind[] = ['crater-needed', 'missing-dependency', 'http-source', 'missing-optional']
/** Missing optional extras don't stop an install, so they never take a place in Fix next. */
const NEXT_KINDS: QualityKind[] = ['crater-needed', 'missing-dependency', 'http-source']

/** Furthest reach first; core first when two tie, as lunar itself and the ISO build from it. */
const byReach = (a: QualityItem, b: QualityItem) =>
  b.reach - a.reach
  || Number(b.repo === 'core') - Number(a.repo === 'core')
  || a.module.localeCompare(b.module)

const distinct = (names: string[]) => new Set(names).size

export const qualityFindings = (index: MoonbaseIndex): QualityItem[] => {
  const crater = new Set(index.modules.filter(module => module.crater).map(module => module.name))
  return index.modules.flatMap((module) => {
    const base = { module: module.name, repo: module.repo }
    const dependents = distinct(module.dependents.map(dependent => dependent.module))
    const items: QualityItem[] = []
    const missingNames = (optional: boolean) => [...new Set(module.depends
      .filter(dependency => dependency.missing && Boolean(dependency.optional) === optional)
      .map(dependency => dependency.module))]
    const missing = missingNames(false)
    if (missing.length) items.push({ kind: 'missing-dependency', ...base, reach: dependents, missing })
    const missingOptional = missingNames(true)
    if (missingOptional.length) items.push({ kind: 'missing-optional', ...base, reach: dependents, missing: missingOptional })
    if (module.crater) {
      const needed = distinct(module.dependents
        .filter(dependent => !dependent.optional && !crater.has(dependent.module))
        .map(dependent => dependent.module))
      if (needed) items.push({ kind: 'crater-needed', ...base, reach: needed })
    }
    if (module.source?.startsWith('http://')) items.push({ kind: 'http-source', ...base, reach: dependents })
    return items
  })
}

const recentBumps = (index: MoonbaseIndex) => {
  const result = { count: 0, people: 0, days: RECENT_DAYS }
  if (!index.generatedAt) return result
  const since = Date.parse(index.generatedAt) - RECENT_DAYS * DAY_MS
  const people = new Set<string>()
  for (const module of index.modules) {
    for (const change of module.history) {
      if (Date.parse(change.date) < since) continue
      result.count++
      people.add(change.author)
    }
  }
  return { ...result, people: people.size }
}

/** The furthest-reaching job of each kind in turn, so one plentiful kind can't fill the list. */
const takeTurns = (lists: QualityItem[][], limit: number) => {
  const taken: QualityItem[] = []
  for (let round = 0; taken.length < limit && lists.some(list => list.length > round); round++) {
    for (const list of lists) {
      const item = list[round]
      if (item && taken.length < limit) taken.push(item)
    }
  }
  return taken
}

export const moonbaseQuality = (index: MoonbaseIndex): MoonbaseQuality => {
  const items = qualityFindings(index).sort(byReach)
  const byKind = KINDS.map(kind => items.filter(item => item.kind === kind))
  return {
    generatedAt: index.generatedAt,
    total: index.modules.length,
    recentBumps: recentBumps(index),
    next: takeTurns(byKind.filter((_, position) => NEXT_KINDS.includes(KINDS[position]!)), NEXT),
    groups: KINDS.map((kind, position) => ({ kind, count: byKind[position]!.length, items: byKind[position]!.slice(0, PER_GROUP) }))
  }
}
