import type { QualityItem, QualityKind } from '#shared/types/moonbase-index'

/** How /quality names each kind of job, and what doing it means. */
export const kindInfo: Record<QualityKind, { title: string, job: string }> = {
  'crater-needed': {
    title: 'Crater modules still in use',
    job: 'Upstream has stopped, but live modules still require them. Moving those modules on lets crater empty.'
  },
  'missing-dependency': {
    title: 'Modules that can\'t be installed',
    job: 'A required DEPENDS line names a module that doesn\'t exist, so lin stops. Point it at the replacement, or drop it.'
  },
  'http-source': {
    title: 'Sources downloaded over plain http',
    job: 'Switch the download to https where the upstream site offers it.'
  },
  'missing-optional': {
    title: 'Optional extras that aren\'t in the moonbase',
    job: 'An optional_depends line offers a module that doesn\'t exist. The module still installs; drop the option or point it at the replacement when you\'re next in there.'
  }
}

const modules = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'module' : 'modules'}`

/** One line on why an item matters, e.g. "Needs webkitgtk3 · 5 modules depend on it". */
export const qualityReason = (item: QualityItem) => {
  if (item.kind === 'crater-needed') return `In crater, but ${modules(item.reach)} still ${item.reach === 1 ? 'requires' : 'require'} it`
  const names = item.missing ?? []
  const isnt = names.length === 1 ? 'which isn\'t' : 'which aren\'t'
  const what = item.kind === 'missing-dependency'
    ? `Needs ${names.join(', ')}, ${isnt} in the moonbase`
    : item.kind === 'missing-optional'
      ? `Offers ${names.join(', ')} as an option, ${isnt} in the moonbase`
      : 'Downloads its source over plain http'
  return item.reach ? `${what} · ${modules(item.reach)} ${item.reach === 1 ? 'depends' : 'depend'} on it` : what
}
