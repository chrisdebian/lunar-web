import type { QualityItem, QualityKind } from '#shared/types/moonbase-index'

/** How /quality names each kind of job, and what doing it means. */
export const kindInfo: Record<QualityKind, { title: string, job: string }> = {
  'crater-needed': {
    title: 'Crater modules still in use',
    job: 'Upstream has stopped, but live modules still require them. Moving those modules on lets crater empty.'
  },
  'missing-dependency': {
    title: 'Dependencies that aren\'t in the moonbase',
    job: 'A DEPENDS line names a module that doesn\'t exist. Point it at the replacement, or drop it.'
  },
  'http-source': {
    title: 'Sources downloaded over plain http',
    job: 'Switch the download to https where the upstream site offers it.'
  },
  'unassigned': {
    title: 'Modules with no maintainer',
    job: 'DETAILS names no MAINTAINER, so nobody has said they look after it. Most depended on first.'
  }
}

const modules = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'module' : 'modules'}`

/** One line on why an item matters, e.g. "Needs webkitgtk3 · 5 modules depend on it". */
export const qualityReason = (item: QualityItem) => {
  if (item.kind === 'unassigned') return item.reach ? `No maintainer · ${modules(item.reach)} ${item.reach === 1 ? 'depends' : 'depend'} on it` : 'No maintainer'
  if (item.kind === 'crater-needed') return `In crater, but ${modules(item.reach)} still ${item.reach === 1 ? 'requires' : 'require'} it`
  const what = item.kind === 'missing-dependency'
    ? `Needs ${item.missing?.join(', ')}, which isn't in the moonbase`
    : 'Downloads its source over plain http'
  return item.reach ? `${what} · ${modules(item.reach)} ${item.reach === 1 ? 'depends' : 'depend'} on it` : what
}
